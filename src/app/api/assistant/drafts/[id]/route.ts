import { and, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { readAppData, replaceAppDataInTransaction } from "@/server/db/app-data";
import { db } from "@/server/db/client";
import { aiDrafts } from "@/server/db/schema";
import { requireUser } from "@/server/authz";
import { apiError, HttpError, json, readJson } from "@/server/http";
import { appendManualTransactions, createManualTransactions } from "@/domain/manual-transactions";
import { upsertBudgetData } from "@/domain/budget";
import { manualTransactionSchema } from "@/domain/schemas";

const transactionDraftSchema = z.object({ type: z.enum(["expense", "income"]), amountMinor: z.number().int().positive().refine(Number.isSafeInteger), accountId: z.string().min(1), categoryId: z.string().nullable(), date: z.iso.date(), merchant: z.string().max(100), note: z.string().max(500) });
const transferDraftSchema = z.object({ type: z.literal("transfer"), amountMinor: z.number().int().positive().refine(Number.isSafeInteger), fromAccountId: z.string().min(1), toAccountId: z.string().min(1), feeAmountMinor: z.number().int().nonnegative().refine(Number.isSafeInteger), date: z.iso.date(), note: z.string().max(500) }).refine((value) => value.fromAccountId !== value.toAccountId);
const uuid = () => crypto.randomUUID();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(), { id } = await params;
    const body = await readJson(request, 8_192);
    const { data } = await readAppData(user.id, user.name);
    const [draft] = await db.select({ kind: aiDrafts.kind }).from(aiDrafts).where(and(eq(aiDrafts.id, id), eq(aiDrafts.userId, user.id), eq(aiDrafts.status, "pending"), gt(aiDrafts.expiresAt, new Date())));
    if (!draft) throw new HttpError(404, "NOT_FOUND");
    const payload = draft.kind === "transfer" ? transferDraftSchema.parse(body) : transactionDraftSchema.parse(body);
    if (draft.kind === "transfer") {
      const transfer = payload as z.infer<typeof manualTransactionSchema>;
      if (transfer.type !== "transfer") throw new HttpError(400, "INVALID_DRAFT_REFERENCE");
      const from = data.accounts.find((row) => row.id === transfer.fromAccountId), to = data.accounts.find((row) => row.id === transfer.toAccountId);
      if (!from || !to || from.currency !== to.currency) throw new HttpError(400, "INVALID_DRAFT_REFERENCE");
    } else if (payload.type === "transfer" || !data.accounts.some((row) => row.id === payload.accountId) || (payload.categoryId && !data.categories.some((row) => row.id === payload.categoryId && row.kind === payload.type))) throw new HttpError(400, "INVALID_DRAFT_REFERENCE");
    const [row] = await db.update(aiDrafts).set({ payload }).where(and(eq(aiDrafts.id, id), eq(aiDrafts.userId, user.id), eq(aiDrafts.status, "pending"), gt(aiDrafts.expiresAt, new Date()))).returning({ id: aiDrafts.id });
    if (!row) throw new HttpError(404, "NOT_FOUND");
    return json({ id });
  } catch (error) { return apiError(error); }
}

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(), { id } = await params;
    const { data, revision } = await readAppData(user.id, user.name);
    const result = await db.transaction(async (tx) => {
      const [draft] = await tx.select().from(aiDrafts).where(and(eq(aiDrafts.id, id), eq(aiDrafts.userId, user.id)));
      if (!draft) throw new HttpError(404, "NOT_FOUND");
      if (draft.status === "confirmed" && draft.resultId) return { resultId: draft.resultId, expired: false };
      if (draft.status !== "pending") throw new HttpError(409, "DRAFT_ALREADY_PROCESSED");
      if (draft.expiresAt <= new Date()) { await tx.update(aiDrafts).set({ status: "expired", processedAt: new Date() }).where(eq(aiDrafts.id, id)); return { resultId: null, expired: true }; }
      let resultId = uuid(), updated = data;
      if (draft.kind === "transaction") {
        const payload = transactionDraftSchema.parse(draft.payload);
        if (!data.accounts.some((row) => row.id === payload.accountId) || (payload.categoryId && !data.categories.some((row) => row.id === payload.categoryId && row.kind === payload.type))) throw new HttpError(400, "INVALID_DRAFT_REFERENCE");
        const categoryId = payload.categoryId ?? data.categories.find((row) => row.kind === payload.type)?.id;
        if (!categoryId) throw new HttpError(400, "INVALID_DRAFT_REFERENCE");
        const now = new Date().toISOString();
        const items = createManualTransactions({ ...payload, categoryId }, data, { transactionId: resultId, feeTransactionId: uuid(), createdAt: now }, "assistant");
        updated = appendManualTransactions(data, items);
      } else if (draft.kind === "transfer") {
        const payload = z.object({ amountMinor: z.number().int().positive(), fromAccountId: z.string(), toAccountId: z.string(), date: z.iso.date(), feeAmountMinor: z.number().int().nonnegative().default(0), note: z.string() }).parse(draft.payload);
        const now = new Date().toISOString();
        const items = createManualTransactions({ type: "transfer", ...payload }, data, { transactionId: resultId, feeTransactionId: uuid(), createdAt: now }, "assistant");
        updated = appendManualTransactions(data, items);
      } else if (draft.kind === "budget") {
        const payload = z.object({ amountMinor: z.number().int().positive(), categoryId: z.string().nullable(), month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/) }).parse(draft.payload);
        resultId = data.budgets.find((row) => row.month === payload.month && row.categoryId === payload.categoryId)?.id ?? resultId;
        updated = upsertBudgetData(data, { id: resultId, categoryId: payload.categoryId, month: payload.month, limitMinor: payload.amountMinor, currency: "IDR" }, true);
      } else if (draft.kind === "goal_contribution") {
        const payload = z.object({ amountMinor: z.number().int().positive(), goalId: z.string(), date: z.iso.date(), note: z.string() }).parse(draft.payload);
        const goal = data.goals.find((row) => row.id === payload.goalId);
        if (!goal) throw new HttpError(400, "INVALID_DRAFT_REFERENCE");
        updated = { ...data, goalContributions: [...data.goalContributions, { id: resultId, goalId: goal.id, date: payload.date, amountMinor: payload.amountMinor, currency: goal.currency, note: payload.note }] };
      } else throw new HttpError(400, "DRAFT_KIND_UNSUPPORTED");
      await replaceAppDataInTransaction(tx, user.id, updated, revision);
      await tx.update(aiDrafts).set({ status: "confirmed", processedAt: new Date(), resultId }).where(and(eq(aiDrafts.id, id), eq(aiDrafts.userId, user.id), eq(aiDrafts.status, "pending")));
      return { resultId, expired: false };
    });
    if (result.expired || !result.resultId) throw new HttpError(410, "DRAFT_EXPIRED");
    return json({ id, resultId: result.resultId, status: "confirmed" });
  } catch (error) { return apiError(error); }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(), { id } = await params;
    const [row] = await db.update(aiDrafts).set({ status: "rejected", processedAt: new Date() }).where(and(eq(aiDrafts.id, id), eq(aiDrafts.userId, user.id), eq(aiDrafts.status, "pending"))).returning({ id: aiDrafts.id });
    if (!row) throw new HttpError(404, "NOT_FOUND");
    return json({ id, status: "rejected" });
  } catch (error) { return apiError(error); }
}
