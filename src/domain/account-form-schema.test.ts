import { describe, expect, it } from "vitest";
import { accountFormSchema } from "./schemas";

const account = {
  name: "Tabungan baru",
  institutionId: "bca",
  type: "bank",
  currency: "IDR",
  openingBalanceMinor: 0,
  color: "blue",
} as const;

describe("account form schema", () => {
  it("accepts zero or negative integer opening balances", () => {
    expect(accountFormSchema.safeParse(account).success).toBe(true);
    expect(accountFormSchema.safeParse({ ...account, openingBalanceMinor: -500_000 }).success).toBe(true);
  });

  it("requires a name and rejects fractional or unsafe balances", () => {
    expect(accountFormSchema.safeParse({ ...account, name: " " }).success).toBe(false);
    expect(accountFormSchema.safeParse({ ...account, openingBalanceMinor: 12.5 }).success).toBe(false);
    expect(accountFormSchema.safeParse({ ...account, openingBalanceMinor: Number.MAX_SAFE_INTEGER + 1 }).success).toBe(false);
  });
});
