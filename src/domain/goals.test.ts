import { describe, expect, it } from "vitest";
import { goalProgress } from "./goals";
import { createDemoData } from "@/data/seed/demo";

describe("goal progress", () => {
  it("calculates integer remaining amount, percentage and monthly need", () => {
    const goal = { id: "g", name: "Trip", targetAmountMinor: 10_000, currency: "IDR" as const, dueDate: "2027-03-10" };
    const contributions = [{ id: "c", goalId: "g", date: "2026-12-01", amountMinor: 2_500, currency: "IDR" as const, note: "" }];
    expect(goalProgress(goal, contributions, "2026-12-09")).toMatchObject({ savedMinor: 2_500, remainingMinor: 7_500, percent: 25, complete: false, monthlyNeededMinor: 1_875 });
  });
  it("marks a completed goal and an overdue goal", () => {
    const goal = createDemoData().goals[0]!;
    const full = [{ id: "all", goalId: goal.id, date: "2026-12-09", amountMinor: goal.targetAmountMinor, currency: goal.currency, note: "" }];
    expect(goalProgress(goal, full, "2026-12-09")).toMatchObject({ complete: true, percent: 100, remainingMinor: 0, monthlyNeededMinor: null });
    expect(goalProgress({ ...goal, dueDate: "2026-12-01" }, [], "2026-12-09").overdue).toBe(true);
  });
});
