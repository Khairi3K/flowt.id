import { describe, expect, it } from "vitest";
import { accountBalance, totalBalanceIdr } from "./balances";
import type { Account, Transaction } from "./types";

const accounts: Account[] = [
  {
    id: "a",
    name: "Bank",
    institutionId: "bca",
    type: "bank",
    currency: "IDR",
    openingBalanceMinor: 1_000_000,
    color: "blue",
  },
  {
    id: "b",
    name: "Dompet",
    institutionId: "cash",
    type: "cash",
    currency: "IDR",
    openingBalanceMinor: 0,
    color: "gray",
  },
];
const transfer: Transaction = {
  id: "t",
  accountId: "a",
  type: "transfer",
  amountMinor: 100_000,
  currency: "IDR",
  date: "2026-12-08",
  createdAt: "2026-12-08T00:00:00Z",
  merchant: "Transfer",
  categoryId: null,
  note: "",
  fromAccountId: "a",
  toAccountId: "b",
};

describe("account balances", () => {
  it("counts income, expenses, and transfers on their own accounts", () => {
    expect(accountBalance(accounts[0]!, [transfer])).toBe(900_000);
    expect(accountBalance(accounts[1]!, [transfer])).toBe(100_000);
  });
  it("converts aggregate balances with the demo rate", () => {
    expect(
      totalBalanceIdr(
        accounts,
        [transfer],
        [{ currency: "IDR", idrPerUnit: 1 }],
      ),
    ).toBe(1_000_000);
  });
  it("converts foreign account minor units before applying the rate", () => {
    const usd: Account = {
      ...accounts[0]!,
      id: "usd",
      currency: "USD",
      openingBalanceMinor: 12_500,
    };
    expect(
      totalBalanceIdr([usd], [], [{ currency: "USD", idrPerUnit: 15_900 }]),
    ).toBe(1_987_500);
  });
  it("keeps accounts without transactions at their opening balance", () => {
    expect(accountBalance(accounts[0]!, [])).toBe(1_000_000);
  });
  it("allows balances to become negative", () => {
    const expense: Transaction = {
      id: "expense", accountId: "a", type: "expense", amountMinor: 1_250_000,
      currency: "IDR", date: "2026-12-08", createdAt: "2026-12-08T00:00:00Z",
      merchant: "Tagihan", categoryId: "exp-utilities", note: "",
    };
    expect(accountBalance(accounts[0]!, [expense])).toBe(-250_000);
  });
  it("adds a transfer once to the combined balance", () => {
    expect(
      totalBalanceIdr(accounts, [transfer], [
        { currency: "IDR", idrPerUnit: 1 },
      ]),
    ).toBe(1_000_000);
  });
});
