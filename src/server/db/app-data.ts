import "server-only";
import { and, eq, inArray, ne, sql, type InferInsertModel } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { createHash } from "node:crypto";
import { createDemoData } from "@/data/seed/demo";
import { categories as defaultCategories } from "@/data/seed/categories";
import { demoConversations } from "@/data/seed/demo-conversations";
import { parseAppData } from "@/domain/app-data-schema";
import { namespaceAppData } from "@/domain/namespace-app-data";
import { planLimit } from "@/domain/plan";
import type { AppData } from "@/domain/types";
import { db } from "./client";
import {
  accounts, aiDrafts, aiUploadQuota, assistantQuota, bills, budgets, categories, conversations, exchangeRates, importBatches, user,
  goalContributions, goals, sharedViews, transactions, userProfiles,
} from "./schema";

type DatabaseTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export class AppDataError extends Error {
  constructor(public readonly code: "NOT_FOUND" | "PLAN_LIMIT" | "CONFLICT" | "INVALID_DATA" | "ALREADY_IMPORTED") { super(code); }
}

export async function ensureProfile(userId: string, name: string) {
  await db.insert(userProfiles).values({ userId, name: name.slice(0, 60), plan: "free", revision: 0 }).onConflictDoNothing();
}

function blankData(userId: string, name: string): AppData {
  const seed = createDemoData();
  const prefix = `seed_${createHash("sha256").update(userId).digest("hex").slice(0, 16)}_`;
  return { profile: { id: userId, name, onboardedAt: null, plan: "free" }, accounts: [], categories: defaultCategories.map((category) => ({ ...category, id: `${prefix}${category.id}` })), transactions: [], budgets: [], bills: [], goals: [], goalContributions: [], rates: seed.rates };
}

async function ensureUserDefaultCategories(userId: string) {
  const prefix = `seed_${createHash("sha256").update(userId).digest("hex").slice(0, 16)}_`;
  const existing = await db.select({ id: categories.id }).from(categories).where(eq(categories.userId, userId));
  const ids = new Set(existing.map(({ id }) => id));
  const missing = defaultCategories.filter(({ id }) => !ids.has(`${prefix}${id}`));
  if (missing.length) await db.insert(categories).values(missing.map((category) => ({ ...category, id: `${prefix}${category.id}`, userId }))).onConflictDoNothing();
}

export async function migrateDefaultCategories() {
  const users = await db.select({ id: user.id }).from(user);
  for (const account of users) await ensureUserDefaultCategories(account.id);
  return users.length;
}

export async function readAppData(userId: string, name: string): Promise<{ data: AppData; revision: number }> {
  await ensureProfile(userId, name);
  await ensureUserDefaultCategories(userId);
  const [profile, accountRows, categoryRows, billRows, goalRows, budgetRows, transactionRows, contributionRows, rateRows] = await Promise.all([
    db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).then((rows) => rows[0]),
    db.select().from(accounts).where(eq(accounts.userId, userId)),
    db.select().from(categories).where(eq(categories.userId, userId)),
    db.select().from(bills).where(eq(bills.userId, userId)),
    db.select().from(goals).where(eq(goals.userId, userId)),
    db.select().from(budgets).where(eq(budgets.userId, userId)),
    db.select().from(transactions).where(eq(transactions.userId, userId)),
    db.select().from(goalContributions).where(eq(goalContributions.userId, userId)),
    db.select().from(exchangeRates).where(eq(exchangeRates.userId, userId)),
  ]);
  if (!profile) throw new Error("Profil tidak tersedia.");
  const empty = blankData(userId, profile.name);
  const result = {
    profile: { id: userId, name: profile.name, onboardedAt: profile.onboardedAt?.toISOString() ?? null, plan: profile.plan as AppData["profile"]["plan"] },
    accounts: accountRows.map(({ userId, createdAt, ...row }) => { void userId; void createdAt; return row; }),
    categories: categoryRows.map(({ userId, ...row }) => { void userId; return row; }),
    transactions: transactionRows.map(({ userId, billId, billDueDate, fromAccountId, toAccountId, relatedTransactionId, source, importBatchId, createdAt, ...row }) => {
      void userId;
      return {
        ...row, createdAt: createdAt.toISOString(),
        ...(billId ? { billId } : {}), ...(billDueDate ? { billDueDate } : {}),
        ...(fromAccountId ? { fromAccountId } : {}), ...(toAccountId ? { toAccountId } : {}),
        ...(relatedTransactionId ? { relatedTransactionId } : {}),
        ...(source ? { source: source as "manual" | "assistant" | "upload" } : {}), ...(importBatchId ? { importBatchId } : {}),
      };
    }),
    budgets: budgetRows.map(({ userId, ...row }) => { void userId; return row; }),
    bills: billRows.map(({ userId, anchorDay, anchorMonth, ...row }) => { void userId; return { ...row, ...(anchorDay ? { anchorDay } : {}), ...(anchorMonth ? { anchorMonth } : {}) }; }),
    goals: goalRows.map(({ userId, dueDate, accountId, ...row }) => { void userId; return { ...row, ...(dueDate ? { dueDate } : {}), ...(accountId ? { accountId } : {}) }; }),
    goalContributions: contributionRows.map(({ userId, ...row }) => { void userId; return row; }),
    rates: rateRows.length ? rateRows.map(({ id, userId, asOfDate, ...row }) => { void id; void userId; return { ...row, ...(asOfDate ? { asOfDate } : {}) }; }) : empty.rates,
  };
  return { data: parseAppData(result), revision: profile.revision };
}

