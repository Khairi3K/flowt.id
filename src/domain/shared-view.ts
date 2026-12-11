import type { AppData } from "./types";
import { z } from "zod";

export const sharedLinkCommandSchema = z.array(z.object({
  id: z.string().min(1).max(120), accountIds: z.array(z.string().min(1)).min(1).max(100),
  includeSummary: z.boolean(), revoked: z.boolean(), createdAt: z.iso.datetime(),
})).max(100);

export interface SharedLink {
  id: string;
  token?: string;
  accountIds: string[];
  includeSummary: boolean;
  revoked: boolean;
  createdAt: string;
  expiresAt?: string;
}

function omitPrivateReferences(transaction: AppData["transactions"][number]) {
  const result = { ...transaction };
  delete result.billId;
  delete result.relatedTransactionId;
  delete result.importBatchId;
  return result;
}

export function filterSharedData(data: AppData, link: SharedLink): AppData | null {
  if (link.revoked) return null;
  const accounts = data.accounts.filter((account) => link.accountIds.includes(account.id));
  const ids = new Set(accounts.map((account) => account.id));
  const transactions = data.transactions.flatMap((item) => {
    if (item.type !== "transfer") {
      if (!ids.has(item.accountId)) return [];
      return [omitPrivateReferences(item)];
    }
    const fromAccountId = item.fromAccountId && ids.has(item.fromAccountId) ? item.fromAccountId : undefined;
    const toAccountId = item.toAccountId && ids.has(item.toAccountId) ? item.toAccountId : undefined;
    if (!fromAccountId && !toAccountId) return [];
    return [{ ...omitPrivateReferences(item), accountId: fromAccountId ?? toAccountId!, fromAccountId, toAccountId }];
  });
  const categoryIds = new Set(transactions.map((item) => item.categoryId).filter((id): id is string => !!id));
  return {
    ...data,
    profile: { id: "shared-view", name: "Tampilan bersama", onboardedAt: null },
    accounts,
    transactions,
    categories: data.categories.filter((item) => categoryIds.has(item.id)),
    budgets: [], bills: [], goals: [], goalContributions: [],
    rates: link.includeSummary ? data.rates : [],
  };
}
