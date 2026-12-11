import "server-only";
import { z } from "zod";

const amount = z.number().int().nonnegative().refine(Number.isSafeInteger).nullable();
export const receiptSchema = z.object({ merchant: z.string().max(100).nullable(), date: z.iso.date().nullable(), totalMinor: amount, taxMinor: amount.optional(), discountMinor: amount.optional(), items: z.array(z.object({ name: z.string().max(100), amountMinor: amount })).max(40).optional(), paymentMethod: z.string().max(60).nullable().optional(), currency: z.enum(["IDR", "USD", "SGD", "MYR", "OTHER"]).default("IDR"), confidence: z.number().min(0).max(1) });
export const statementSchema = z.object({ bankName: z.string().max(100), accountLast4: z.string().regex(/^\d{4}$/).nullable(), periodStart: z.iso.date().nullable(), periodEnd: z.iso.date().nullable(), openingBalanceMinor: amount, closingBalanceMinor: amount, rows: z.array(z.object({ date: z.iso.date().nullable(), description: z.string().max(160), direction: z.enum(["debit", "credit"]), amountMinor: z.number().int().positive().refine(Number.isSafeInteger), balanceMinor: amount })).max(200), currency: z.enum(["IDR", "USD", "SGD", "MYR", "OTHER"]).default("IDR") });
