import { format, getDaysInMonth } from "date-fns";
import { enUS, id } from "date-fns/locale";
import { convertToIdr } from "@/lib/money";
import type { AppData, Currency, ExchangeRate, Transaction } from "./types";

export interface ExpensePeriod {
  month: string;
  startDate: string;
  endDate: string;
  previousStartDate: string;
  previousEndDate: string;
  days: number;
}

export interface ExpenseBreakdown {
  id: string;
  label: string;
  amountMinor: number;
  percentage: number;
  filterIds: string[];
}

export interface ExpenseReport {
  period: ExpensePeriod;
  currency: Currency;
  totalMinor: number;
  categories: ExpenseBreakdown[];
  accounts: ExpenseBreakdown[];
  merchants: ExpenseBreakdown[];
}

export interface ExpenseTrendPoint {
  month: string;
  label: string;
  amountMinor: number;
}

export interface ExpenseComparison {
  currentMinor: number;
  previousMinor: number;
  differenceMinor: number;
  percentChange: number | null;
  label: string;
}

export function monthRange(month: string): ExpensePeriod {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new RangeError("Periode bulan tidak valid.");
  const [year, monthNumber] = month.split("-").map(Number);
  const days = getDaysInMonth(new Date(Date.UTC(year!, monthNumber! - 1, 1)));
  const previous = new Date(Date.UTC(year!, monthNumber! - 2, 1));
  const previousMonth = String(previous.getUTCFullYear()) + "-" + String(previous.getUTCMonth() + 1).padStart(2, "0");
  const endDate = month + "-" + String(days).padStart(2, "0");
  const previousDays = getDaysInMonth(previous);
  return {
    month,
    startDate: month + "-01",
    endDate,
    previousStartDate: previousMonth + "-01",
    previousEndDate: previousMonth + "-" + String(previousDays).padStart(2, "0"),
    days,
  };
}

export function moveExpenseMonth(month: string, offset: number): string {
  const range = monthRange(month);
  const [year, monthNumber] = range.month.split("-").map(Number);
  const moved = new Date(Date.UTC(year!, monthNumber! - 1 + offset, 1));
  return String(moved.getUTCFullYear()) + "-" + String(moved.getUTCMonth() + 1).padStart(2, "0");
}

function idrAmount(transaction: Transaction, rates: readonly ExchangeRate[]): number {
  const rate = rates.find((item) => item.currency === transaction.currency)?.idrPerUnit ?? 1;
  return convertToIdr(transaction.amountMinor, transaction.currency, rate);
}

function reportAmount(transaction: Transaction, currency: Currency, rates: readonly ExchangeRate[]): number {
  if (transaction.currency === currency) return transaction.amountMinor;
  const idr = idrAmount(transaction, rates);
  const rate = rates.find((item) => item.currency === currency)?.idrPerUnit ?? 1;
  const divisor = 10 ** (currency === "IDR" ? 0 : 2);
  const numerator = BigInt(idr) * BigInt(divisor);
  const denominator = BigInt(rate);
  const absolute = numerator < BigInt(0) ? -numerator : numerator;
  const rounded = (absolute + denominator / BigInt(2)) / denominator;
  return Number(numerator < BigInt(0) ? -rounded : rounded);
}

function filteredExpenses(data: AppData, period: ExpensePeriod, accountId?: string): Transaction[] {
  return data.transactions.filter((transaction) =>
    transaction.type === "expense" && !transaction.ownerFlow && !transaction.movedToWorkspaceId &&
    transaction.date >= period.startDate &&
    transaction.date <= period.endDate &&
    (!accountId || transaction.accountId === accountId),
  );
}

function breakdown(items: readonly Omit<ExpenseBreakdown, "percentage">[]): ExpenseBreakdown[] {
  const total = items.reduce((sum, item) => sum + item.amountMinor, 0);
  if (total <= 0) return items.map((item) => ({ ...item, percentage: 0 }));
  const remainders = items.map((item, index) => {
    const numerator = BigInt(item.amountMinor) * BigInt(100);
    return { index, floor: Number(numerator / BigInt(total)), remainder: numerator % BigInt(total) };
  });
  const percentages = remainders.map((item) => item.floor);
  let remaining = 100 - percentages.reduce((sum, value) => sum + value, 0);
  for (const item of remainders.toSorted((a, b) => a.remainder === b.remainder ? a.index - b.index : a.remainder > b.remainder ? -1 : 1)) {
    if (remaining <= 0) break;
    percentages[item.index] = percentages[item.index]! + 1;
    remaining -= 1;
  }
  return items.map((item, index) => ({ ...item, percentage: percentages[index]! }));
}

function topFirst(items: Omit<ExpenseBreakdown, "percentage">[]): Omit<ExpenseBreakdown, "percentage">[] {
  return items.filter((item) => item.amountMinor > 0).toSorted((a, b) => b.amountMinor - a.amountMinor || a.label.localeCompare(b.label, "id"));
}

