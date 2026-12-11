import type { AppData } from "@/domain/types";
import { createDemoData } from "@/data/seed/demo";
import type { Repository } from "./types";
import { pageTransactions } from "@/domain/transaction-list";
import { deleteTransactionData, restoreTransactionData, updateTransactionData, type DeletedTransactionSnapshot } from "@/domain/transaction-mutations";
import type { ManualTransactionForm } from "@/domain/schemas";
import { createManualTransactions, appendManualTransactions } from "@/domain/manual-transactions";
import { migrateLegacyBudgetData } from "./migrations";
import type { ConversationRecord } from "@/features/assistant/types";
import { demoConversations } from "@/data/seed/demo-conversations";
import { defaultUserSettings, userSettingsSchema, type UserSettings } from "@/domain/user-settings";
import { filterSharedData, type SharedLink } from "@/domain/shared-view";
import type { LocalImportPayload } from "@/domain/local-import-schema";
import { ensureDefaultCategories } from "@/data/seed/categories";

const STORAGE_KEY = "flowt:data:v2";
const LEGACY_STORAGE_KEY = "flowt:data:v1";
const CONVERSATIONS_KEY = "flowt:conversations:v1";
const QUOTA_KEY = "flowt:assistant-quota:v1";
const SETTINGS_KEY = "flowt:user-settings:v1";
const SHARED_KEY = "flowt:shared-links:v1";
const emptyData = (): AppData => ({
  profile: { id: "user-local", name: "", onboardedAt: null },
  accounts: [],
  categories: createDemoData().categories,
  transactions: [],
  budgets: [],
  bills: [],
  goals: [],
  goalContributions: [],
  rates: createDemoData().rates,
});

