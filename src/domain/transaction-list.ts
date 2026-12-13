import { z } from "zod";
import { convertToIdr } from "@/lib/money";
import { formatLocalDate } from "@/lib/dates";
import type { ExchangeRate, Transaction, TransactionType } from "./types";

const idFilter = z.string().trim().min(1).max(80).regex(/^[\w-]+$/);
const dateFilter = z.iso.date();
export const transactionFiltersSchema = z.object({
  q: z.string().trim().max(100).optional(),
  type: z.enum(["expense", "income", "transfer"]).optional(),
  account: idFilter.optional(),
  accounts: z.string().max(600).regex(/^[\w,-]+$/).optional(),
  category: idFilter.optional(),
  categories: z.string().max(600).regex(/^[\w,-]+$/).optional(),
  merchant: z.string().trim().min(1).max(100).optional(),
  merchants: z.string().max(1200).regex(/^[\w,-]+$/).optional(),
  from: dateFilter.optional(),
  to: dateFilter.optional(),
  importBatchId: idFilter.optional(),
}).refine((filters) => !filters.from || !filters.to || filters.from <= filters.to, {
  path: ["to"],
  message: "Tanggal akhir harus setelah tanggal awal.",
});
export type TransactionFilters = z.infer<typeof transactionFiltersSchema>;

export function parseTransactionFilters(input: Record<string, string | string[] | undefined>): TransactionFilters {
  const single = Object.fromEntries(Object.entries(input).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
  const result: TransactionFilters = {};
  for (const key of ["q", "type", "account", "accounts", "category", "categories", "merchant", "merchants", "from", "to", "importBatchId"] as const) {
    const value = transactionFiltersSchema.shape[key].safeParse(single[key]);
    if (value.success && value.data !== undefined && value.data !== "") {
      Object.assign(result, { [key]: value.data });
    }
  }
  if (result.from && result.to && result.from > result.to) delete result.to;
  return result;
}

export interface TransactionPage {
  items: Transaction[];
  total: number;
  nextOffset: number | null;
}

export function filterTransactions(
  transactions: readonly Transaction[],
  filters: TransactionFilters,
  categories: readonly { id: string; name: string }[],
): Transaction[] {
  const query = filters.q?.toLocaleLowerCase("id-ID");
  const names = new Map(categories.map((category) => [category.id, category.name.toLocaleLowerCase("id-ID")]));
  const accountIds = filters.accounts?.split(",").filter(Boolean);
  const categoryIds = filters.categories?.split(",").filter(Boolean);
  const merchantIds = filters.merchants?.split(",").filter(Boolean);
  return transactions.filter((transaction) => {
    if (filters.type && transaction.type !== filters.type) return false;
    if (filters.account && transaction.accountId !== filters.account && transaction.fromAccountId !== filters.account && transaction.toAccountId !== filters.account) return false;
    if (accountIds?.length && !accountIds.some((id) => transaction.accountId === id || transaction.fromAccountId === id || transaction.toAccountId === id)) return false;
    if (filters.category && (filters.category === "__none__" ? transaction.categoryId !== null : transaction.categoryId !== filters.category)) return false;
    if (categoryIds?.length && !categoryIds.includes(transaction.categoryId ?? "__none__")) return false;
    if (filters.merchant && (filters.merchant === "__empty__" ? transaction.merchant.trim() !== "" : transaction.merchant.trim().toLocaleLowerCase("id-ID") !== filters.merchant.toLocaleLowerCase("id-ID"))) return false;
    if (merchantIds?.length && !merchantIds.includes(transaction.merchant.trim() ? transaction.merchant.trim().toLocaleLowerCase("id-ID") : "__empty__")) return false;
    if (filters.from && transaction.date < filters.from) return false;
    if (filters.to && transaction.date > filters.to) return false;
    if (filters.importBatchId && transaction.importBatchId !== filters.importBatchId) return false;
    if (query) {
      const haystack = [transaction.merchant, transaction.note, transaction.categoryId ? names.get(transaction.categoryId) : ""]
        .filter(Boolean).join(" ").toLocaleLowerCase("id-ID");
      if (!haystack.includes(query)) return false;
    }
    return true;
  }).toSorted((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
}

export function pageTransactions(
  transactions: readonly Transaction[],
  filters: TransactionFilters,
  categories: readonly { id: string; name: string }[],
  offset = 0,
  limit = 20,
): TransactionPage {
  const matches = filterTransactions(transactions, filters, categories);
  const items = matches.slice(offset, offset + limit);
  return { items, total: matches.length, nextOffset: offset + items.length < matches.length ? offset + items.length : null };
}

export interface TransactionDayGroup {
  date: string;
  label: string;
  transactions: Transaction[];
  netMinor: number;
}

export function groupTransactionsByDay(
  transactions: readonly Transaction[],
  rates: readonly ExchangeRate[],
  today: string,
): TransactionDayGroup[] {
  const groups = new Map<string, TransactionDayGroup>();
  for (const transaction of transactions.toSorted((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))) {
    let group = groups.get(transaction.date);
    if (!group) {
      group = { date: transaction.date, label: transactionDayLabel(transaction.date, today), transactions: [], netMinor: 0 };
      groups.set(transaction.date, group);
    }
    group.transactions.push(transaction);
    if (transaction.type !== "transfer" && !transaction.ownerFlow && !transaction.movedToWorkspaceId) {
      const rate = rates.find((item) => item.currency === transaction.currency)?.idrPerUnit ?? 1;
      const amount = convertToIdr(transaction.amountMinor, transaction.currency, rate);
      group.netMinor += transaction.type === "income" ? amount : -amount;
    }
  }
  return [...groups.values()];
}

export function transactionDayLabel(date: string, today: string): string {
  if (date === today) return "Hari ini";
  const yesterday = new Date(`${today}T12:00:00Z`);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  if (date === yesterday.toISOString().slice(0, 10)) return "Kemarin";
  return formatLocalDate(date, "EEEE, d MMMM yyyy");
}

export function transactionTypeLabel(type: TransactionType): string {
  return type === "income" ? "Pemasukan" : type === "expense" ? "Pengeluaran" : "Transfer";
}
