import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { migrateLegacyBudgetData } from "./migrations";

describe("legacy local budget migration", () => {
  it("keeps all financial data, converts limits to IDR, and raises a low total to fit allocations", () => {
    const data = createDemoData("2026-12-08");
    data.budgets = [
      { id: "old-total", categoryId: null, month: "2026-12", limitMinor: 500_000, currency: "IDR" },
      { id: "food-a", categoryId: "exp-dining", month: "2026-12", limitMinor: 300_000, currency: "IDR" },
      { id: "food-b", categoryId: "exp-dining", month: "2026-12", limitMinor: 200_000, currency: "IDR" },
      { id: "usd", categoryId: "exp-ride", month: "2026-12", limitMinor: 1_000, currency: "USD" },
    ];
    const migrated = migrateLegacyBudgetData(data);
    expect(migrated.profile).toBe(data.profile);
    expect(migrated.accounts).toBe(data.accounts);
    expect(migrated.transactions).toBe(data.transactions);
    expect(migrated.budgets).toEqual([
      { id: "old-total", categoryId: null, month: "2026-12", limitMinor: 659_000, currency: "IDR" },
      { id: "food-a", categoryId: "exp-dining", month: "2026-12", limitMinor: 500_000, currency: "IDR" },
      { id: "usd", categoryId: "exp-ride", month: "2026-12", limitMinor: 159_000, currency: "IDR" },
    ]);
  });

  it("keeps a larger legacy total unchanged", () => {
    const data = createDemoData();
    data.budgets = [
      { id: "total", categoryId: null, month: "2026-12", limitMinor: 2_000_000, currency: "IDR" },
      { id: "exp-dining", categoryId: "exp-dining", month: "2026-12", limitMinor: 500_000, currency: "IDR" },
    ];
    expect(migrateLegacyBudgetData(data).budgets.find((budget) => budget.categoryId === null)?.limitMinor).toBe(2_000_000);
  });
});
