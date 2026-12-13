import { convertToIdr } from "@/lib/money";
import type { AppData } from "./types";

export interface WeeklyRecap {
  start: string;
  end: string;
  incomeMinor: number;
  expenseMinor: number;
  netMinor: number;
  previousExpenseMinor: number;
  expenseChangePercent: number | null;
  topCategory: { id: string; name: string; amountMinor: number } | null;
  topMerchant: { name: string; amountMinor: number } | null;
  transactionCount: number;
  dueBills: AppData["bills"];
  goalContributionsMinor: number;
}

export function weekBounds(day: string, weekStartsOn: "monday" | "sunday" = "monday") {
  const date = new Date(`${day}T12:00:00+07:00`);
  const weekday = (date.getUTCDay() + 6) % 7;
  const offset = weekStartsOn === "monday" ? weekday : (weekday + 1) % 7;
  const start = new Date(date);
  start.setUTCDate(start.getUTCDate() - offset);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 6);
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

export function weeklyRecap(data: AppData, start: string, weekStartsOn: "monday" | "sunday" = "monday"): WeeklyRecap {
  const bounds = weekBounds(start, weekStartsOn);
  start = bounds.start;
  const { end } = bounds;
  const previousStartDate = new Date(`${start}T12:00:00+07:00`);
  previousStartDate.setUTCDate(previousStartDate.getUTCDate() - 7);
  const previousStart = previousStartDate.toISOString().slice(0, 10);
  const previousEnd = weekBounds(previousStart, "monday").end;
  const rates = new Map(data.rates.map((rate) => [rate.currency, rate.idrPerUnit]));
  const transactions = data.transactions.filter((item) => item.date >= start && item.date <= end && item.type !== "transfer" && !item.ownerFlow && !item.movedToWorkspaceId);
  const previous = data.transactions.filter((item) => item.date >= previousStart && item.date <= previousEnd && item.type === "expense" && !item.ownerFlow && !item.movedToWorkspaceId);
  const idr = (item: (typeof transactions)[number]) => convertToIdr(item.amountMinor, item.currency, rates.get(item.currency) ?? 1);
  const expenseMinor = transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + idr(item), 0);
  const incomeMinor = transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + idr(item), 0);
  const previousExpenseMinor = previous.reduce((sum, item) => sum + idr(item), 0);
  const categoryTotals = new Map<string, number>();
  const merchantTotals = new Map<string, number>();
  for (const item of transactions.filter((item) => item.type === "expense")) {
    if (item.categoryId) categoryTotals.set(item.categoryId, (categoryTotals.get(item.categoryId) ?? 0) + idr(item));
    if (item.merchant) merchantTotals.set(item.merchant, (merchantTotals.get(item.merchant) ?? 0) + idr(item));
  }
  const [categoryId, categoryAmount] = [...categoryTotals].sort((a, b) => b[1] - a[1])[0] ?? [];
  const [merchantName, merchantAmount] = [...merchantTotals].sort((a, b) => b[1] - a[1])[0] ?? [];
  return {
    start, end, incomeMinor, expenseMinor, netMinor: incomeMinor - expenseMinor,
    previousExpenseMinor,
    expenseChangePercent: previousExpenseMinor ? ((expenseMinor - previousExpenseMinor) / previousExpenseMinor) * 100 : null,
    topCategory: categoryId ? { id: categoryId, name: data.categories.find((item) => item.id === categoryId)?.name ?? "Lainnya", amountMinor: categoryAmount ?? 0 } : null,
    topMerchant: merchantName ? { name: merchantName, amountMinor: merchantAmount ?? 0 } : null,
    transactionCount: transactions.length,
    dueBills: data.bills.filter((bill) => bill.dueDate >= start && bill.dueDate <= end),
    goalContributionsMinor: data.goalContributions.filter((item) => item.date >= start && item.date <= end).reduce((sum, item) => sum + convertToIdr(item.amountMinor, item.currency, rates.get(item.currency) ?? 1), 0),
  };
}
