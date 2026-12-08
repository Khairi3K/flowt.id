import {
  currencyExponent,
  type Account,
  type ExchangeRate,
  type Transaction,
} from "./types";

export function accountBalance(
  account: Account,
  transactions: readonly Transaction[],
): number {
  return transactions.reduce((balance, transaction) => {
    if (transaction.type === "transfer") {
      if (transaction.fromAccountId === account.id)
        return balance - transaction.amountMinor;
      if (transaction.toAccountId === account.id)
        return balance + transaction.amountMinor;
      return balance;
    }
    if (transaction.accountId !== account.id) return balance;
    return (
      balance +
      (transaction.type === "income"
        ? transaction.amountMinor
        : -transaction.amountMinor)
    );
  }, account.openingBalanceMinor);
}

export function totalBalanceIdr(
  accounts: readonly Account[],
  transactions: readonly Transaction[],
  rates: readonly ExchangeRate[],
): number {
  return accounts.reduce((sum, account) => {
    const rate =
      rates.find((item) => item.currency === account.currency)?.idrPerUnit ?? 1;
    const majorUnits =
      accountBalance(account, transactions) /
      10 ** currencyExponent[account.currency];
    return sum + Math.round(majorUnits * rate);
  }, 0);
}
