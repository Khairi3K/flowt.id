import { describe, expect, it } from "vitest";
import { billStatus, isBillPaidThisPeriod, nextBillDueDate, recordBillPayment } from "./bills";
import { createDemoData } from "@/data/seed/demo";

describe("bill domain", () => {
  it("keeps a monthly due date anchored at day 31 through February", () => {
    const bill = { ...createDemoData().bills[0]!, dueDate: "2027-01-31", anchorDay: 31 };
    expect(nextBillDueDate(bill)).toBe("2027-02-28");
    expect(nextBillDueDate({ ...bill, dueDate: "2027-02-28" })).toBe("2027-03-31");
  });
  it("handles leap day, weekly and one-time recurrences as Jakarta date strings", () => {
    const bill = createDemoData().bills[0]!;
    expect(nextBillDueDate({ ...bill, dueDate: "2024-02-29", recurrence: "yearly", anchorDay: 29, anchorMonth: 1 })).toBe("2025-02-28");
    expect(nextBillDueDate({ ...bill, dueDate: "2026-12-31", recurrence: "weekly" })).toBe("2027-01-07");
    expect(nextBillDueDate({ ...bill, dueDate: "2026-12-31", recurrence: "once" })).toBe("2026-12-31");
  });
  it("derives overdue, today, upcoming and paid statuses from linked transactions", () => {
    const bill = createDemoData().bills[0]!;
    expect(billStatus({ ...bill, dueDate: "2026-12-01" }, [], "2026-12-08")).toBe("overdue");
    expect(billStatus({ ...bill, dueDate: "2026-12-08" }, [], "2026-12-08")).toBe("today");
    expect(billStatus({ ...bill, dueDate: "2026-12-20" }, [], "2026-12-08")).toBe("upcoming");
    const paid = { id: "payment", accountId: bill.accountId, type: "expense" as const, amountMinor: bill.amountMinor, currency: bill.currency, date: "2026-12-08", createdAt: "2026-12-08T00:00:00.000Z", merchant: bill.name, categoryId: bill.categoryId, note: "", billId: bill.id, billDueDate: bill.dueDate };
    expect(billStatus(bill, [paid], "2026-12-08")).toBe("paid");
    const next = recordBillPayment(createDemoData(), paid);
    const advanced = next.bills.find((item) => item.id === bill.id)!;
    expect(advanced.dueDate).toBe("2027-01-12");
    expect(isBillPaidThisPeriod(advanced, next.transactions, "2026-12-08")).toBe(true);
  });
});
