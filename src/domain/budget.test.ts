import { describe, expect, it } from "vitest";
import { summarizeBudget } from "./budget";
import type { Budget, Transaction } from "./types";

const budget: Budget = {
  id: "b",
  categoryId: "food",
  month: "2026-12",
  limitMinor: 3_100_000,
  currency: "IDR",
};
const transactions: Transaction[] = [
  {
    id: "1",
    accountId: "a",
    type: "expense",
    amountMinor: 310_000,
    currency: "IDR",
    date: "2026-12-08",
    createdAt: "2026-12-08T00:00:00Z",
    merchant: "Warung",
    categoryId: "food",
    note: "",
  },
];

describe("budget summary", () => {
  it("includes today in remaining daily allowance", () => {
    expect(summarizeBudget(budget, transactions, "2026-12-08")).toMatchObject({
      spentMinor: 310_000,
      remainingMinor: 2_790_000,
      perDayMinor: 116_250,
    });
  });
  it("does not count other categories", () => {
    expect(
      summarizeBudget(
        { ...budget, categoryId: null },
        transactions,
        "2026-12-08",
      ).spentMinor,
    ).toBe(0);
  });
});
