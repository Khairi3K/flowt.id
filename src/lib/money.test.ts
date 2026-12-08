import { describe, expect, it } from "vitest";
import { convertToIdr, formatMoney, parseMoneyInput } from "./money";

describe("money helpers", () => {
  it("formats rupiah without a space", () =>
    expect(formatMoney(1_000_000)).toBe("Rp1.000.000"));
  it("formats foreign currency from its minor unit", () =>
    expect(formatMoney(12_345, "USD")).toBe("US$123,45"));
  it("parses Indonesian grouping and decimal input to integer units", () => {
    expect(parseMoneyInput("1.250.000")).toBe(1_250_000);
    expect(parseMoneyInput("1.250,5")).toBe(1_251);
    expect(parseMoneyInput("123,45", "USD")).toBe(12_345);
    expect(parseMoneyInput("")).toBeNull();
  });
  it("converts into IDR with integer rounding", () =>
    expect(convertToIdr(1_000, "USD", 15_900)).toBe(159_000));
});
