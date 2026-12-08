// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { LocalRepository } from "./local";
import { createDemoData } from "@/data/seed/demo";

describe("local repository", () => {
  beforeEach(() => localStorage.clear());
  it("persists demo data and clears it", async () => {
    const repository = new LocalRepository(localStorage);
    const data = await repository.loadDemo();
    expect(data.profile.onboardedAt).not.toBeNull();
    expect((await repository.getData()).transactions).toHaveLength(
      data.transactions.length,
    );
    await repository.clearAll();
    expect((await repository.getData()).accounts).toHaveLength(0);
    expect(localStorage.getItem("flowt:data:v1")).toBeNull();
  });
  it("migrates v1 data once and keeps the old key as a recoverable copy", async () => {
    const data = createDemoData();
    data.budgets = [
      { id: "legacy-total", categoryId: null, month: "2026-12", limitMinor: 500_000, currency: "IDR" },
      { id: "legacy-food", categoryId: "food", month: "2026-12", limitMinor: 200_000, currency: "IDR" },
    ];
    localStorage.setItem("flowt:data:v1", JSON.stringify(data));
    const repository = new LocalRepository(localStorage);
    const migrated = await repository.getData();
    expect(localStorage.getItem("flowt:data:v2")).not.toBeNull();
    expect(localStorage.getItem("flowt:data:v1")).not.toBeNull();
    expect(migrated.budgets[0]?.limitMinor).toBe(500_000);
    expect((await repository.getData()).budgets).toEqual(migrated.budgets);
  });
  it("filters and pages transactions through the repository", async () => {
    const data = createDemoData();
    const storage = { getItem: () => JSON.stringify(data), setItem: () => undefined, removeItem: () => undefined } as unknown as Storage;
    const repository = new LocalRepository(storage);
    const first = await repository.listTransactions({ type: "income" }, 0, 2);
    expect(first.items).toHaveLength(2);
    expect(first.total).toBeGreaterThan(2);
    expect(first.nextOffset).toBe(2);
    const second = await repository.listTransactions({ type: "income" }, first.nextOffset!, 2);
    expect(second.items.every((item) => item.type === "income")).toBe(true);
    expect(second.items[0]?.id).not.toBe(first.items[0]?.id);
  });
  it("updates, deletes, and restores transaction data through the repository", async () => {
    const repository = new LocalRepository(localStorage);
    const data = await repository.loadDemo();
    const original = data.transactions.find((item) => item.type === "expense")!;
    await repository.updateTransaction(original.id, {
      type: "expense", amountMinor: original.amountMinor + 10_000, accountId: original.accountId,
      categoryId: original.categoryId!, merchant: "Diperbarui", date: original.date, note: original.note,
    });
    expect((await repository.getData()).transactions.find((item) => item.id === original.id)?.merchant).toBe("Diperbarui");
    const snapshot = await repository.deleteTransaction(original.id);
    expect((await repository.getData()).transactions.some((item) => item.id === original.id)).toBe(false);
    await repository.restoreTransaction(snapshot);
    expect((await repository.getData()).transactions.some((item) => item.id === original.id)).toBe(true);
  });
});