export class LocalRepository implements Repository {
  constructor(
    private readonly storage: Storage | null = typeof window === "undefined"
      ? null
      : window.localStorage,
  ) {}
  async exportForAccountImport(): Promise<LocalImportPayload | null> {
    const hasLocalData = [STORAGE_KEY, LEGACY_STORAGE_KEY, CONVERSATIONS_KEY, SETTINGS_KEY, SHARED_KEY].some((key) => this.storage?.getItem(key) !== null && this.storage?.getItem(key) !== undefined);
    if (!hasLocalData) return null;
    const sharedLinks = await this.getSharedLinks();
    return {
      data: await this.getData(),
      settings: await this.getSettings(),
      conversations: await this.listConversations(),
      sharedLinks: sharedLinks.map(({ id, accountIds, includeSummary, revoked, createdAt }) => ({ id, accountIds, includeSummary, revoked, createdAt })),
    };
  }
  async importLocalData() { return { imported: false }; }
  async savePlan(plan: "free" | "premium") {
    const data = await this.getData();
    await this.saveData({ ...data, profile: { ...data.profile, plan } });
  }
  async getSettings(): Promise<UserSettings> {
    const raw = this.storage?.getItem(SETTINGS_KEY);
    if (!raw) return defaultUserSettings;
    try { return userSettingsSchema.parse(JSON.parse(raw)); } catch { return defaultUserSettings; }
  }
  async getSharedLinks(): Promise<SharedLink[]> {
    try { return JSON.parse(this.storage?.getItem(SHARED_KEY) ?? "[]") as SharedLink[]; } catch { return []; }
  }
  async saveSharedLinks(links: SharedLink[]): Promise<SharedLink[]> {
    const current = await this.getSharedLinks();
    const saved = links.map((link) => {
      const previous = current.find((item) => item.id === link.id);
      const token = link.token ?? previous?.token ?? (!link.revoked ? crypto.randomUUID() : undefined);
      return { ...link, ...(token ? { token } : {}) };
    });
    this.storage?.setItem(SHARED_KEY, JSON.stringify(saved));
    return saved;
  }
  async getSharedView(token: string): Promise<AppData | null> {
    const link = (await this.getSharedLinks()).find((item) => item.token === token);
    return link ? filterSharedData(await this.getData(), link) : null;
  }
  async saveSettings(settings: UserSettings): Promise<void> {
    this.storage?.setItem(SETTINGS_KEY, JSON.stringify(userSettingsSchema.parse(settings)));
  }
  async getData(): Promise<AppData> {
    const raw = this.storage?.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Omit<AppData, "goals" | "bills"> & { goals?: Array<Record<string, unknown>>; bills?: Array<Record<string, unknown>> };
        const migrated = migrateLegacyBudgetData(parsed as unknown as AppData);
        const goals = (parsed.goals ?? []).map((goal) => {
          const { savedMinor, targetMinor, ...clean } = goal;
          void savedMinor;
          return { ...clean, targetAmountMinor: Number(goal.targetAmountMinor ?? targetMinor ?? 0) };
        }) as AppData["goals"];
        const latestTransactionDate = parsed.transactions.map((item) => item.date).toSorted().at(-1) ?? "2026-12-09";
        const goalContributions = Array.isArray(parsed.goalContributions) ? parsed.goalContributions as AppData["goalContributions"] : (parsed.goals ?? []).flatMap((goal) => Number(goal.savedMinor ?? 0) > 0 ? [{ id: `migration-goal-${String(goal.id)}`, goalId: String(goal.id), date: latestTransactionDate, amountMinor: Number(goal.savedMinor), currency: (goal.currency ?? "IDR") as AppData["rates"][number]["currency"], note: "Saldo awal" }] : []);
        const bills = (parsed.bills ?? []).map((item) => {
          const { paid, ...bill } = item;
          void paid;
          return { ...bill, recurrence: bill.recurrence ?? "once", categoryId: bill.categoryId ?? "exp-utilities", reminderDaysBefore: Number(bill.reminderDaysBefore ?? 3), anchorDay: Number(bill.anchorDay ?? String(bill.dueDate).slice(8, 10)) };
        }) as unknown as AppData["bills"];
        const transactions = parsed.transactions.map((transaction) => {
          const bill = parsed.bills?.find((item) => item.id === transaction.billId);
          return bill?.paid && transaction.billId && !transaction.billDueDate ? { ...transaction, billDueDate: String(bill.dueDate) } : transaction;
        });
        const rates = parsed.rates.map((rate) => ({ ...rate, asOfDate: rate.asOfDate ?? "2026-12-09" }));
        const result = { ...migrated, categories: ensureDefaultCategories(migrated.categories), transactions, rates, bills, goals, goalContributions };
        if (JSON.stringify(result) !== raw) await this.saveData(result);
        return result;
      } catch {
        this.storage?.removeItem(STORAGE_KEY);
      }
    }
    const legacy = this.storage?.getItem(LEGACY_STORAGE_KEY);
    if (!legacy) return emptyData();
    try {
      const legacyData = JSON.parse(legacy) as AppData;
      const migrated = migrateLegacyBudgetData({ ...legacyData, categories: ensureDefaultCategories(legacyData.categories ?? []) });
      await this.saveData(migrated);
      return this.getData();
    } catch {
      return emptyData();
    }
  }
  async saveData(data: AppData): Promise<void> {
    this.storage?.setItem(STORAGE_KEY, JSON.stringify({ ...data, categories: ensureDefaultCategories(data.categories) }));
  }
  async loadDemo(): Promise<AppData> {
    const data = createDemoData();
    data.profile.onboardedAt = new Date().toISOString();
    await this.saveData(data);
    this.storage?.setItem(CONVERSATIONS_KEY, JSON.stringify(demoConversations));
    return data;
  }
  async clearAll(): Promise<void> {
    this.storage?.removeItem(STORAGE_KEY);
    this.storage?.removeItem(LEGACY_STORAGE_KEY);
    this.storage?.removeItem(CONVERSATIONS_KEY);
    this.storage?.removeItem(QUOTA_KEY);
    this.storage?.removeItem(SHARED_KEY);
  }
  async listTransactions(filters: import("@/domain/transaction-list").TransactionFilters, offset: number, limit: number) {
    const data = await this.getData();
    return pageTransactions(data.transactions, filters, data.categories, offset, limit);
  }
  async updateTransaction(id: string, input: ManualTransactionForm): Promise<void> {
    const data = await this.getData();
    const next = updateTransactionData(data, id, input, crypto.randomUUID(), new Date().toISOString());
    await this.saveData(next);
  }
  async deleteTransaction(id: string): Promise<DeletedTransactionSnapshot> {
    const data = await this.getData();
    const result = deleteTransactionData(data, id);
    await this.saveData(result.data);
    return result.snapshot;
  }
  async restoreTransaction(snapshot: DeletedTransactionSnapshot): Promise<void> {
    const data = await this.getData();
    await this.saveData(restoreTransactionData(data, snapshot));
  }
  async listConversations(): Promise<ConversationRecord[]> {
    try { return JSON.parse(this.storage?.getItem(CONVERSATIONS_KEY) ?? "[]") as ConversationRecord[]; } catch { return []; }
  }
  async getConversation(id: string): Promise<ConversationRecord | null> { return (await this.listConversations()).find((item) => item.id === id) ?? null; }
  async saveConversation(conversation: ConversationRecord): Promise<void> {
    const rows = await this.listConversations(); const index = rows.findIndex((item) => item.id === conversation.id);
    if (index < 0) rows.unshift(conversation); else rows[index] = conversation;
    this.storage?.setItem(CONVERSATIONS_KEY, JSON.stringify(rows));
  }
  async appendConversationMessage(id: string, message: ConversationRecord["messages"][number]): Promise<void> {
    const rows = await this.listConversations();
    const item = rows.find((row) => row.id === id); if (!item) throw new Error("Percakapan tidak ditemukan.");
    item.messages.push(message); item.updatedAt = new Date().toISOString(); await this.saveConversation(item);
  }
  async renameConversation(id: string, title: string): Promise<void> {
    const rows = await this.listConversations(); const item = rows.find((row) => row.id === id); if (!item) throw new Error("Percakapan tidak ditemukan.");
    item.title = title.trim().slice(0, 60) || item.title; item.updatedAt = new Date().toISOString(); await this.saveConversation(item);
  }
  async removeConversation(id: string): Promise<void> { this.storage?.setItem(CONVERSATIONS_KEY, JSON.stringify((await this.listConversations()).filter((item) => item.id !== id))); }
  async assistantQuota(today: string): Promise<number> {
    try { const saved = JSON.parse(this.storage?.getItem(QUOTA_KEY) ?? "{}") as { date?: string; count?: number }; return saved.date === today ? Number(saved.count ?? 0) : 0; } catch { return 0; }
  }
  async consumeAssistantQuota(today: string, limit: number): Promise<number | null> {
    const count = await this.assistantQuota(today); if (count >= limit) return null;
    this.storage?.setItem(QUOTA_KEY, JSON.stringify({ date: today, count: count + 1 })); return count + 1;
  }
  async importTransactions(inputs: ManualTransactionForm[], batchId: string): Promise<AppData> {
    const data = await this.getData();
    const transactions = inputs.flatMap((input) => createManualTransactions(input, data, { transactionId: crypto.randomUUID(), feeTransactionId: crypto.randomUUID(), createdAt: new Date().toISOString() }, "upload").map((item) => ({ ...item, importBatchId: batchId })));
    const next = appendManualTransactions(data, transactions);
    await this.saveData(next);
    return next;
  }
}
