import { describe, expect, it } from "vitest";
import { formatLocalDate, jakartaDate } from "./dates";

describe("Jakarta date helpers", () => {
  it("keeps the local date across midnight in Asia/Jakarta", () => {
    expect(jakartaDate(new Date("2026-12-07T16:59:59.000Z"))).toBe("2026-12-07");
    expect(jakartaDate(new Date("2026-12-07T17:00:00.000Z"))).toBe("2026-12-08");
  });

  it("formats dates without shifting their calendar day", () => {
    expect(formatLocalDate("2026-12-31", "d MMMM yyyy")).toBe("31 Desember 2026");
    expect(formatLocalDate("2026-12-31", "d MMMM yyyy", "en")).toBe("31 December 2026");
  });
});
