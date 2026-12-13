import type { Account, AppData, Transaction } from "./types";

export function transactionsForAccount(
  accountId: string,
  transactions: readonly Transaction[],
): Transaction[] {
  return transactions
    .filter(
      (transaction) =>
        transaction.accountId === accountId ||
        transaction.fromAccountId === accountId ||
        transaction.toAccountId === accountId,
    )
    .toSorted(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
    );
}

export function summarizeAccount(
  account: Account,
  transactions: readonly Transaction[],
) {
  return transactions.reduce(
    (summary, transaction) => {
      if (transaction.accountId !== account.id || transaction.ownerFlow || transaction.movedToWorkspaceId) return summary;
      if (transaction.type === "income") summary.incomeMinor += transaction.amountMinor;
      if (transaction.type === "expense") summary.expenseMinor += transaction.amountMinor;
      return summary;
    },
    { incomeMinor: 0, expenseMinor: 0 },
  );
}

export function deleteAccountData(data: AppData, accountId: string): AppData {
  const reason = accountDeletionBlockReason(data, accountId);
  if (reason) throw new Error(reason);
  return {
    ...data,
    accounts: data.accounts.filter((account) => account.id !== accountId),
  };
}

export function accountDeletionBlockReason(data: AppData, accountId: string): string | null {
  if (!data.accounts.some((account) => account.id === accountId)) return "Akun tidak ditemukan.";
  if (data.transactions.some((transaction) =>
    transaction.accountId === accountId ||
    transaction.fromAccountId === accountId ||
    transaction.toAccountId === accountId,
  )) return "Akun yang memiliki riwayat transaksi tidak dapat dihapus.";
  if (data.bills.some((bill) => bill.accountId === accountId)) {
    return "Pindahkan tagihan dari akun ini sebelum menghapusnya.";
  }
  if (data.goals.some((goal) => goal.accountId === accountId)) {
    return "Pindahkan target dari akun ini sebelum menghapusnya.";
  }
  return null;
}

export function saveAccountData(data: AppData, account: Account): AppData {
  const index = data.accounts.findIndex((item) => item.id === account.id);
  if (index === -1) return { ...data, accounts: [...data.accounts, account] };

  const current = data.accounts[index]!;
  const hasActivity = data.transactions.some(
    (transaction) =>
      transaction.accountId === account.id ||
      transaction.fromAccountId === account.id ||
      transaction.toAccountId === account.id,
  ) || data.bills.some((bill) => bill.accountId === account.id) || data.goals.some((goal) => goal.accountId === account.id);
  if (hasActivity && current.currency !== account.currency) {
    throw new Error("Mata uang akun tidak bisa diubah setelah ada transaksi.");
  }
  return {
    ...data,
    accounts: data.accounts.map((item) => (item.id === account.id ? account : item)),
  };
}
