import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { canUsePlanFeature, getImportUsage, planLimit } from "./plan";

describe("plan limits", () => {
  it("centralizes free and premium limits while keeping export unlimited", () => {
    expect(planLimit("free", "assistantMessages")).toBe(10);
    expect(planLimit("free", "aiUploads")).toBe(3);
    expect(planLimit("premium", "aiUploads")).toBe(30);
    expect(planLimit("free", "aiUploadsDaily")).toBe(3);
    expect(planLimit("premium", "aiUploadsDaily")).toBe(10);
    expect(planLimit("premium", "sharedMembers")).toBe(5);
    expect(planLimit("free", "dataExport")).toBeNull();
    expect(canUsePlanFeature("free", "assistantMessages", 9)).toBe(true);
    expect(canUsePlanFeature("free", "assistantMessages", 10)).toBe(false);
    expect(canUsePlanFeature("free", "aiUploadsDaily", 2)).toBe(true);
    expect(canUsePlanFeature("free", "aiUploadsDaily", 3)).toBe(false);
    expect(canUsePlanFeature("premium", "aiUploadsDaily", 3)).toBe(true);
    expect(canUsePlanFeature("free", "accounts", 10)).toBe(false);
    expect(canUsePlanFeature("free", "targets", 3)).toBe(false);
    expect(canUsePlanFeature("premium", "targets", 3)).toBe(true);
  });

  it("counts distinct import batches within the selected month only", () => {
    const transactions = createDemoData("2026-12-08").transactions;
    const imports = transactions.slice(0, 3).map((transaction, index) => ({
      ...transaction,
      date: index === 2 ? "2026-11-30" : "2026-12-08",
      importBatchId: index === 1 ? "batch-a" : `batch-${index}`,
    }));
    expect(getImportUsage(imports, "2026-12")).toBe(2);
    expect(getImportUsage(imports, "2026-11")).toBe(1);
  });
});
