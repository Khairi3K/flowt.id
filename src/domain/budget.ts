import { getDaysInMonth } from "date-fns";
import { convertToIdr } from "@/lib/money";
import { currencyExponent, type AppData, type Budget, type Category, type Currency, type ExchangeRate, type Transaction } from "./types";

export type BudgetStatus = "on_track" | "watch" | "over" | "none";

export interface BudgetLine {
  budgetId: string | null;
  categoryId: string | null;
  label: string;
  limitMinor: number;
  spentMinor: number;
  remainingMinor: number;
  percentage: number;
  status: BudgetStatus;
}

export interface MonthBudget {
  month: string;
  currency: Currency;
  total: Budget | null;
  totalLimitMinor: number;
  spentMinor: number;
  remainingMinor: number;
  percentage: number;
  status: BudgetStatus;
  allocations: BudgetLine[];
  uncategorized: BudgetLine | null;
}

export interface BudgetSuggestion {
  totalMinor: number;
  allocations: { categoryId: string; limitMinor: number }[];
}

export interface BudgetThresholdCrossing {
  month: string;
  budgetId: string;
  categoryId: string | null;
  threshold: 80 | 100;
  spentMinor: number;
  limitMinor: number;
}

function validMonth(month: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
}

function daysInMonth(month: string): number {
  if (!validMonth(month)) throw new RangeError("Periode budget tidak valid.");
  const [year, monthNumber] = month.split("-").map(Number);
  return getDaysInMonth(new Date(Date.UTC(year!, monthNumber! - 1, 1)));
}

function convertToCurrency(amountMinor: number, from: Currency, to: Currency, rates: readonly ExchangeRate[]): number {
  if (from === to) return amountMinor;
  const idrRate = rates.find((rate) => rate.currency === from)?.idrPerUnit ?? 1;
  const idrAmount = convertToIdr(amountMinor, from, idrRate);
  if (to === "IDR") return idrAmount;
  const targetRate = rates.find((rate) => rate.currency === to)?.idrPerUnit ?? 1;
  const scale = BigInt(10) ** BigInt(currencyExponent[to]);
  const numerator = BigInt(idrAmount) * scale;
  const denominator = BigInt(targetRate);
  const absolute = numerator < BigInt(0) ? -numerator : numerator;
  const rounded = (absolute + denominator / BigInt(2)) / denominator;
  const result = Number(numerator < BigInt(0) ? -rounded : rounded);
  if (!Number.isSafeInteger(result)) throw new RangeError("Hasil konversi melebihi batas bilangan aman.");
  return result;
}

function percentage(spent: number, limit: number): number {
  if (limit <= 0) return spent > 0 ? 100 : 0;
  const basisPoints = Number((BigInt(spent) * BigInt(10_000)) / BigInt(limit));
  return basisPoints / 100;
}

