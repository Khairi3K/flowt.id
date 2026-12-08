import { convertToIdr } from "@/lib/money";
import type { AppData, Budget } from "@/domain/types";

function toIdr(budget: Budget, data: AppData): number {
  const rate = data.rates.find((item) => item.currency === budget.currency)?.idrPerUnit ?? 1;
  return convertToIdr(budget.limitMinor, budget.currency, rate);
}

export function migrateLegacyBudgetData(data: AppData): AppData {
  const months = [...new Set(data.budgets.map((budget) => budget.month))];
  const budgets: Budget[] = [];
  for (const month of months) {
    const legacy = data.budgets.filter((budget) => budget.month === month);
    const totals = legacy.filter((budget) => budget.categoryId === null);
    const categories = new Map<string, Budget[]>();
    for (const budget of legacy) {
      if (!budget.categoryId) continue;
      categories.set(budget.categoryId, [...(categories.get(budget.categoryId) ?? []), budget]);
    }
    const allocationTotal = [...categories.values()].flat().reduce((sum, budget) => sum + toIdr(budget, data), 0);
    const oldTotal = totals.reduce((sum, budget) => sum + toIdr(budget, data), 0);
    if (totals.length > 0 || categories.size > 0) {
      budgets.push({
        id: totals[0]?.id ?? `budget-${month}-total`,
        categoryId: null,
        month,
        limitMinor: Math.max(oldTotal, allocationTotal),
        currency: "IDR",
      });
    }
    for (const [categoryId, rows] of categories) {
      budgets.push({
        id: rows[0]!.id,
        categoryId,
        month,
        limitMinor: rows.reduce((sum, budget) => sum + toIdr(budget, data), 0),
        currency: "IDR",
      });
    }
  }
  return { ...data, budgets };
}
