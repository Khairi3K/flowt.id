import { getDaysInMonth } from "date-fns";
import type { Budget, Transaction } from "./types";

export interface BudgetSummary {
  spentMinor: number;
  remainingMinor: number;
  percent: number;
  perDayMinor: number;
}

export function summarizeBudget(
  budget: Budget,
  transactions: readonly Transaction[],
  today: string,
): BudgetSummary {
  const spentMinor = transactions
    .filter(
      (item) =>
        item.type === "expense" &&
        item.date.startsWith(budget.month) &&
        item.categoryId === budget.categoryId,
    )
    .reduce((sum, item) => sum + item.amountMinor, 0);
  const remainingMinor = budget.limitMinor - spentMinor;
  const [year, month, day] = today.split("-").map(Number);
  const monthStart = new Date(Date.UTC(year!, month! - 1, 1));
  const sameMonth = budget.month === today.slice(0, 7);
  const daysRemaining = sameMonth
    ? getDaysInMonth(new Date(Date.UTC(year!, month! - 1, day!))) - day! + 1
    : getDaysInMonth(monthStart);
  return {
    spentMinor,
    remainingMinor,
    percent:
      budget.limitMinor === 0 ? 0 : (spentMinor / budget.limitMinor) * 100,
    perDayMinor: Math.floor(remainingMinor / daysRemaining),
  };
}
