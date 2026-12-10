import type { AppData } from "./types";

export interface SharedLink {
  id: string;
  token: string;
  accountIds: string[];
  includeSummary: boolean;
  revoked: boolean;
  createdAt: string;
}

export function filterSharedData(data: AppData, link: SharedLink): AppData | null {
  if (link.revoked) return null;
  const accounts = data.accounts.filter((account) => link.accountIds.includes(account.id));
  const ids = new Set(accounts.map((account) => account.id));
  const transactions = data.transactions.filter((item) => ids.has(item.accountId) || (item.type === "transfer" && !!item.toAccountId && ids.has(item.toAccountId)));
  const categoryIds = new Set(transactions.map((item) => item.categoryId).filter((id): id is string => !!id));
  return {
    ...data,
    profile: { ...data.profile, name: "Tampilan bersama" },
    accounts,
    transactions,
    categories: data.categories.filter((item) => categoryIds.has(item.id)),
    budgets: [], bills: [], goals: [], goalContributions: [],
    rates: link.includeSummary ? data.rates : [],
  };
}
