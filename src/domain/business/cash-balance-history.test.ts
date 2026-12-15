import { describe, expect, it } from "vitest";
import { buildCashBalanceHistory } from "./cash-balance-history";
import type { BusinessAccount, Journal } from "./types";

const accounts: BusinessAccount[] = [
  { id: "cash", code: "1-1000", name: "Kas", type: "asset", openingBalanceMinor: 100_000 },
  { id: "bank", code: "1-1001", name: "Bank", type: "asset", openingBalanceMinor: 250_000 },
  { id: "revenue", code: "4-1000", name: "Pendapatan", type: "revenue", openingBalanceMinor: 0 },
];
const journal = (date: string, debitMinor: number, creditMinor = 0, posted = true): Journal => ({
  id: date,
  date,
  memo: "fixture",
  sourceEvent: "cash_sale",
  posted,
  lines: [
    { accountCode: "1-1000", accountName: "Kas", accountType: "asset", debitMinor, creditMinor: 0 },
    { accountCode: "4-1000", accountName: "Pendapatan", accountType: "revenue", debitMinor: 0, creditMinor: debitMinor },
    ...(creditMinor ? [{ accountCode: "1-1001", accountName: "Bank", accountType: "asset" as const, debitMinor: 0, creditMinor }] : []),
  ],
});

describe("buildCashBalanceHistory", () => {
  it("returns deterministic daily closing balances including opening balances", () => {
    expect(buildCashBalanceHistory(accounts, [journal("2026-12-14", 50_000)], "2026-12-15", 3)).toEqual([
      { date: "2026-12-13", amountMinor: 350_000 },
      { date: "2026-12-14", amountMinor: 400_000 },
      { date: "2026-12-15", amountMinor: 400_000 },
    ]);
  });

  it("includes earlier history and excludes unposted, future, and noncash lines", () => {
    const result = buildCashBalanceHistory(accounts, [
      journal("2026-12-10", 20_000),
      journal("2026-12-14", 50_000, 10_000),
      journal("2026-12-14", 900_000, 0, false),
      journal("2026-12-18", 800_000),
    ], "2026-12-15", 2);
    expect(result).toEqual([
      { date: "2026-12-14", amountMinor: 410_000 },
      { date: "2026-12-15", amountMinor: 410_000 },
    ]);
  });

  it("rejects invalid ranges and returns opening balance for a new workspace", () => {
    expect(buildCashBalanceHistory(accounts, [], "2026-12-15", 1)).toEqual([{ date: "2026-12-15", amountMinor: 350_000 }]);
    expect(() => buildCashBalanceHistory(accounts, [], "2026-12-15", 0)).toThrow(RangeError);
  });
});