export function budgetStatus({
  spent,
  limit,
  today,
  month,
}: {
  spent: number;
  limit: number;
  today: string;
  month: string;
}): BudgetStatus {
  if (!validMonth(month) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new RangeError("Tanggal budget tidak valid.");
  if (limit <= 0) return spent > 0 ? "over" : "none";
  if (spent > limit) return "over";
  if (BigInt(spent) * BigInt(100) >= BigInt(limit) * BigInt(80)) return "watch";
  if (today.slice(0, 7) !== month) return "on_track";
  const day = Number(today.slice(8, 10));
  const days = daysInMonth(month);
  if (day < 1 || day > days) throw new RangeError("Tanggal budget tidak valid.");
  const spentPace = BigInt(spent) * BigInt(100) * BigInt(days);
  const elapsedThreshold = BigInt(limit) * (BigInt(day) * BigInt(100) + BigInt(days) * BigInt(10));
  return spentPace > elapsedThreshold ? "watch" : "on_track";
}

export function dailyAllowance({
  remainingMinor,
  today,
  month,
}: {
  remainingMinor: number;
  today: string;
  month: string;
}): number | null {
  if (!validMonth(month) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new RangeError("Tanggal budget tidak valid.");
  if (remainingMinor <= 0 || today.slice(0, 7) !== month) return today.slice(0, 7) === month ? 0 : null;
  const days = daysInMonth(month);
  const day = Number(today.slice(8, 10));
  if (day < 1 || day > days) throw new RangeError("Tanggal budget tidak valid.");
  return Number(BigInt(remainingMinor) / BigInt(days - day + 1));
}

function validateMonthlyBudgets(budgets: readonly Budget[], month: string, categories: readonly Category[]) {
  const rows = budgets.filter((budget) => budget.month === month);
  const seen = new Set<string>();
  for (const row of rows) {
    const key = row.categoryId ?? "__total__";
    if (seen.has(key)) throw new RangeError("Budget ganda untuk bulan atau kategori ini.");
    seen.add(key);
    if (row.categoryId && !categories.some((category) => category.id === row.categoryId && category.kind === "expense")) {
      throw new RangeError("Kategori alokasi budget tidak valid.");
    }
  }
  const total = rows.find((budget) => budget.categoryId === null) ?? null;
  const allocations = rows.filter((budget) => budget.categoryId !== null);
  const allocationTotal = allocations.reduce((sum, budget) => sum + budget.limitMinor, 0);
  if (!Number.isSafeInteger(allocationTotal)) throw new RangeError("Total alokasi melebihi batas bilangan aman.");
  if (allocations.length > 0 && !total) throw new RangeError("Tambahkan total budget sebelum membuat alokasi.");
  if (total && allocationTotal > total.limitMinor) throw new RangeError("Total alokasi tidak boleh melebihi total budget.");
  return { total, allocations, uncategorizedLimit: Math.max(0, (total?.limitMinor ?? 0) - allocationTotal) };
}

export function getMonthBudget({
  month,
  budgets,
  transactions,
  categories,
  rates,
  baseCurrency,
  today = `${month}-01`,
}: {
  month: string;
  budgets: readonly Budget[];
  transactions: readonly Transaction[];
  categories: readonly Category[];
  rates: readonly ExchangeRate[];
  baseCurrency: Currency;
  today?: string;
}): MonthBudget {
  if (!validMonth(month)) throw new RangeError("Periode budget tidak valid.");
  const { total, allocations, uncategorizedLimit } = validateMonthlyBudgets(budgets, month, categories);
  const allocated = new Set(allocations.map((budget) => budget.categoryId));
  const categorySpending = new Map<string, number>();
  let spentMinor = 0;
  let uncategorizedSpent = 0;
  for (const transaction of transactions) {
    if (transaction.type !== "expense" || transaction.ownerFlow || transaction.movedToWorkspaceId || !transaction.date.startsWith(month)) continue;
    const amount = convertToCurrency(transaction.amountMinor, transaction.currency, baseCurrency, rates);
    spentMinor += amount;
    if (transaction.categoryId && allocated.has(transaction.categoryId)) {
      categorySpending.set(transaction.categoryId, (categorySpending.get(transaction.categoryId) ?? 0) + amount);
    } else {
      uncategorizedSpent += amount;
    }
  }
  const currentDay = today.slice(0, 7) === month ? today : `${month}-${String(daysInMonth(month)).padStart(2, "0")}`;
  const allocationsSummary = allocations.map((budget) => {
    const category = categories.find((item) => item.id === budget.categoryId)!;
    const spent = categorySpending.get(category.id) ?? 0;
    return {
      budgetId: budget.id,
      categoryId: category.id,
      label: category.name,
      limitMinor: budget.limitMinor,
      spentMinor: spent,
      remainingMinor: budget.limitMinor - spent,
      percentage: percentage(spent, budget.limitMinor),
      status: budgetStatus({ spent, limit: budget.limitMinor, today: currentDay, month }),
    } satisfies BudgetLine;
  });
  const totalLimitMinor = total?.limitMinor ?? 0;
  return {
    month,
    currency: baseCurrency,
    total,
    totalLimitMinor,
    spentMinor,
    remainingMinor: totalLimitMinor - spentMinor,
    percentage: percentage(spentMinor, totalLimitMinor),
    status: total ? budgetStatus({ spent: spentMinor, limit: totalLimitMinor, today: currentDay, month }) : "none",
    allocations: allocationsSummary,
    uncategorized: total ? {
      budgetId: null,
      categoryId: null,
      label: "",
      limitMinor: uncategorizedLimit,
      spentMinor: uncategorizedSpent,
      remainingMinor: uncategorizedLimit - uncategorizedSpent,
      percentage: percentage(uncategorizedSpent, uncategorizedLimit),
      status: budgetStatus({ spent: uncategorizedSpent, limit: uncategorizedLimit, today: currentDay, month }),
    } : null,
  };
}

function moveMonth(month: string, offset: number): string {
  const [year, monthNumber] = month.split("-").map(Number);
  const moved = new Date(Date.UTC(year!, monthNumber! - 1 + offset, 1));
  return `${moved.getUTCFullYear()}-${String(moved.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function copyBudgetFromMonth(budgets: readonly Budget[], from: string, to: string): Budget[] {
  if (!validMonth(from) || !validMonth(to) || from === to) throw new RangeError("Bulan salin budget tidak valid.");
  const source = budgets.filter((budget) => budget.month === from);
  if (source.length === 0) return [...budgets];
  const copied = source.map((budget) => ({
    ...budget,
    id: `budget-${to}-${budget.categoryId ?? "total"}`,
    month: to,
  }));
  return [...budgets.filter((budget) => budget.month !== to), ...copied];
}

function ceilToTenThousand(amountMinor: bigint): number {
  const rounded = ((amountMinor + BigInt(9_999)) / BigInt(10_000)) * BigInt(10_000);
  const result = Number(rounded);
  if (!Number.isSafeInteger(result)) throw new RangeError("Saran budget melebihi batas bilangan aman.");
  return result;
}

export function suggestBudget({
  transactions,
  months = 3,
  today,
  rates = [],
}: {
  transactions: readonly Transaction[];
  months?: number;
  today: string;
  rates?: readonly ExchangeRate[];
}): BudgetSuggestion {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today) || !Number.isInteger(months) || months < 1) {
    throw new RangeError("Rentang saran budget tidak valid.");
  }
  const completeMonths = Array.from({ length: months }, (_, index) => moveMonth(today.slice(0, 7), -index - 1));
  const monthTotals = new Map(completeMonths.map((month) => [month, BigInt(0)]));
  const categoryTotals = new Map<string, bigint>();
  for (const transaction of transactions) {
    const month = transaction.date.slice(0, 7);
    if (transaction.type !== "expense" || !monthTotals.has(month)) continue;
    const rate = rates.find((item) => item.currency === transaction.currency)?.idrPerUnit ?? 1;
    const amount = BigInt(convertToIdr(transaction.amountMinor, transaction.currency, rate));
    monthTotals.set(month, monthTotals.get(month)! + amount);
    if (transaction.categoryId) categoryTotals.set(transaction.categoryId, (categoryTotals.get(transaction.categoryId) ?? BigInt(0)) + amount);
  }
  const divisor = BigInt(months);
  const allocations = [...categoryTotals.entries()]
    .filter(([, total]) => total >= divisor * BigInt(10_000))
    .map(([categoryId, total]) => ({ categoryId, limitMinor: ceilToTenThousand((total + divisor - BigInt(1)) / divisor) }))
    .toSorted((a, b) => b.limitMinor - a.limitMinor || a.categoryId.localeCompare(b.categoryId));
  const averageTotal = (Array.from(monthTotals.values()).reduce((sum, value) => sum + value, BigInt(0)) + divisor - BigInt(1)) / divisor;
  const allocationTotal = allocations.reduce((sum, allocation) => sum + allocation.limitMinor, 0);
  return { totalMinor: Math.max(ceilToTenThousand(averageTotal), allocationTotal), allocations };
}

export function upsertBudgetData(data: AppData, budget: Budget, raiseTotal = false): AppData {
  const existing = data.budgets.find((item) => item.month === budget.month && item.categoryId === budget.categoryId);
  const nextBudget = existing ? { ...budget, id: existing.id } : budget;
  const without = data.budgets.filter((item) => item.id !== existing?.id && !(item.month === budget.month && item.categoryId === budget.categoryId));
  const nextBudgets = [...without, nextBudget];
  if (budget.categoryId === null) {
    validateMonthlyBudgets(nextBudgets, budget.month, data.categories);
  } else {
    const total = nextBudgets.find((item) => item.month === budget.month && item.categoryId === null);
    const allocated = nextBudgets.filter((item) => item.month === budget.month && item.categoryId !== null)
      .reduce((sum, item) => sum + item.limitMinor, 0);
    if (!total) throw new RangeError("Tambahkan total budget sebelum membuat alokasi.");
    if (allocated > total.limitMinor) {
      if (!raiseTotal) throw new BudgetAllocationLimitError(allocated);
      nextBudgets.splice(nextBudgets.indexOf(total), 1, { ...total, limitMinor: allocated });
    }
    validateMonthlyBudgets(nextBudgets, budget.month, data.categories);
  }
  return { ...data, budgets: nextBudgets };
}

export class BudgetAllocationLimitError extends RangeError {
  constructor(readonly requiredTotal: number) {
    super("Total alokasi melebihi total budget.");
    this.name = "BudgetAllocationLimitError";
  }
}

export function deleteBudgetData(data: AppData, budgetId: string): AppData {
  const budget = data.budgets.find((item) => item.id === budgetId);
  if (!budget || budget.categoryId === null) throw new RangeError("Alokasi budget tidak dapat dihapus.");
  return { ...data, budgets: data.budgets.filter((item) => item.id !== budgetId) };
}

function crosses(before: number, after: number, limit: number, threshold: 80 | 100): boolean {
  if (threshold === 80) return BigInt(before) * BigInt(100) < BigInt(limit) * BigInt(80) && BigInt(after) * BigInt(100) >= BigInt(limit) * BigInt(80);
  return before <= limit && after > limit;
}

export function detectThresholdCrossing(before: AppData, after: AppData): BudgetThresholdCrossing[] {
  const oldTransactions = new Map(before.transactions.map((transaction) => [transaction.id, transaction]));
  const changedExpenses = after.transactions.filter((transaction) => {
    if (transaction.type !== "expense") return false;
    const old = oldTransactions.get(transaction.id);
    return !old || old.type !== transaction.type || old.amountMinor !== transaction.amountMinor || old.currency !== transaction.currency || old.date !== transaction.date || old.categoryId !== transaction.categoryId;
  });
  const months = [...new Set(changedExpenses.map((transaction) => transaction.date.slice(0, 7)))];
  const result: BudgetThresholdCrossing[] = [];
  for (const month of months) {
    const previous = getMonthBudget({ month, budgets: before.budgets, transactions: before.transactions, categories: before.categories, rates: before.rates, baseCurrency: "IDR" });
    const next = getMonthBudget({ month, budgets: after.budgets, transactions: after.transactions, categories: after.categories, rates: after.rates, baseCurrency: "IDR" });
    if (!next.total) continue;
    const rows = [
      { budgetId: next.total.id, categoryId: null, limit: next.totalLimitMinor, before: previous.spentMinor, after: next.spentMinor },
      ...next.allocations.map((allocation) => ({
        budgetId: allocation.budgetId!,
        categoryId: allocation.categoryId,
        limit: allocation.limitMinor,
        before: previous.allocations.find((item) => item.categoryId === allocation.categoryId)?.spentMinor ?? 0,
        after: allocation.spentMinor,
      })),
    ];
    for (const row of rows) for (const threshold of [80, 100] as const) {
      if (crosses(row.before, row.after, row.limit, threshold)) result.push({ month, budgetId: row.budgetId, categoryId: row.categoryId, threshold, spentMinor: row.after, limitMinor: row.limit });
    }
  }
  return result;
}
