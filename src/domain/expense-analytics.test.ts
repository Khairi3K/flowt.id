import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import {
  compareExpensePeriods,
  expenseReport,
  expenseTrend,
  groupSmallDonutItems,
  monthRange,
  moveExpenseMonth,
} from "./expense-analytics";
import type { Transaction } from "./types";

const data = createDemoData();
const sample: Transaction = {
  id: "expense-idr",
  accountId: "acc-bca",
  type: "expense",
  amountMinor: 50_000,
  currency: "IDR",
  date: "2024-02-29",
  createdAt: "2024-03-01T00:05:00.000Z",
  merchant: "Warung",
  categoryId: "exp-dining",
  note: "",
};
const withTransactions = (transactions: Transaction[]) => ({ ...data, transactions });

describe("expense analytics domain", () => {
  it("calculates month boundaries, leap days, and previous year/month navigation", () => {
    expect(monthRange("2024-02")).toEqual({
      month: "2024-02",
      startDate: "2024-02-01",
      endDate: "2024-02-29",
      previousStartDate: "2024-01-01",
      previousEndDate: "2024-01-31",
      days: 29,
    });
    expect(moveExpenseMonth("2027-01", -1)).toBe("2026-12");
    expect(moveExpenseMonth("2026-12", 1)).toBe("2027-01");
    expect(() => monthRange("2026-13")).toThrow("tidak valid");
  });

  it("counts expenses once, ignores income and transfer, and converts combined total to IDR", () => {
    const report = expenseReport(withTransactions([
      sample,
      { ...sample, id: "bill", accountId: "acc-mandiri", amountMinor: 100_000, categoryId: "exp-utilities", billId: "bill-internet" },
      { ...sample, id: "usd", accountId: "acc-wise", amountMinor: 1_250, currency: "USD", categoryId: "exp-entertainment", merchant: "Spotify" },
      { ...sample, id: "transfer-fee", amountMinor: 2_500, note: "Biaya admin", relatedTransactionId: "transfer" },
      { ...sample, id: "income", type: "income", amountMinor: 9_000_000 },
      { ...sample, id: "transfer", type: "transfer", amountMinor: 5_000_000 },
      { ...sample, id: "previous", date: "2024-01-31", amountMinor: 99_000 },
    ]), "2024-02");
    expect(report.totalMinor).toBe(351_250);
    expect(report.currency).toBe("IDR");
    expect(report.categories.reduce((sum, item) => sum + item.percentage, 0)).toBe(100);
    expect(report.accounts.reduce((sum, item) => sum + item.percentage, 0)).toBe(100);
    expect(report.merchants.reduce((sum, item) => sum + item.percentage, 0)).toBe(100);
    expect(report.merchants.find((item) => item.label === "Spotify")?.amountMinor).toBe(198_750);
  });

  it("keeps a selected foreign account in its own currency", () => {
    const report = expenseReport(withTransactions([
      { ...sample, accountId: "acc-wise", amountMinor: 1_250, currency: "USD" },
    ]), "2024-02", "acc-wise");
    expect(report).toMatchObject({ currency: "USD", totalMinor: 1_250 });
    expect(expenseTrend(withTransactions([
      { ...sample, accountId: "acc-wise", amountMinor: 1_250, currency: "USD" },
    ]), "2024-02", "acc-wise").at(-1)?.amountMinor).toBe(1_250);
  });

  it("returns six calendar-month trend buckets across year and month boundaries", () => {
    const trend = expenseTrend(withTransactions([sample]), "2024-02");
    expect(trend).toHaveLength(6);
    expect(trend.map((item) => item.month)).toEqual(["2023-09", "2023-10", "2023-11", "2023-12", "2024-01", "2024-02"]);
    expect(trend.at(-1)?.amountMinor).toBe(50_000);
    expect(expenseTrend(withTransactions([sample]), "2024-02", undefined, "en").at(-1)?.label).toBe("Feb");
  });

  it("reports empty periods and a new increase when the previous period is zero", () => {
    const report = expenseReport(withTransactions([]), "2024-02");
    expect(report.totalMinor).toBe(0);
    expect(report.categories).toEqual([]);
    expect(compareExpensePeriods(withTransactions([sample]), "2024-02")).toMatchObject({
      previousMinor: 0,
      percentChange: null,
      label: "Baru",
    });
  });

  it("groups sub-four-percent slices as Lainnya and preserves their filters", () => {
    const grouped = groupSmallDonutItems([
      { id: "major", label: "Besar", amountMinor: 970, percentage: 97, filterIds: ["major"] },
      { id: "small-a", label: "Kecil A", amountMinor: 20, percentage: 2, filterIds: ["small-a"] },
      { id: "small-b", label: "Kecil B", amountMinor: 10, percentage: 1, filterIds: ["small-b"] },
    ]);
    expect(grouped).toEqual([
      { id: "major", label: "Besar", amountMinor: 970, percentage: 97, filterIds: ["major"] },
      { id: "__other__", label: "Lainnya", amountMinor: 30, percentage: 3, filterIds: ["small-a", "small-b"] },
    ]);
    expect(groupSmallDonutItems(grouped).reduce((sum, item) => sum + item.percentage, 0)).toBe(100);
  });
});
