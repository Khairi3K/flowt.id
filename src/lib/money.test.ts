import { describe, expect, it } from "vitest";
import { convertToIdr, formatMoney, parseMoneyInput } from "./money";

describe("money helpers", () => {
  it("formats Indonesian Rupiah without a space", () => {
    expect(formatMoney(1_000_000)).toBe("Rp1.000.000");
  });

  it("keeps both decimal places for foreign currency", () => {
    expect(formatMoney(1_250, "USD")).toBe("US$12,50");
  });

  it("parses input to an integer in minor currency units", () => {
    expect(parseMoneyInput("US$ 12,50", "USD")).toBe(1_250);
    expect(parseMoneyInput("Rp1.000.000")).toBe(1_000_000);
    expect(parseMoneyInput("-Rp1.000")).toBe(-1_000);
    expect(parseMoneyInput("12.345,67", "USD")).toBe(1_234_567);
    expect(parseMoneyInput(",50", "USD")).toBe(50);
    expect(parseMoneyInput("", "USD")).toBeNull();
    expect(parseMoneyInput("1,5", "IDR")).toBeNull();
    expect(parseMoneyInput("1,234", "USD")).toBeNull();
  });

  it("converts foreign minor units with integer rounding", () => {
    expect(convertToIdr(125, "USD", 15_900)).toBe(19_875);
    expect(convertToIdr(-125, "USD", 15_900)).toBe(-19_875);
  });

  it("rejects fractional values in monetary conversion", () => {
    expect(() => convertToIdr(12.5, "USD", 15_900)).toThrow(RangeError);
    expect(() => convertToIdr(125, "USD", 15_900.5)).toThrow(RangeError);
  });
});
