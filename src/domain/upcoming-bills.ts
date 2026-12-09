import type { Bill } from "./types";
import { isBillPaidForDueDate } from "./bills";
import type { Transaction } from "./types";

export function nearestUpcomingBill(
  bills: readonly Bill[],
  today: string,
  transactions: readonly Transaction[] = [],
): Bill | null {
  return (
    bills
      .filter((bill) => bill.dueDate >= today && !isBillPaidForDueDate(bill, transactions))
      .toSorted((a, b) => a.dueDate.localeCompare(b.dueDate))[0] ?? null
  );
}
