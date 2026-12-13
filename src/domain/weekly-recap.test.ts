import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { weekBounds, weeklyRecap } from "./weekly-recap";

describe("weekly recap", () => {
  it("uses Jakarta calendar dates and crosses month/year boundaries", () => {
    expect(weekBounds("2027-01-01")).toEqual({ start: "2026-12-28", end: "2027-01-03" });
    expect(weekBounds("2026-12-10", "sunday").start).toBe("2026-12-06");
  });

  it("ignores transfers and handles empty previous weeks without dividing by zero", () => {
    const data = createDemoData("2026-12-08");
    const recap = weeklyRecap(data, "2026-06-01");
    expect(recap.transactionCount).toBe(data.transactions.filter((item) => item.date >= "2026-06-01" && item.date <= "2026-06-07" && item.type !== "transfer").length);
    expect(recap.expenseChangePercent).toBeNull();
  });

  it("keeps the demo recap's previous week highlights deterministic", () => {
    const recap = weeklyRecap(createDemoData("2026-12-14"), "2026-12-07");
    expect(recap.topCategory?.id).toBe("exp-utilities");
  });
});
