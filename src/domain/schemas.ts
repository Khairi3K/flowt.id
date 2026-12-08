import { z } from "zod";

export const currencySchema = z.enum(["IDR", "USD", "SGD", "MYR"]);
export const transactionSchema = z.object({
  id: z.string().min(1),
  accountId: z.string().min(1),
  type: z.enum(["income", "expense", "transfer"]),
  amountMinor: z.number().int().nonnegative(),
  currency: currencySchema,
  date: z.iso.date(),
  createdAt: z.iso.datetime(),
  merchant: z.string(),
  categoryId: z.string().nullable(),
  note: z.string(),
  fromAccountId: z.string().optional(),
  toAccountId: z.string().optional(),
  billId: z.string().optional(),
});
export const accountSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  institutionId: z.string(),
  type: z.enum(["bank", "ewallet", "cash", "investment", "credit", "other"]),
  currency: currencySchema,
  openingBalanceMinor: z.number().int(),
  color: z.string(),
});
export const budgetSchema = z.object({
  id: z.string(),
  categoryId: z.string().nullable(),
  month: z.regex(/^\d{4}-\d{2}$/),
  limitMinor: z.number().int().nonnegative(),
  currency: currencySchema,
});
