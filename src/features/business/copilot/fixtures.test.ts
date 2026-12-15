import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { changesForScenario, denseWorkbookFixture, FIXTURE_TODAY, initialCopilotState, workbookFixtures } from "./fixtures";
import { c, copilotMessages } from "./messages";

describe("business workbook fixtures", () => {
  it("uses stable workbook records and a fixed date", () => {
    expect(FIXTURE_TODAY).toBe("2026-12-15");
    expect(workbookFixtures.map((workbook) => workbook.id)).toEqual(["budget-2026", "monthly-report", "sales-target"]);
    expect(workbookFixtures.every((workbook) => workbook.tabs.length > 0)).toBe(true);
  });

  it("keeps deterministic dense preview bounds", () => {
    expect(denseWorkbookFixture.tabs).toHaveLength(40);
    expect(denseWorkbookFixture.tabs.every((tab) => tab.rows.length === 200 && tab.rows.every((row) => row.length === 5))).toBe(true);
  });

  it("keeps overwrite values marked separately from safe fill changes", () => {
    const safe = changesForScenario("fill");
    const overwrite = changesForScenario("overwrite");
    expect(safe.length).toBeGreaterThan(4);
    expect(safe.every((change) => !change.overwrite)).toBe(true);
    expect(overwrite.filter((change) => change.overwrite)).toHaveLength(3);
  });

  it("starts isolated with read-only permission and no workbook writes", () => {
    expect(initialCopilotState()).toEqual({ connections: [], links: [], applied: [], undone: false, hiddenOnboarding: false, defaultPermission: "read" });
  });

  it("does not import financial write repositories or request remote services", () => {
    const ui = readFileSync(new URL("./copilot-ui.tsx", import.meta.url), "utf8");
    const storage = readFileSync(new URL("./storage.ts", import.meta.url), "utf8");
    const fixtures = readFileSync(new URL("./fixtures.ts", import.meta.url), "utf8");
    expect(ui).not.toMatch(/@\/data\/repositories\/business-hooks|useSaveBusinessDataset|useRecordOwnerFlow/);
    expect(ui).not.toMatch(/fetch\s*\(/);
    expect(storage).not.toMatch(/flowt:data:v[0-9]/);
    expect(fixtures).toContain('"flowt:copilot:v1"');
  });

  it("keeps product copy clear of prototype labels", () => {
    const copy = Object.values(copilotMessages).flatMap((locale) => Object.values(locale)).join(" ");
    expect(copy).not.toMatch(/\b(demo|sample|mock|tiruan|contoh)\b/i);
  });

  it("provides localized strings for core actions", () => {
    expect(c("id", "apply")).toBe("Terapkan");
    expect(c("en", "apply")).toBe("Apply");
    expect(c("id", "openWorkbookPage")).toBe("Buka detail");
    expect(c("en", "openWorkbookPage")).toBe("Open details");
  });
});
