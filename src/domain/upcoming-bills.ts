import type { Bill } from "./types";

export function nearestUpcomingBill(
  bills: readonly Bill[],
  today: string,
): Bill | null {
  return (
    bills
      .filter((bill) => !bill.paid && bill.dueDate >= today)
      .toSorted((a, b) => a.dueDate.localeCompare(b.dueDate))[0] ?? null
  );
}
