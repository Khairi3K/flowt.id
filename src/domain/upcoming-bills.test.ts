import { describe, expect, it } from "vitest";
import { nearestUpcomingBill } from "./upcoming-bills";
import type { Bill } from "./types";

const bills: Bill[] = [
  { id: "late", name: "Internet", dueDate: "2026-12-20", amountMinor: 1, currency: "IDR", paid: false, accountId: "a" },
  { id: "today", name: "Listrik", dueDate: "2026-12-08", amountMinor: 1, currency: "IDR", paid: false, accountId: "a" },
  { id: "paid", name: "Streaming", dueDate: "2026-12-07", amountMinor: 1, currency: "IDR", paid: true, accountId: "a" },
];

describe("nearest upcoming bill", () => {
  it("includes today, sorts by due date and skips paid bills", () => {
    expect(nearestUpcomingBill(bills, "2026-12-08")?.id).toBe("today");
  });

  it("returns null when every bill is paid or overdue", () => {
    expect(nearestUpcomingBill([{ ...bills[2]! }, { ...bills[0]!, dueDate: "2026-12-01" }], "2026-12-08")).toBeNull();
  });
});
