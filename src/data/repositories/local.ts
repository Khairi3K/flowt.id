import type { AppData } from "@/domain/types";
import { createDemoData } from "@/data/seed/demo";
import type { Repository } from "./types";
import { pageTransactions } from "@/domain/transaction-list";
import { deleteTransactionData, restoreTransactionData, updateTransactionData, type DeletedTransactionSnapshot } from "@/domain/transaction-mutations";
import type { ManualTransactionForm } from "@/domain/schemas";
import { migrateLegacyBudgetData } from "./migrations";

const STORAGE_KEY = "flowt:data:v2";
const LEGACY_STORAGE_KEY = "flowt:data:v1";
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
          return { ...bill, recurrence: bill.recurrence ?? "once", categoryId: bill.categoryId ?? "bills", reminderDaysBefore: Number(bill.reminderDaysBefore ?? 3), anchorDay: Number(bill.anchorDay ?? String(bill.dueDate).slice(8, 10)) };
        }) as unknown as AppData["bills"];
        const transactions = parsed.transactions.map((transaction) => {
          const bill = parsed.bills?.find((item) => item.id === transaction.billId);
          return bill?.paid && transaction.billId && !transaction.billDueDate ? { ...transaction, billDueDate: String(bill.dueDate) } : transaction;
        });
        const rates = parsed.rates.map((rate) => ({ ...rate, asOfDate: rate.asOfDate ?? "2026-12-09" }));
        const result = { ...migrated, transactions, rates, bills, goals, goalContributions };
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
      const migrated = migrateLegacyBudgetData(legacyData);
      await this.saveData(migrated);
      return this.getData();
    } catch {
      return emptyData();
    }
  }
  async saveData(data: AppData): Promise<void> {
    this.storage?.setItem(STORAGE_KEY, JSON.stringify(data));
  }
  async loadDemo(): Promise<AppData> {
    const data = createDemoData();
    data.profile.onboardedAt = new Date().toISOString();
    await this.saveData(data);
    return data;
  }
  async clearAll(): Promise<void> {
    this.storage?.removeItem(STORAGE_KEY);
    this.storage?.removeItem(LEGACY_STORAGE_KEY);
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
}
