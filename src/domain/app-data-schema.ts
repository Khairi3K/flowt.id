import { z } from "zod";
import { accountSchema, budgetSchema, currencySchema, transactionSchema } from "./schemas";
import type { AppData } from "./types";

const categorySchema = z.object({
  id: z.string().min(1), name: z.string().min(1).max(60), kind: z.enum(["income", "expense"]), icon: z.string().max(80), colorGroup: z.enum(["food", "transport", "homeBills", "shopping", "healthEducation", "lifestyle", "familySocial", "finance", "other", "income"]).optional(),
});
const billSchema = z.object({
  id: z.string().min(1), name: z.string().min(1).max(80), dueDate: z.iso.date(),
  amountMinor: z.number().int().positive().refine(Number.isSafeInteger), currency: currencySchema,
  accountId: z.string().min(1), recurrence: z.enum(["once", "weekly", "monthly", "yearly"]),
  categoryId: z.string().min(1), reminderDaysBefore: z.number().int().min(0).max(30),
  anchorDay: z.number().int().min(1).max(31).optional(), anchorMonth: z.number().int().min(1).max(12).optional(),
});
const goalSchema = z.object({
  id: z.string().min(1), name: z.string().min(1).max(80), targetAmountMinor: z.number().int().positive().refine(Number.isSafeInteger),
  currency: currencySchema, dueDate: z.iso.date().optional(), accountId: z.string().optional(),
});
const contributionSchema = z.object({
  id: z.string().min(1), goalId: z.string().min(1), date: z.iso.date(), amountMinor: z.number().int().positive().refine(Number.isSafeInteger),
  currency: currencySchema, note: z.string().max(500),
});
const rateSchema = z.object({ currency: currencySchema, idrPerUnit: z.number().int().positive().refine(Number.isSafeInteger), asOfDate: z.iso.date().optional() });

