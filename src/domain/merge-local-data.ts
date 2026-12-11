import { namespaceAppData } from "./namespace-app-data";
import type { AppData } from "./types";

export function mergeLocalAppData(existing: AppData, local: AppData, prefix: string): AppData {
  const imported = namespaceAppData(local, prefix);
  const currentCategoryIds = new Map(existing.categories.map((category) => [`${category.kind}:${category.name.trim().toLocaleLowerCase("id-ID")}`, category.id]));
  const categoryRemap = new Map<string, string>();
  for (const category of local.categories) {
    const existingId = currentCategoryIds.get(`${category.kind}:${category.name.trim().toLocaleLowerCase("id-ID")}`);
    categoryRemap.set(`${prefix}${category.id}`, existingId ?? `${prefix}${category.id}`);
  }
  const categoryId = (id: string | null) => id ? categoryRemap.get(id) ?? id : null;
  const categories = [
    ...existing.categories,
    ...imported.categories.filter((category) => !currentCategoryIds.has(`${category.kind}:${category.name.trim().toLocaleLowerCase("id-ID")}`)),
  ];
  const rates = new Map(existing.rates.map((rate) => [rate.currency, rate]));
  for (const rate of local.rates) rates.set(rate.currency, rate);
  return {
    profile: {
      ...existing.profile,
      name: local.profile.name.trim() || existing.profile.name,
      onboardedAt: existing.profile.onboardedAt ?? local.profile.onboardedAt,
    },
    accounts: [...existing.accounts, ...imported.accounts],
    categories,
    transactions: [...existing.transactions, ...imported.transactions.map((row) => ({ ...row, categoryId: categoryId(row.categoryId) }))],
    budgets: [...existing.budgets, ...imported.budgets.map((row) => ({ ...row, categoryId: categoryId(row.categoryId) }))],
    bills: [...existing.bills, ...imported.bills.map((row) => ({ ...row, categoryId: categoryId(row.categoryId) ?? row.categoryId }))],
    goals: [...existing.goals, ...imported.goals],
    goalContributions: [...existing.goalContributions, ...imported.goalContributions],
    rates: [...rates.values()],
  };
}
