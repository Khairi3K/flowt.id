import { describe, expect, it } from "vitest";
import { summarizeMonth } from "./monthly-summary";
import type { Transaction } from "./types";

const base: Transaction = {
  id: "tx",
  accountId: "a",
  type: "expense",
  amountMinor: 100_000,
  currency: "IDR",
  date: "2026-12-31",
  createdAt: "2026-12-31T12:00:00+07:00",
  merchant: "Warung",
  categoryId: "exp-dining",
  note: "",
};

describe("monthly summary", () => {
  it("includes the first and last day of the selected month", () => {
    expect(
      summarizeMonth(
        [
          { ...base, id: "first", date: "2026-12-01" },
          { ...base, id: "last" },
          { ...base, id: "previous", date: "2026-11-30" },
        ],
        "2026-12",
        [],
      ),
    ).toEqual({ incomeMinor: 0, expenseMinor: 200_000 });
  });

  it("separates income, expenses and ignores transfers", () => {
    expect(
      summarizeMonth(
        [
          { ...base, type: "income", amountMinor: 2_000_000 },
          base,
          { ...base, type: "transfer", amountMinor: 800_000 },
        ],
        "2026-12",
        [],
      ),
    ).toEqual({ incomeMinor: 2_000_000, expenseMinor: 100_000 });
  });

  it("converts foreign transactions to IDR using integer minor units", () => {
    expect(
      summarizeMonth(
        [{ ...base, amountMinor: 125, currency: "USD" }],
        "2026-12",
        [{ currency: "USD", idrPerUnit: 15_900 }],
      ),
    ).toEqual({ incomeMinor: 0, expenseMinor: 19_875 });
  });

  it("excludes owner contributions and withdrawals from income and expenses", () => {
    expect(summarizeMonth([
      { ...base, id: "contribution", ownerFlow: "contribution", amountMinor: 500_000 },
      { ...base, id: "withdrawal", type: "income", ownerFlow: "withdrawal", amountMinor: 250_000 },
      { ...base, id: "moved", movedToWorkspaceId: "biz-test", amountMinor: 75_000 },
      base,
    ], "2026-12", [])).toEqual({ incomeMinor: 0, expenseMinor: 100_000 });
  });
});