function aggregateBy(
  expenses: readonly Transaction[],
  currency: Currency,
  rates: readonly ExchangeRate[],
  keyFor: (transaction: Transaction) => { id: string; label: string },
): ExpenseBreakdown[] {
  const totals = new Map<string, { id: string; label: string; amountMinor: number }>();
  for (const transaction of expenses) {
    const key = keyFor(transaction);
    const current = totals.get(key.id) ?? { ...key, amountMinor: 0 };
    current.amountMinor += reportAmount(transaction, currency, rates);
    totals.set(key.id, current);
  }
  return breakdown(topFirst([...totals.values()].map((item) => ({ ...item, filterIds: [item.id] }))));
}

function resolveCurrency(data: AppData, accountId?: string): Currency {
  if (!accountId) return "IDR";
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) throw new RangeError("Akun tidak ditemukan.");
  return account.currency;
}

export function expenseReport(data: AppData, month: string, accountId?: string): ExpenseReport {
  const period = monthRange(month);
  const currency = resolveCurrency(data, accountId);
  const expenses = filteredExpenses(data, period, accountId);
  const totalMinor = expenses.reduce((sum, transaction) => sum + reportAmount(transaction, currency, data.rates), 0);
  const categories = aggregateBy(expenses, currency, data.rates, (transaction) => {
    const category = data.categories.find((item) => item.id === transaction.categoryId);
    return { id: transaction.categoryId ?? "__none__", label: category?.name ?? "Tanpa kategori" };
  });
  const accounts = aggregateBy(expenses, currency, data.rates, (transaction) => {
    const account = data.accounts.find((item) => item.id === transaction.accountId);
    return { id: transaction.accountId, label: account?.name ?? "Akun dihapus" };
  });
  const merchants = aggregateBy(expenses, currency, data.rates, (transaction) => ({
    id: transaction.merchant.trim() ? transaction.merchant.trim().toLocaleLowerCase("id-ID") : "__empty__",
    label: transaction.merchant.trim() || "Tanpa merchant",
  }));
  return { period, currency, totalMinor, categories, accounts, merchants };
}

export function expenseTrend(data: AppData, month: string, accountId?: string, locale: "id" | "en" = "id"): ExpenseTrendPoint[] {
  const current = monthRange(month);
  const currency = resolveCurrency(data, accountId);
  return Array.from({ length: 6 }, (_, index) => moveExpenseMonth(current.month, index - 5)).map((bucketMonth) => {
    const period = monthRange(bucketMonth);
    const amountMinor = filteredExpenses(data, period, accountId).reduce(
      (sum, transaction) => sum + reportAmount(transaction, currency, data.rates),
      0,
    );
    return {
      month: bucketMonth,
      label: format(new Date(bucketMonth + "-01T12:00:00"), "MMM", { locale: locale === "en" ? enUS : id }),
      amountMinor,
    };
  });
}

export function groupSmallDonutItems(
  items: readonly ExpenseBreakdown[],
  thresholdPercent = 4,
): ExpenseBreakdown[] {
  const small = items.filter((item) => BigInt(item.percentage) < BigInt(thresholdPercent));
  const visible = items.filter((item) => BigInt(item.percentage) >= BigInt(thresholdPercent));
  if (small.length === 0) return [...items];
  const other = {
    id: "__other__",
    label: "Lainnya",
    amountMinor: small.reduce((sum, item) => sum + item.amountMinor, 0),
    percentage: small.reduce((sum, item) => sum + item.percentage, 0),
    filterIds: small.flatMap((item) => item.filterIds),
  };
  return [...visible, other].toSorted((a, b) => b.amountMinor - a.amountMinor);
}

function selectedTotal(data: AppData, period: ExpensePeriod, accountId?: string): number {
  const currency = resolveCurrency(data, accountId);
  return filteredExpenses(data, period, accountId).reduce(
    (sum, transaction) => sum + reportAmount(transaction, currency, data.rates),
    0,
  );
}

export function compareExpensePeriods(data: AppData, month: string, accountId?: string): ExpenseComparison {
  const period = monthRange(month);
  const currentMinor = selectedTotal(data, period, accountId);
  const previousMinor = selectedTotal(data, {
    ...period,
    month: period.previousStartDate.slice(0, 7),
    startDate: period.previousStartDate,
    endDate: period.previousEndDate,
  }, accountId);
  const differenceMinor = currentMinor - previousMinor;
  if (previousMinor === 0) {
    return { currentMinor, previousMinor, differenceMinor, percentChange: null, label: currentMinor > 0 ? "Baru" : "—" };
  }
  const numerator = BigInt(differenceMinor) * BigInt(100);
  const denominator = BigInt(previousMinor);
  const absolute = numerator < BigInt(0) ? -numerator : numerator;
  const rounded = Number((absolute + denominator / BigInt(2)) / denominator);
  const percentChange = numerator < BigInt(0) ? -rounded : rounded;
  return { currentMinor, previousMinor, differenceMinor, percentChange, label: (percentChange > 0 ? "+" : "") + String(percentChange) + "%" };
}
