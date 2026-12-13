import { describe, expect, it } from "vitest";
import { buildBalanceSheet, validateJournal } from "@/domain/business/accounting";
import { createDemoBusinessData } from "./demo";

describe("business demo dataset", () => {
  it("is stable and contains two isolated demo workspaces", () => {
    const first = createDemoBusinessData("2026-12-14");
    expect(createDemoBusinessData("2026-12-14")).toEqual(first);
    expect(first.workspaces.map((item) => item.name)).toEqual(["Kopi Senja", "Studio Lentera"]);
    expect(first.activeWorkspaceId).toBeNull();
    expect(first.journalsByWorkspace["biz-kopi-senja"]).not.toBe(first.journalsByWorkspace["biz-studio-lentera"]);
  });

  it("posts only balanced integer journals across both seeds", () => {
    const data = createDemoBusinessData("2026-12-14");
    for (const journals of Object.values(data.journalsByWorkspace)) {
      for (const journal of journals) {
        expect(validateJournal(journal).valid).toBe(true);
        for (const row of journal.lines) {
          expect(Number.isSafeInteger(row.debitMinor)).toBe(true);
          expect(Number.isSafeInteger(row.creditMinor)).toBe(true);
        }
      }
    }
    for (const workspace of data.workspaces) {
      expect(buildBalanceSheet(data.accountsByWorkspace[workspace.id] ?? [], data.journalsByWorkspace[workspace.id] ?? []).balanced).toBe(true);
    }
  });
});
