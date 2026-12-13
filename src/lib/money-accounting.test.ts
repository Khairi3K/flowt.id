import { describe, expect, it } from "vitest";
import { formatMoneyAccounting } from "./money";

describe("formatMoneyAccounting", () => {
  it("formats zero and positives as IDR", () => {
    expect(formatMoneyAccounting(0)).toBe("Rp0");
    expect(formatMoneyAccounting(1_000_000)).toBe("Rp1.000.000");
  });

  it("puts negative amounts in parentheses", () => {
    expect(formatMoneyAccounting(-1_000_000)).toBe("Rp(1.000.000)");
  });

  it("accepts safe integer extremes and rejects fractional money", () => {
    expect(formatMoneyAccounting(Number.MAX_SAFE_INTEGER)).toBe("Rp9.007.199.254.740.991");
    expect(() => formatMoneyAccounting(1.1)).toThrow(RangeError);
    expect(() => formatMoneyAccounting(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);
  });
});