export const appDataSchema = z.object({
  profile: z.object({ id: z.string().min(1), name: z.string().max(60), onboardedAt: z.iso.datetime().nullable(), plan: z.enum(["free", "premium"]).optional() }),
  accounts: z.array(accountSchema).max(100),
  categories: z.array(categorySchema).max(200),
  transactions: z.array(transactionSchema).max(50_000),
  budgets: z.array(budgetSchema).max(2_000),
  bills: z.array(billSchema).max(2_000),
  goals: z.array(goalSchema).max(500),
  goalContributions: z.array(contributionSchema).max(25_000),
  rates: z.array(rateSchema).max(4),
}).superRefine((data, context) => {
  for (const records of [data.accounts, data.categories, data.transactions, data.budgets, data.bills, data.goals, data.goalContributions]) {
    const seen = new Set<string>();
    for (const record of records) {
      if (seen.has(record.id)) context.addIssue({ code: "custom", message: "ID dalam daftar harus unik.", path: ["id"] });
      seen.add(record.id);
    }
  }
  const transactionsById = new Map(data.transactions.map((item) => [item.id, item]));
  const accountsById = new Map(data.accounts.map((item) => [item.id, item]));
  const categoriesById = new Map(data.categories.map((item) => [item.id, item]));
  const billsById = new Map(data.bills.map((item) => [item.id, item]));
  const goalsById = new Map(data.goals.map((item) => [item.id, item]));
  const currencies = new Set<string>();
  for (const rate of data.rates) {
    if (currencies.has(rate.currency)) context.addIssue({ code: "custom", message: "Kurs mata uang harus unik.", path: ["rates"] });
    currencies.add(rate.currency);
  }
  for (const tx of data.transactions) {
    const account = accountsById.get(tx.accountId);
    if (!account) context.addIssue({ code: "custom", message: "Akun transaksi tidak ditemukan.", path: ["transactions"] });
    else if (tx.currency !== account.currency) context.addIssue({ code: "custom", message: "Mata uang transaksi harus sama dengan akun.", path: ["transactions"] });
    const category = tx.categoryId ? categoriesById.get(tx.categoryId) : undefined;
    if (tx.categoryId && !category) context.addIssue({ code: "custom", message: "Kategori transaksi tidak ditemukan.", path: ["transactions"] });
    if (category && tx.type !== "transfer" && category.kind !== tx.type) context.addIssue({ code: "custom", message: "Jenis kategori tidak cocok dengan transaksi.", path: ["transactions"] });
    if (tx.type === "transfer") {
      const from = tx.fromAccountId ? accountsById.get(tx.fromAccountId) : undefined;
      const to = tx.toAccountId ? accountsById.get(tx.toAccountId) : undefined;
      if (!from || !to || from.id === to.id || tx.accountId !== from.id || from.currency !== to.currency || from.currency !== tx.currency) context.addIssue({ code: "custom", message: "Transfer harus memakai dua akun berbeda dengan mata uang yang sama.", path: ["transactions"] });
    }
    if (tx.billId) {
      const bill = billsById.get(tx.billId);
      if (!bill) context.addIssue({ code: "custom", message: "Tagihan transaksi tidak ditemukan.", path: ["transactions"] });
      else if (tx.type !== "expense" || bill.accountId !== tx.accountId || bill.currency !== tx.currency || bill.amountMinor !== tx.amountMinor || bill.categoryId !== tx.categoryId || !tx.billDueDate) context.addIssue({ code: "custom", message: "Pembayaran tagihan tidak cocok dengan transaksi.", path: ["transactions"] });
    }
  }
  for (const bill of data.bills) {
    const account = accountsById.get(bill.accountId);
    const category = categoriesById.get(bill.categoryId);
    if (!account || !category) context.addIssue({ code: "custom", message: "Akun atau kategori tagihan tidak ditemukan.", path: ["bills"] });
    else if (account.currency !== bill.currency || category.kind !== "expense") context.addIssue({ code: "custom", message: "Mata uang atau kategori tagihan tidak cocok.", path: ["bills"] });
  }
  for (const budget of data.budgets) {
    const category = budget.categoryId ? categoriesById.get(budget.categoryId) : undefined;
    if (budget.categoryId && !category) context.addIssue({ code: "custom", message: "Kategori budget tidak ditemukan.", path: ["budgets"] });
    else if (category && category.kind !== "expense") context.addIssue({ code: "custom", message: "Budget harus memakai kategori pengeluaran.", path: ["budgets"] });
  }
  const budgetKeys = new Set<string>();
  for (const budget of data.budgets) {
    const key = `${budget.month}:${budget.categoryId ?? "__uncategorized__"}`;
    if (budgetKeys.has(key)) context.addIssue({ code: "custom", message: "Budget bulanan tidak boleh ganda.", path: ["budgets"] });
    budgetKeys.add(key);
  }
  for (const goal of data.goals) {
    const account = goal.accountId ? accountsById.get(goal.accountId) : undefined;
    if (goal.accountId && !account) context.addIssue({ code: "custom", message: "Akun target tidak ditemukan.", path: ["goals"] });
    else if (account && account.currency !== goal.currency) context.addIssue({ code: "custom", message: "Mata uang target harus sama dengan akun.", path: ["goals"] });
  }
  for (const contribution of data.goalContributions) {
    const goal = goalsById.get(contribution.goalId);
    if (!goal) context.addIssue({ code: "custom", message: "Target setoran tidak ditemukan.", path: ["goalContributions"] });
    else if (goal.currency !== contribution.currency) context.addIssue({ code: "custom", message: "Mata uang setoran harus sama dengan target.", path: ["goalContributions"] });
  }
  for (const tx of data.transactions) {
    if (tx.relatedTransactionId) {
      const related = transactionsById.get(tx.relatedTransactionId);
      if (!related || related.type !== "transfer" || tx.accountId !== related.fromAccountId || tx.type !== "expense") context.addIssue({ code: "custom", message: "Transaksi terkait tidak valid.", path: ["transactions"] });
    }
  }
});

export type AppDataInput = z.infer<typeof appDataSchema>;
export function parseAppData(value: unknown): AppData {
  return appDataSchema.parse(value) as AppData;
}
