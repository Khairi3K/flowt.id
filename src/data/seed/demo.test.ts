import { describe, expect, it } from "vitest";
import { createDemoData } from "./demo";
import { institutions } from "./institutions";

describe("demo seed", () => {
  it("is deterministic and contains realistic multi-account history", () => {
    const first = createDemoData();
    expect(createDemoData()).toEqual(first);
    expect(first.accounts).toHaveLength(5);
    expect(first.transactions.length).toBeGreaterThan(60);
    expect(new Set(first.transactions.map((transaction) => transaction.type))).toEqual(new Set(["income", "expense", "transfer"]));
    expect(first.transactions.some((transaction) => transaction.merchant === "")).toBe(true);
    expect(first.accounts.some((account) => account.currency === "USD")).toBe(
      true,
    );
    expect(first.transactions.some((transaction) => transaction.accountId === "acc-wise" && transaction.type === "expense" && transaction.currency === "USD")).toBe(true);
  });
  it("has more than forty supported institutions", () =>
    expect(institutions.length).toBeGreaterThanOrEqual(40));
});