function assertPlanLimits(data: AppData) {
  const plan = data.profile.plan ?? "free";
  const checks: Array<["accounts" | "targets", number]> = [
    ["accounts", data.accounts.length], ["targets", data.goals.length],
  ];
  for (const [feature, count] of checks) {
    const limit = planLimit(plan, feature);
    if (limit !== null && count > limit) throw new AppDataError("PLAN_LIMIT");
  }
  const budgetsByMonth = new Map<string, number>();
  for (const budget of data.budgets) {
    if (budget.categoryId) budgetsByMonth.set(budget.month, (budgetsByMonth.get(budget.month) ?? 0) + 1);
  }
  const budgetLimit = planLimit(plan, "budgets");
  if (budgetLimit !== null && [...budgetsByMonth.values()].some((count) => count > budgetLimit)) throw new AppDataError("PLAN_LIMIT");
  const importsByMonth = new Map<string, Set<string>>();
  for (const transaction of data.transactions) {
    if (!transaction.importBatchId) continue;
    const month = transaction.date.slice(0, 7);
    const batches = importsByMonth.get(month) ?? new Set<string>();
    batches.add(transaction.importBatchId);
    importsByMonth.set(month, batches);
  }
  for (const batches of importsByMonth.values()) {
    const limit = planLimit(plan, "monthlyImports");
    if (limit !== null && batches.size > limit) throw new AppDataError("PLAN_LIMIT");
  }
}

async function insertChunks<Table extends PgTable>(tx: DatabaseTransaction, table: Table, rows: InferInsertModel<Table>[]) {
  for (let offset = 0; offset < rows.length; offset += 200) await tx.insert(table).values(rows.slice(offset, offset + 200));
}

async function assertOwnedIds(tx: DatabaseTransaction, userId: string, data: AppData) {
  const foreign = [
    ...(await tx.select({ id: accounts.id }).from(accounts).where(and(inArray(accounts.id, data.accounts.map((row) => row.id)), ne(accounts.userId, userId))).limit(1)),
    ...(await tx.select({ id: categories.id }).from(categories).where(and(inArray(categories.id, data.categories.map((row) => row.id)), ne(categories.userId, userId))).limit(1)),
    ...(await tx.select({ id: transactions.id }).from(transactions).where(and(inArray(transactions.id, data.transactions.map((row) => row.id)), ne(transactions.userId, userId))).limit(1)),
    ...(await tx.select({ id: budgets.id }).from(budgets).where(and(inArray(budgets.id, data.budgets.map((row) => row.id)), ne(budgets.userId, userId))).limit(1)),
    ...(await tx.select({ id: bills.id }).from(bills).where(and(inArray(bills.id, data.bills.map((row) => row.id)), ne(bills.userId, userId))).limit(1)),
    ...(await tx.select({ id: goals.id }).from(goals).where(and(inArray(goals.id, data.goals.map((row) => row.id)), ne(goals.userId, userId))).limit(1)),
    ...(await tx.select({ id: goalContributions.id }).from(goalContributions).where(and(inArray(goalContributions.id, data.goalContributions.map((row) => row.id)), ne(goalContributions.userId, userId))).limit(1)),
  ];
  if (foreign.length) throw new AppDataError("NOT_FOUND");
}

