import { describe, expect, it } from "vitest";
import { parseNominalId } from "./parse-nominal-id";

describe("parseNominalId", () => {
  it.each([["35rb", 35_000], ["35 ribu", 35_000], ["35k", 35_000], ["5,5jt", 5_500_000], ["1.5 juta", 1_500_000], ["setengah juta", 500_000], ["Rp35.000", 35_000], ["2 juta 500rb", 2_500_000], ["28k", 28_000]] as const)("parses %s", (input, amount) => expect(parseNominalId(input)).toBe(amount));
  it.each(["", "nol", "0", "Rp", "x500rb"])("ignores %s", (input) => expect(parseNominalId(input)).toBeNull());
});
