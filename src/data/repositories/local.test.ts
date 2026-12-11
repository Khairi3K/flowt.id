// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { LocalRepository } from "./local";
import { createDemoData } from "@/data/seed/demo";
import type { ConversationRecord } from "@/features/assistant/types";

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
    const empty = await repository.getData();
    expect(empty.accounts).toHaveLength(0);
    expect(empty.categories).toHaveLength(42);
    expect(localStorage.getItem("flowt:data:v1")).toBeNull();
    expect(localStorage.getItem("flowt:conversations:v1")).toBeNull();
  });
  it("repairs missing defaults for an existing local account without replacing custom categories", async () => {
    const data = createDemoData();
    const custom = { id: "custom-1", name: "Kebutuhan rumah", kind: "expense" as const, icon: "house" };
    data.categories = [custom, data.categories.find((category) => category.id === "exp-dining")!];
    localStorage.setItem("flowt:data:v2", JSON.stringify(data));
    const migrated = await new LocalRepository(localStorage).getData();
    expect(migrated.categories).toHaveLength(43);
    expect(migrated.categories.find((category) => category.id === custom.id)).toEqual(custom);
    expect(migrated.categories.some((category) => category.id === "exp-groceries")).toBe(true);
  });
  it("stores conversation CRUD and resets the local message quota by Jakarta date", async () => {
    const repository = new LocalRepository(localStorage);
    const conversation: ConversationRecord = { id: "chat-1", title: "Kopi pagi", messages: [], createdAt: "2026-12-08T00:00:00Z", updatedAt: "2026-12-08T00:00:00Z" };
    await repository.saveConversation(conversation);
    await repository.appendConversationMessage(conversation.id, { id: "m1", role: "user", content: "hai", parts: [{ type: "text", text: "hai" }], status: "done", createdAt: conversation.createdAt });
    await repository.renameConversation(conversation.id, "Catatan baru");
    expect(await repository.listConversations()).toMatchObject([{ id: "chat-1", title: "Catatan baru", messages: [{ content: "hai" }] }]);
    expect(await repository.consumeAssistantQuota("2026-12-08", 1)).toBe(1);
    expect(await repository.consumeAssistantQuota("2026-12-08", 1)).toBeNull();
    expect(await repository.assistantQuota("2026-12-09")).toBe(0);
    await repository.removeConversation(conversation.id);
    expect(await repository.getConversation(conversation.id)).toBeNull();
  });
  it("migrates v1 data once and keeps the old key as a recoverable copy", async () => {
    const data = createDemoData();
    data.budgets = [
      { id: "legacy-total", categoryId: null, month: "2026-12", limitMinor: 500_000, currency: "IDR" },
      { id: "legacy-food", categoryId: "exp-dining", month: "2026-12", limitMinor: 200_000, currency: "IDR" },
    ];
    localStorage.setItem("flowt:data:v1", JSON.stringify(data));
    const repository = new LocalRepository(localStorage);
    const migrated = await repository.getData();
    expect(localStorage.getItem("flowt:data:v2")).not.toBeNull();
    expect(localStorage.getItem("flowt:data:v1")).not.toBeNull();
    expect(migrated.budgets[0]?.limitMinor).toBe(500_000);
    expect((await repository.getData()).budgets).toEqual(migrated.budgets);
  });
  it("normalizes legacy paid bill and saved goal fields into transaction and contribution data", async () => {
    const data = createDemoData("2026-12-08");
    const bill = data.bills[0]!;
    data.transactions.push({ id: "old-bill-payment", accountId: bill.accountId, type: "expense", amountMinor: bill.amountMinor, currency: bill.currency, date: "2026-12-08", createdAt: "2026-12-08T00:00:00.000Z", merchant: bill.name, categoryId: bill.categoryId, note: "", billId: bill.id });
    const legacy = {
      ...data,
      goalContributions: undefined,
      goals: [{ id: "old-goal", name: "Dana", targetMinor: 10_000, savedMinor: 4_000, currency: "IDR" as const, dueDate: "2027-01-01" }],
      bills: [{ id: bill.id, name: bill.name, dueDate: bill.dueDate, amountMinor: bill.amountMinor, currency: bill.currency, paid: true, accountId: bill.accountId }],
    };
    localStorage.setItem("flowt:data:v2", JSON.stringify(legacy));
    const migrated = await new LocalRepository(localStorage).getData();
    expect(migrated.bills[0]).toMatchObject({ id: bill.id, recurrence: "once", categoryId: "exp-utilities", reminderDaysBefore: 3 });
    expect(migrated.transactions.find((item) => item.id === "old-bill-payment")?.billDueDate).toBe(bill.dueDate);
    expect(migrated.goals[0]?.targetAmountMinor).toBe(10_000);
    expect(migrated.goalContributions).toContainEqual(expect.objectContaining({ goalId: "old-goal", amountMinor: 4_000, note: "Saldo awal" }));
    expect(localStorage.getItem("flowt:data:v2")).not.toContain('"paid"');
    expect(localStorage.getItem("flowt:data:v2")).not.toContain('"savedMinor"');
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
