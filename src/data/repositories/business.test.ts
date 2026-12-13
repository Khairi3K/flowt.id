import { beforeEach, describe, expect, it } from "vitest";
import { businessStorageKey, LocalBusinessRepository } from "./business";

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() { return values.size; },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => values.delete(key),
    setItem: (key, value) => values.set(key, String(value)),
  };
}

let storage: Storage;

describe("LocalBusinessRepository", () => {
  beforeEach(() => { storage = memoryStorage(); });

  it("uses an isolated versioned key and persists workspace selection", async () => {
    const repo = new LocalBusinessRepository(storage);
    const workspace = await repo.createWorkspace({ name: "Studio Baru", entity: "perorangan", industry: "jasa", isPkp: "unknown", fiscalYearStartMonth: 1, mode: "simple", invoicePrefix: "SB", defaultPaymentDays: 14 }, "biz-test");
    expect(storage.getItem(businessStorageKey)).toContain("biz-test");
    expect(storage.getItem("flowt:data:v2")).toBeNull();
    expect((await repo.getSnapshot()).activeWorkspaceId).toBe("biz-test");
    expect(await repo.getWorkspace(workspace.id)).toEqual(workspace);
  });

  it("loads and clears demo business data without touching personal storage", async () => {
    storage.setItem("flowt:data:v2", "personal-data");
    const repo = new LocalBusinessRepository(storage);
    const demo = await repo.loadDemo("2026-12-14");
    expect(demo.workspaces).toHaveLength(2);
    await repo.clear();
    expect(storage.getItem(businessStorageKey)).toBeNull();
    expect(storage.getItem("flowt:data:v2")).toBe("personal-data");
  });

  it("preserves corrupt stored data and reports the read failure", async () => {
    storage.setItem(businessStorageKey, "not-json");
    await expect(new LocalBusinessRepository(storage).getSnapshot()).rejects.toThrow();
    expect(storage.getItem(businessStorageKey)).toBe("not-json");
  });

  it("rejects unbalanced journals before saving a business snapshot", async () => {
    const repo = new LocalBusinessRepository(storage);
    const workspace = await repo.createWorkspace({ name: "Studio Seimbang", entity: "perorangan", industry: "jasa", isPkp: "unknown", fiscalYearStartMonth: 1, mode: "simple", invoicePrefix: "SS", defaultPaymentDays: 14 }, "biz-balanced");
    const snapshot = await repo.getSnapshot();
    snapshot.journalsByWorkspace[workspace.id] = [{ id: "bad", date: "2026-12-14", memo: "Tidak seimbang", sourceEvent: "test", posted: true, lines: [{ accountCode: "1-1000", accountName: "Kas", accountType: "asset", debitMinor: 100, creditMinor: 0 }, { accountCode: "4-1000", accountName: "Pendapatan", accountType: "revenue", debitMinor: 0, creditMinor: 50 }] }];
    await expect(repo.saveSnapshot(snapshot)).rejects.toThrow("Jurnal harus seimbang");
    expect(JSON.parse(storage.getItem(businessStorageKey) ?? "{}").journalsByWorkspace[workspace.id]).toEqual([]);
  });
});
