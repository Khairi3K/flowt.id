import { describe, expect, it } from "vitest";
import { createDemoData } from "./demo";
import { institutions } from "./institutions";
import { getMonthBudget } from "@/domain/budget";
import { accountBalance } from "@/domain/balances";

describe("demo seed", () => {
  it("is deterministic and contains realistic multi-account history", () => {
    const first = createDemoData();
    expect(createDemoData()).toEqual(first);
    expect(first.accounts).toHaveLength(6);
    expect(first.transactions.length).toBeGreaterThan(60);
    expect(new Set(first.transactions.map((transaction) => transaction.type))).toEqual(new Set(["income", "expense", "transfer"]));
    expect(first.transactions.some((transaction) => transaction.merchant === "")).toBe(true);
    expect(first.accounts.some((account) => account.currency === "USD")).toBe(
      true,
    );
    expect(first.transactions.some((transaction) => transaction.accountId === "acc-wise" && transaction.type === "expense" && transaction.currency === "USD")).toBe(true);
    expect(first.transactions.some((transaction) => transaction.date.startsWith("2026-12") && transaction.type === "income" && transaction.categoryId === "inc-salary")).toBe(true);
    expect(first.transactions.some((transaction) => transaction.accountId === "acc-credit" && transaction.type === "expense")).toBe(true);
  });
  it("has more than forty supported institutions", () =>
    expect(institutions.length).toBeGreaterThanOrEqual(40));
  it("keeps non-credit seed balances non-negative and budget limits rounded to Rp10.000", () => {
    const data = createDemoData("2026-12-09");
    for (const account of data.accounts.filter((item) => item.type !== "credit")) {
      expect(accountBalance(account, data.transactions), account.name).toBeGreaterThanOrEqual(0);
    }
    for (const budget of data.budgets) expect(budget.limitMinor % 10_000).toBe(0);
  });
  it("includes salary in every seeded calendar month and realistic entertainment subscription data", () => {
    const data = createDemoData("2026-12-09");
    for (const month of ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"]) {
      expect(data.transactions.some((item) => item.type === "income" && item.categoryId === "inc-salary" && item.date.startsWith(month))).toBe(true);
    }
    const subscriptions = data.transactions.filter((item) => item.merchant === "Netflix");
    expect(subscriptions.length).toBeGreaterThan(0);
    expect(subscriptions.every((item) => item.amountMinor === 65_000 && item.categoryId === "exp-subscriptions")).toBe(true);
  });
  it("seeds a monthly total, mixed category statuses, unallocated spending, and prior budgets", () => {
    const data = createDemoData("2026-12-08");
    const summary = getMonthBudget({ month: "2026-12", budgets: data.budgets, transactions: data.transactions, categories: data.categories, rates: data.rates, baseCurrency: "IDR", today: "2026-12-08" });
    expect(summary.allocations).toHaveLength(5);
    expect(summary.allocations.some((line) => line.status === "over")).toBe(true);
    expect(summary.allocations.some((line) => line.status === "watch")).toBe(true);
    expect(summary.allocations.some((line) => line.status === "on_track")).toBe(true);
    expect(summary.uncategorized?.spentMinor).toBeGreaterThan(0);
    expect(data.budgets.some((budget) => budget.month === "2026-11" && budget.categoryId === null)).toBe(true);
  });
});
