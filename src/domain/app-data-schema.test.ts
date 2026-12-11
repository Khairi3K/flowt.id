import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { appDataSchema } from "./app-data-schema";

describe("app data boundary schema", () => {
  it("accepts demo data and rejects invalid money and cross-reference data", () => {
    const data = createDemoData("2026-12-10");
    const result = appDataSchema.safeParse(data);
    expect(result.success, result.success ? "" : JSON.stringify(result.error.issues)).toBe(true);
    expect(appDataSchema.safeParse({ ...data, transactions: [{ ...data.transactions[0], amountMinor: Number.MAX_SAFE_INTEGER + 1 }] }).success).toBe(false);
    expect(appDataSchema.safeParse({ ...data, transactions: [{ ...data.transactions[0], accountId: "foreign" }] }).success).toBe(false);
  });

  it("rejects duplicate monthly budgets for an uncategorized allocation", () => {
    const data = createDemoData("2026-12-10");
    const total = data.budgets.find((budget) => budget.categoryId === null)!;
    expect(appDataSchema.safeParse({ ...data, budgets: [total, { ...total, id: "duplicate-total" }] }).success).toBe(false);
  });
});
