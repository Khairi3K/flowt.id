import type { BusinessAccount, Journal } from "./types";

const CASH_CODES = new Set(["1-1000", "1-1001"]);
export interface CashBalancePoint {
  date: string;
  amountMinor: number;
}

function dayOffset(date: string, offset: number): string {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + offset);
  return value.toISOString().slice(0, 10);
}

/** Derives daily closing cash from opening balances and posted cash journals. */
export function buildCashBalanceHistory(
  accounts: readonly BusinessAccount[],
  journals: readonly Journal[],
  today: string,
  days = 30,
): CashBalancePoint[] {
  if (!Number.isInteger(days) || days < 1 || days > 366) throw new RangeError("days must be an integer from 1 to 366");
  const cashAccounts = accounts.filter((account) => CASH_CODES.has(account.code));
  const cashCodes = new Set(cashAccounts.map((account) => account.code));
  const firstDay = dayOffset(today, -(days - 1));
  let balance = cashAccounts.reduce((total, account) => total + account.openingBalanceMinor, 0);
  const byDate = new Map<string, number>();

  for (const journal of journals) {
    if (!journal.posted || journal.date > today) continue;
    const delta = journal.lines.reduce((total, line) => {
      if (!cashCodes.has(line.accountCode)) return total;
      return total + line.debitMinor - line.creditMinor;
    }, 0);
    if (journal.date < firstDay) balance += delta;
    else byDate.set(journal.date, (byDate.get(journal.date) ?? 0) + delta);
  }

  return Array.from({ length: days }, (_, index) => {
    const date = dayOffset(firstDay, index);
    balance += byDate.get(date) ?? 0;
    return { date, amountMinor: balance };
  });
}
