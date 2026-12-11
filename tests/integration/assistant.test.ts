import { beforeAll, describe, expect, it } from "vitest";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import { db } from "@/server/db/client";
import { accounts, aiDrafts, transactions, user } from "@/server/db/schema";
import { loadUserDemo, readAppData } from "@/server/db/app-data";
import { runFinancialTool } from "@/server/ai/tools";
import { assistantRequestSchema, trimHistory } from "@/server/ai/schemas";
import { receiptSchema, statementSchema } from "@/server/ai/extract-schemas";

describe("Flowt AI server boundaries", () => {
  beforeAll(async () => {
    await migrate(db as never, { migrationsFolder: "drizzle" });
    await db.insert(user).values({ id: "ai-test-user", name: "Ayu", email: "ai-test@example.test" }).onConflictDoNothing();
    await loadUserDemo("ai-test-user", "Ayu", 0);
  });

  it("limits and validates chat history before provider use", () => {
    const messages = Array.from({ length: 25 }, (_, index) => ({ role: index % 2 ? "assistant" as const : "user" as const, content: `${index}` }));
    expect(trimHistory(messages)).toHaveLength(20);
    expect(assistantRequestSchema.safeParse({ conversationId: "c", messages: [{ role: "user", content: "x".repeat(4_001) }] }).success).toBe(false);
  });

  it("validates sparse receipt values and caps statement rows", () => {
    expect(receiptSchema.safeParse({ merchant: null, date: null, totalMinor: null, currency: "IDR", confidence: 0.2 }).success).toBe(true);
    expect(statementSchema.safeParse({ bankName: "Bank Fiktif", accountLast4: "1234", periodStart: null, periodEnd: null, openingBalanceMinor: 10, closingBalanceMinor: 10, currency: "IDR", rows: Array.from({ length: 201 }, () => ({ date: "2026-12-01", description: "x", direction: "debit", amountMinor: 1, balanceMinor: null })) }).success).toBe(false);
    expect(statementSchema.safeParse({ bankName: "Bank Fiktif", accountLast4: "123456789", periodStart: null, periodEnd: null, openingBalanceMinor: 10, closingBalanceMinor: 10, currency: "IDR", rows: [] }).success).toBe(false);
  });

  it("stores a transaction proposal for its owner and does not write a transaction", async () => {
    const { data } = await readAppData("ai-test-user", "Ayu"), before = data.transactions.length;
    const account = data.accounts[0]!, category = data.categories.find((row) => row.kind === "expense")!;
    const proposal = await runFinancialTool("propose_transaction", { type: "expense", amountMinor: 35_000, accountId: account.id, categoryId: category.id, date: "2026-12-10", merchant: "Warteg", note: "" }, data, "ai-test-user", `makan siang 35rb pakai ${account.name}`);
    expect(proposal).toMatchObject({ kind: "transaction", payload: { amountWarning: false } });
    expect((await db.select().from(transactions).where(eq(transactions.userId, "ai-test-user")))).toHaveLength(before);
    const stored = await db.select().from(aiDrafts).where(eq(aiDrafts.userId, "ai-test-user"));
    expect(stored.at(-1)?.payload).toMatchObject({ amountMinor: 35_000, accountId: account.id });
    expect(await db.select().from(accounts).where(eq(accounts.userId, "ai-test-user"))).toHaveLength(data.accounts.length);
  });
});
