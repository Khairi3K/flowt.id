import { convertToIdr } from "@/lib/money";
import type { AppData, Currency, Transaction } from "./types";
import { monthRange, moveExpenseMonth } from "./expense-analytics";

export interface FinancialReportFilters { month: string; startDate?: string; endDate?: string; accountId?: string }
export interface FinancialCategoryTotal { categoryId: string | null; name: string; amountMinor: number }
export interface FinancialReport { currency: Currency; incomeMinor: number; expenseMinor: number; netMinor: number; incomeByCategory: FinancialCategoryTotal[]; expenseByCategory: FinancialCategoryTotal[]; trend: { month: string; incomeMinor: number; expenseMinor: number }[]; assetsIdr: number; liabilitiesIdr: number; netWorthIdr: number; rateDate: string }

function inRange(tx: Transaction, start: string, end: string, accountId?: string): boolean {
  return tx.type !== "transfer" && !tx.ownerFlow && !tx.movedToWorkspaceId && tx.date >= start && tx.date <= end && (!accountId || tx.accountId === accountId);
}
function amount(data: AppData, tx: Transaction, currency: Currency): number {
  if (tx.currency === currency) return tx.amountMinor;
  const rateIdr = data.rates.find((rate) => rate.currency === tx.currency)?.idrPerUnit ?? 1;
  const idr = convertToIdr(tx.amountMinor, tx.currency, rateIdr);
  if (currency === "IDR") return idr;
  const targetRate = data.rates.find((rate) => rate.currency === currency)?.idrPerUnit ?? 1;
  const result = Number((BigInt(idr) * BigInt(10) ** BigInt(2) + BigInt(Math.floor(targetRate / 2))) / BigInt(targetRate));
  if (!Number.isSafeInteger(result)) throw new RangeError("Hasil konversi melebihi batas bilangan aman.");
  return result;
}
function categoryTotals(data: AppData, txs: readonly Transaction[], type: "income" | "expense", currency: Currency) {
  const map = new Map<string, FinancialCategoryTotal>();
  for (const tx of txs) if (tx.type === type) {
    const id = tx.categoryId;
    const key = id ?? "__none__";
    const item = map.get(key) ?? { categoryId: id, name: data.categories.find((cat) => cat.id === id)?.name ?? "Tanpa kategori", amountMinor: 0 };
    item.amountMinor += amount(data, tx, currency); map.set(key, item);
  }
  return [...map.values()].toSorted((a, b) => b.amountMinor - a.amountMinor);
}
export function financialReport(data: AppData, filters: FinancialReportFilters): FinancialReport {
  const period = filters.startDate && filters.endDate ? { startDate: filters.startDate, endDate: filters.endDate } : monthRange(filters.month);
  const account = filters.accountId ? data.accounts.find((item) => item.id === filters.accountId) : undefined;
  if (filters.accountId && !account) throw new RangeError("Akun tidak ditemukan.");
  const currency: Currency = account?.currency ?? "IDR";
  const txs = data.transactions.filter((tx) => inRange(tx, period.startDate, period.endDate, filters.accountId));
  const incomeMinor = txs.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + amount(data, tx, currency), 0);
  const expenseMinor = txs.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + amount(data, tx, currency), 0);
  const trend = Array.from({ length: 6 }, (_, index) => moveExpenseMonth(filters.month, index - 5)).map((month) => {
    const range = monthRange(month);
    const rows = data.transactions.filter((tx) => inRange(tx, range.startDate, range.endDate, filters.accountId));
    return { month, incomeMinor: rows.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + amount(data, tx, currency), 0), expenseMinor: rows.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + amount(data, tx, currency), 0) };
  });
  const rate = (currency: Currency) => data.rates.find((item) => item.currency === currency)?.idrPerUnit ?? 1;
  const toIdr = (minor: number, currency: Currency) => convertToIdr(minor, currency, rate(currency));
  const assetsIdr = data.accounts.filter((item) => item.type !== "credit").reduce((sum, item) => sum + Math.max(0, toIdr(data.transactions.reduce((balance, tx) => balance + (tx.type === "transfer" ? tx.fromAccountId === item.id ? -tx.amountMinor : tx.toAccountId === item.id ? tx.amountMinor : 0 : tx.accountId !== item.id ? 0 : tx.type === "income" ? tx.amountMinor : -tx.amountMinor), item.openingBalanceMinor), item.currency)), 0);
  const liabilitiesIdr = data.accounts.filter((item) => item.type === "credit").reduce((sum, item) => sum + Math.max(0, -toIdr(data.transactions.reduce((balance, tx) => balance + (tx.type === "transfer" ? tx.fromAccountId === item.id ? -tx.amountMinor : tx.toAccountId === item.id ? tx.amountMinor : 0 : tx.accountId !== item.id ? 0 : tx.type === "income" ? tx.amountMinor : -tx.amountMinor), item.openingBalanceMinor), item.currency)), 0);
  return { currency, incomeMinor, expenseMinor, netMinor: incomeMinor - expenseMinor, incomeByCategory: categoryTotals(data, txs, "income", currency), expenseByCategory: categoryTotals(data, txs, "expense", currency), trend, assetsIdr, liabilitiesIdr, netWorthIdr: assetsIdr - liabilitiesIdr, rateDate: data.rates[0]?.asOfDate ?? "2026-12-09" };
}
