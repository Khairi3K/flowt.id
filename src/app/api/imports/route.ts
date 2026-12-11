import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { appendManualTransactions, createManualTransactions } from "@/domain/manual-transactions";
import { getImportUsage, canUsePlanFeature } from "@/domain/plan";
import { manualTransactionSchema } from "@/domain/schemas";
import { readAppData, replaceAppDataInTransaction } from "@/server/db/app-data";
import { db } from "@/server/db/client";
import { importBatches } from "@/server/db/schema";
import { requireUser } from "@/server/authz";
import { apiError, HttpError, json, rateLimit, readJson } from "@/server/http";

const importSchema = z.object({ batchId: z.uuid(), inputs: z.array(manualTransactionSchema).min(1).max(200) });

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (!rateLimit(`imports:${user.id}`, 6, 60_000)) throw new HttpError(429, "RATE_LIMITED");
    const input = importSchema.parse(await readJson(request, 128_000));
    const current = await readAppData(user.id, user.name);
    const [existing] = await db.select({ id: importBatches.id }).from(importBatches).where(and(eq(importBatches.userId, user.id), eq(importBatches.id, input.batchId)));
    if (existing) return json(current);
    if (!canUsePlanFeature(current.data.profile.plan, "monthlyImports", getImportUsage(current.data.transactions, new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()).slice(0, 7)))) throw new HttpError(403, "PLAN_LIMIT");
    const now = new Date().toISOString();
    const rows = input.inputs.flatMap((transaction) => createManualTransactions(transaction, current.data, { transactionId: crypto.randomUUID(), feeTransactionId: crypto.randomUUID(), createdAt: now }, "upload").map((row) => ({ ...row, importBatchId: input.batchId })));
    const next = appendManualTransactions(current.data, rows);
    const inserted = await db.transaction(async (tx) => {
      const [marker] = await tx.insert(importBatches).values({ id: input.batchId, userId: user.id }).onConflictDoNothing().returning({ id: importBatches.id });
      if (!marker) return false;
      await replaceAppDataInTransaction(tx, user.id, next, current.revision);
      return true;
    });
    return json(inserted ? { data: next, revision: current.revision + 1 } : await readAppData(user.id, user.name));
  } catch (error) { return apiError(error); }
}
