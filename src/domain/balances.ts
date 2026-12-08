import {
  type Account,
  type ExchangeRate,
  type Transaction,
} from "./types";
import { convertToIdr } from "@/lib/money";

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
    return sum + convertToIdr(accountBalance(account, transactions), account.currency, rate);
  }, 0);
}