export async function replaceAppDataInTransaction(tx: DatabaseTransaction, userId: string, data: AppData, expectedRevision: number, clearRelated = false) {
  const [currentProfile] = await tx.select({ plan: userProfiles.plan }).from(userProfiles).where(eq(userProfiles.userId, userId));
  if (!currentProfile) throw new AppDataError("NOT_FOUND");
  const parsed = { ...data, profile: { ...data.profile, plan: currentProfile.plan as AppData["profile"]["plan"] } };
  if (parsed.profile.id !== userId) throw new AppDataError("INVALID_DATA");
  assertPlanLimits(parsed);
  await assertOwnedIds(tx, userId, parsed);
  const [profile] = await tx.update(userProfiles).set({
    name: parsed.profile.name,
    onboardedAt: parsed.profile.onboardedAt ? new Date(parsed.profile.onboardedAt) : null,
    revision: sql`${userProfiles.revision} + 1`,
  }).where(and(eq(userProfiles.userId, userId), eq(userProfiles.revision, expectedRevision))).returning({ revision: userProfiles.revision });
  if (!profile) throw new AppDataError("CONFLICT");
  await tx.delete(transactions).where(eq(transactions.userId, userId));
  await tx.delete(goalContributions).where(eq(goalContributions.userId, userId));
  await tx.delete(bills).where(eq(bills.userId, userId));
  await tx.delete(goals).where(eq(goals.userId, userId));
  await tx.delete(budgets).where(eq(budgets.userId, userId));
  await tx.delete(accounts).where(eq(accounts.userId, userId));
  await tx.delete(categories).where(eq(categories.userId, userId));
  await tx.delete(exchangeRates).where(eq(exchangeRates.userId, userId));
  await insertChunks(tx, accounts, parsed.accounts.map((row) => ({ ...row, userId })));
  await insertChunks(tx, categories, parsed.categories.map((row) => ({ ...row, userId })));
  await insertChunks(tx, bills, parsed.bills.map((row) => ({ ...row, userId })));
  await insertChunks(tx, goals, parsed.goals.map((row) => ({ ...row, userId })));
  await insertChunks(tx, budgets, parsed.budgets.map((row) => ({ ...row, userId })));
  await insertChunks(tx, goalContributions, parsed.goalContributions.map((row) => ({ ...row, userId })));
  await insertChunks(tx, transactions, parsed.transactions.map((row) => ({ ...row, createdAt: new Date(row.createdAt), userId })));
  await insertChunks(tx, exchangeRates, parsed.rates.map((row) => ({ id: `${userId}:${row.currency}`, ...row, userId })));
  if (clearRelated) {
    await tx.delete(aiDrafts).where(eq(aiDrafts.userId, userId));
    await tx.delete(aiUploadQuota).where(eq(aiUploadQuota.userId, userId));
    await tx.delete(importBatches).where(eq(importBatches.userId, userId));
    await tx.delete(conversations).where(eq(conversations.userId, userId));
    await tx.delete(assistantQuota).where(eq(assistantQuota.userId, userId));
    await tx.delete(sharedViews).where(eq(sharedViews.userId, userId));
  }
  return { revision: profile.revision };
}

export async function replaceAppData(userId: string, data: unknown, expectedRevision: number, clearRelated = false) {
  const parsed = parseAppData(data);
  return db.transaction((tx) => replaceAppDataInTransaction(tx, userId, parsed, expectedRevision, clearRelated));
}

export async function clearUserData(userId: string, name: string, expectedRevision: number) {
  const { data } = await readAppData(userId, name);
  data.accounts = []; data.transactions = []; data.budgets = []; data.bills = []; data.goals = []; data.goalContributions = [];
  data.profile.name = name; data.profile.onboardedAt = null;
  await replaceAppData(userId, data, expectedRevision, true);
}

export async function loadUserDemo(userId: string, name: string, expectedRevision: number) {
  await ensureProfile(userId, name);
  const idPrefix = `demo_${Buffer.from(userId).toString("base64url").slice(0, 16)}_`;
  const seed = namespaceAppData(createDemoData(), idPrefix);
  seed.profile.id = userId;
  seed.profile.name = name;
  seed.profile.plan = "free";
  seed.profile.onboardedAt = new Date().toISOString();
  const chats = demoConversations.map((conversation) => ({
    ...conversation, id: `${idPrefix}${conversation.id}`,
    messages: conversation.messages.map((message) => ({ ...message, id: `${idPrefix}${message.id}` })),
  }));
  const result = await db.transaction(async (tx) => {
    const saved = await replaceAppDataInTransaction(tx, userId, seed, expectedRevision);
    await tx.delete(conversations).where(eq(conversations.userId, userId));
    await tx.insert(conversations).values(chats.map((conversation) => ({ ...conversation, userId, createdAt: new Date(conversation.createdAt), updatedAt: new Date(conversation.updatedAt) })));
    return saved;
  });
  return { ...result, data: (await readAppData(userId, name)).data };
}
