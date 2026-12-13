import { convertToIdr } from "@/lib/money";
import type { ExchangeRate, Transaction } from "./types";

export interface MonthlySummary {
  incomeMinor: number;
  expenseMinor: number;
}

export function summarizeMonth(
  transactions: readonly Transaction[],
  month: string,
  rates: readonly ExchangeRate[],
): MonthlySummary {
  return transactions.reduce<MonthlySummary>(
    (summary, transaction) => {
      if (
        transaction.type === "transfer" || transaction.ownerFlow || transaction.movedToWorkspaceId ||
        !transaction.date.startsWith(`${month}-`)
      ) {
        return summary;
      }
      const rate =
        rates.find((item) => item.currency === transaction.currency)
          ?.idrPerUnit ?? 1;
      const amount = convertToIdr(
        transaction.amountMinor,
        transaction.currency,
        rate,
      );
      if (transaction.type === "income") summary.incomeMinor += amount;
      else summary.expenseMinor += amount;
      return summary;
    },
    { incomeMinor: 0, expenseMinor: 0 },
  );
}
