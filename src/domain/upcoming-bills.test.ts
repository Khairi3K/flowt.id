import { describe, expect, it } from "vitest";
import { nearestUpcomingBill } from "./upcoming-bills";
import type { Bill } from "./types";

const bills: Bill[] = [
  { id: "late", name: "Internet", dueDate: "2026-12-20", amountMinor: 1, currency: "IDR", recurrence: "once", categoryId: "exp-utilities", reminderDaysBefore: 3, accountId: "a" },
  { id: "today", name: "Listrik", dueDate: "2026-12-08", amountMinor: 1, currency: "IDR", recurrence: "once", categoryId: "exp-utilities", reminderDaysBefore: 3, accountId: "a" },
  { id: "paid", name: "Streaming", dueDate: "2026-12-07", amountMinor: 1, currency: "IDR", recurrence: "once", categoryId: "exp-utilities", reminderDaysBefore: 3, accountId: "a" },
];

describe("nearest upcoming bill", () => {
  it("includes today and sorts by due date", () => {
    expect(nearestUpcomingBill(bills, "2026-12-08")?.id).toBe("today");
  });

  it("returns null when every bill is paid or overdue", () => {
    expect(nearestUpcomingBill([{ ...bills[2]! }, { ...bills[0]!, dueDate: "2026-12-01" }], "2026-12-08")).toBeNull();
  });
});
