import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import {
  budgetStatus,
  copyBudgetFromMonth,
  dailyAllowance,
  deleteBudgetData,
  detectThresholdCrossing,
  getMonthBudget,
  suggestBudget,
  upsertBudgetData,
} from "./budget";
import type { Budget, Transaction } from "./types";

const base = createDemoData("2026-12-08");
const emptyData = { ...base, budgets: [], transactions: [] };
const total: Budget = { id: "total", categoryId: null, month: "2026-12", limitMinor: 1_000_000, currency: "IDR" };
const allocation: Budget = { id: "exp-dining", categoryId: "exp-dining", month: "2026-12", limitMinor: 300_000, currency: "IDR" };
function expense(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: "tx", accountId: "acc-bca", type: "expense", amountMinor: 50_000, currency: "IDR",
    date: "2026-12-08", createdAt: "2026-12-08T12:00:00+07:00", merchant: "Warung", categoryId: "exp-dining", note: "", ...overrides,
  };
}

describe("budget domain", () => {
  it("reports no budget and derives all spending as uncategorized when there are no allocations", () => {
    const none = getMonthBudget({ month: "2026-12", budgets: [], transactions: [expense()], categories: base.categories, rates: base.rates, baseCurrency: "IDR", today: "2026-12-08" });
    expect(none).toMatchObject({ total: null, totalLimitMinor: 0, spentMinor: 50_000, status: "none", allocations: [], uncategorized: null });

    const summary = getMonthBudget({ month: "2026-12", budgets: [total], transactions: [expense(), expense({ id: "null", categoryId: null, amountMinor: 40_000 })], categories: base.categories, rates: base.rates, baseCurrency: "IDR", today: "2026-12-08" });
    expect(summary).toMatchObject({ totalLimitMinor: 1_000_000, spentMinor: 90_000, uncategorized: { limitMinor: 1_000_000, spentMinor: 90_000 } });
  });

  it("puts allocated and unallocated expenses into separate rows and ignores income and transfers", () => {
    const data = {
      ...emptyData,
      budgets: [total, allocation],
      transactions: [
        expense({ amountMinor: 120_000 }),
        expense({ id: "other-category", categoryId: "exp-online", amountMinor: 80_000 }),
        expense({ id: "no-category", categoryId: null, amountMinor: 50_000 }),
        expense({ id: "income", type: "income", amountMinor: 900_000 }),
        expense({ id: "transfer", type: "transfer", amountMinor: 800_000 }),
        expense({ id: "previous", date: "2026-11-30", amountMinor: 800_000 }),
      ],
    };
    const summary = getMonthBudget({ ...data, month: "2026-12", baseCurrency: "IDR", today: "2026-12-08" });
    expect(summary.spentMinor).toBe(250_000);
    expect(summary.allocations[0]).toMatchObject({ categoryId: "exp-dining", limitMinor: 300_000, spentMinor: 120_000 });
    expect(summary.uncategorized).toMatchObject({ limitMinor: 700_000, spentMinor: 130_000 });
    expect(summary.allocations.reduce((sum, item) => sum + item.limitMinor, summary.uncategorized!.limitMinor)).toBe(summary.totalLimitMinor);
    expect(summary.allocations.reduce((sum, item) => sum + item.spentMinor, summary.uncategorized!.spentMinor)).toBe(summary.spentMinor);
  });

  it("converts foreign account spending to the base currency with integer rounding", () => {
    const summary = getMonthBudget({
      month: "2026-12", budgets: [total], transactions: [expense({ amountMinor: 1_250, currency: "USD", categoryId: "exp-entertainment" })],
      categories: base.categories, rates: base.rates, baseCurrency: "IDR", today: "2026-12-08",
    });
    expect(summary.spentMinor).toBe(198_750);
    expect(summary.uncategorized?.spentMinor).toBe(198_750);
  });

  it("rejects allocations above the total and offers the required total", () => {
    const withTotal = { ...emptyData, budgets: [total] };
    expect(() => upsertBudgetData(withTotal, { ...allocation, limitMinor: 1_000_001 })).toThrow(/Total alokasi/);
    const raised = upsertBudgetData(withTotal, { ...allocation, limitMinor: 1_000_001 }, true);
    expect(raised.budgets.find((item) => item.categoryId === null)?.limitMinor).toBe(1_000_001);
    expect(() => getMonthBudget({ month: "2026-12", budgets: [total, { ...allocation, limitMinor: 1_000_001 }], transactions: [], categories: base.categories, rates: base.rates, baseCurrency: "IDR" })).toThrow(/melebihi/);
  });

  it("uses inclusive remaining days and handles month, leap-year, and year boundaries", () => {
    expect(dailyAllowance({ remainingMinor: 1_000_000, today: "2026-12-08", month: "2026-12" })).toBe(41_666);
    expect(dailyAllowance({ remainingMinor: 1_000_000, today: "2026-12-01", month: "2026-12" })).toBe(32_258);
    expect(dailyAllowance({ remainingMinor: 1_000_000, today: "2026-12-31", month: "2026-12" })).toBe(1_000_000);
    expect(dailyAllowance({ remainingMinor: 1_000_000, today: "2024-02-29", month: "2024-02" })).toBe(1_000_000);
    expect(dailyAllowance({ remainingMinor: 1_000_000, today: "2027-01-01", month: "2027-01" })).toBe(32_258);
    expect(dailyAllowance({ remainingMinor: 1_000_000, today: "2026-12-08", month: "2026-11" })).toBeNull();
    expect(dailyAllowance({ remainingMinor: -1, today: "2026-12-08", month: "2026-12" })).toBe(0);
  });

  it("sets watch at 80 percent or when spending pace is over ten points ahead", () => {
    expect(budgetStatus({ spent: 80, limit: 100, today: "2026-12-01", month: "2026-12" })).toBe("watch");
    expect(budgetStatus({ spent: 40, limit: 100, today: "2026-12-08", month: "2026-12" })).toBe("watch");
    expect(budgetStatus({ spent: 34, limit: 100, today: "2026-12-08", month: "2026-12" })).toBe("on_track");
    expect(budgetStatus({ spent: 100, limit: 100, today: "2026-12-31", month: "2026-12" })).toBe("watch");
    expect(budgetStatus({ spent: 101, limit: 100, today: "2026-12-31", month: "2026-12" })).toBe("over");
    expect(budgetStatus({ spent: 0, limit: 0, today: "2026-12-31", month: "2026-12" })).toBe("none");
  });

  it("copies a previous month total and allocations, replacing the destination month", () => {
    const previous = [{ ...total, month: "2026-11" }, { ...allocation, month: "2026-11" }];
    const copied = copyBudgetFromMonth(previous, "2026-11", "2026-12");
    expect(copied.filter((budget) => budget.month === "2026-12").map(({ categoryId, limitMinor }) => ({ categoryId, limitMinor }))).toEqual([
      { categoryId: null, limitMinor: 1_000_000 }, { categoryId: "exp-dining", limitMinor: 300_000 },
    ]);
    expect(copyBudgetFromMonth(previous, "2026-10", "2026-12")).toEqual(previous);
  });

  it("suggests rounded limits from the previous three full months and ignores current/income/transfer", () => {
    const tx = [
      expense({ date: "2026-09-10", amountMinor: 20_000 }),
      expense({ id: "oct", date: "2026-10-10", amountMinor: 30_000 }),
      expense({ id: "nov", date: "2026-11-10", amountMinor: 40_000 }),
      expense({ id: "tiny", categoryId: "exp-ride", date: "2026-10-10", amountMinor: 10_000 }),
      expense({ id: "current", date: "2026-12-01", amountMinor: 1_000_000 }),
      expense({ id: "income", type: "income", date: "2026-10-10", amountMinor: 1_000_000 }),
      expense({ id: "transfer", type: "transfer", date: "2026-10-10", amountMinor: 1_000_000 }),
    ];
    expect(suggestBudget({ transactions: tx, today: "2026-12-08", months: 3 })).toEqual({
      totalMinor: 40_000,
      allocations: [{ categoryId: "exp-dining", limitMinor: 30_000 }],
    });
    expect(suggestBudget({ transactions: [], today: "2026-12-08" })).toEqual({ totalMinor: 0, allocations: [] });
  });

  it("detects total and category 80/100 percent crossings after new or edited expenses", () => {
    const start = { ...emptyData, budgets: [total, allocation], transactions: [expense({ amountMinor: 230_000 })] };
    const after = { ...start, transactions: [...start.transactions, expense({ id: "new", amountMinor: 20_001 })] };
    expect(detectThresholdCrossing(start, after)).toEqual([
      { month: "2026-12", budgetId: "exp-dining", categoryId: "exp-dining", threshold: 80, spentMinor: 250_001, limitMinor: 300_000 },
    ]);
    const over = { ...start, transactions: [...start.transactions, expense({ id: "over", amountMinor: 70_001 })] };
    expect(detectThresholdCrossing(start, over).map((item) => [item.budgetId, item.threshold])).toEqual([["exp-dining", 80], ["exp-dining", 100]]);
    const edited = { ...start, transactions: [expense({ amountMinor: 250_001 })] };
    expect(detectThresholdCrossing(start, edited).map((item) => item.threshold)).toEqual([80]);
  });

  it("deletes only category allocations and leaves their history available for uncategorized spending", () => {
    const source = { ...emptyData, budgets: [total, allocation], transactions: [expense({ amountMinor: 120_000 })] };
    const next = deleteBudgetData(source, "exp-dining");
    const summary = getMonthBudget({ month: "2026-12", budgets: next.budgets, transactions: next.transactions, categories: next.categories, rates: next.rates, baseCurrency: "IDR" });
    expect(summary.uncategorized).toMatchObject({ limitMinor: 1_000_000, spentMinor: 120_000 });
    expect(() => deleteBudgetData(source, "total")).toThrow();
  });
});
