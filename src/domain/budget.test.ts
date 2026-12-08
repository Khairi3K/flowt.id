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

  it("uses one remaining day at month end and starts the new month cleanly", () => {
    const january: Budget = { ...budget, month: "2027-01" };
    const transactions: Transaction[] = [
      {
        id: "december",
        accountId: "a",
        type: "expense",
        amountMinor: 900_000,
        currency: "IDR",
        date: "2026-12-31",
        createdAt: "2026-12-31T12:00:00+07:00",
        merchant: "Warung",
        categoryId: "food",
        note: "",
      },
      {
        id: "january",
        accountId: "a",
        type: "expense",
        amountMinor: 100_000,
        currency: "IDR",
        date: "2027-01-01",
        createdAt: "2027-01-01T12:00:00+07:00",
        merchant: "Warung",
        categoryId: "food",
        note: "",
      },
    ];
    expect(summarizeBudget(january, transactions, "2027-01-31")).toMatchObject({
      spentMinor: 100_000,
      remainingMinor: 3_000_000,
      perDayMinor: 3_000_000,
    });
  });
});
