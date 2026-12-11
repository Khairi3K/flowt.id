import type { AppData } from "./types";

export function namespaceAppData(data: AppData, prefix: string): AppData {
  const ids = new Map<string, string>();
  for (const rows of [data.accounts, data.categories, data.transactions, data.budgets, data.bills, data.goals, data.goalContributions]) {
    for (const row of rows) ids.set(row.id, `${prefix}${row.id}`);
  }
  const id = (value: string) => ids.get(value) ?? `${prefix}${value}`;
  return {
    ...data,
    accounts: data.accounts.map((row) => ({ ...row, id: id(row.id) })),
    categories: data.categories.map((row) => ({ ...row, id: id(row.id) })),
    budgets: data.budgets.map((row) => ({ ...row, id: id(row.id), categoryId: row.categoryId ? id(row.categoryId) : null })),
    bills: data.bills.map((row) => ({ ...row, id: id(row.id), accountId: id(row.accountId), categoryId: id(row.categoryId) })),
    goals: data.goals.map((row) => ({ ...row, id: id(row.id), ...(row.accountId ? { accountId: id(row.accountId) } : {}) })),
    goalContributions: data.goalContributions.map((row) => ({ ...row, id: id(row.id), goalId: id(row.goalId) })),
    transactions: data.transactions.map((row) => ({
      ...row, id: id(row.id), accountId: id(row.accountId), categoryId: row.categoryId ? id(row.categoryId) : null,
      ...(row.billId ? { billId: id(row.billId) } : {}), ...(row.fromAccountId ? { fromAccountId: id(row.fromAccountId) } : {}),
      ...(row.toAccountId ? { toAccountId: id(row.toAccountId) } : {}), ...(row.relatedTransactionId ? { relatedTransactionId: id(row.relatedTransactionId) } : {}),
    })),
  };
}
