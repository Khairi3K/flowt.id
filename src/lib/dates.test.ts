import { describe, expect, it } from "vitest";
import { daysInMonth, formatLocalDate, jakartaDate } from "./dates";

describe("date helpers", () => {
  it("keeps the Jakarta calendar day around UTC midnight", () =>
    expect(jakartaDate(new Date("2026-12-07T18:30:00.000Z"))).toBe(
      "2026-12-08",
    ));
  it("formats a stored local day without shifting it", () =>
    expect(formatLocalDate("2026-12-08", "yyyy-MM-dd")).toBe("2026-12-08"));
  it("handles leap February", () => expect(daysInMonth("2024-02")).toBe(29));
});
