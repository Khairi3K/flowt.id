import type { AppData } from "@/domain/types";
import { createDemoData } from "@/data/seed/demo";
import type { Repository } from "./types";
import { pageTransactions } from "@/domain/transaction-list";
import { deleteTransactionData, restoreTransactionData, updateTransactionData, type DeletedTransactionSnapshot } from "@/domain/transaction-mutations";
import type { ManualTransactionForm } from "@/domain/schemas";

const STORAGE_KEY = "flowt:data:v1";
const emptyData = (): AppData => ({
  profile: { id: "user-local", name: "", onboardedAt: null },
  accounts: [],
  categories: createDemoData().categories,
  transactions: [],
  budgets: [],
  bills: [],
  goals: [],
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
    if (!raw) return emptyData();
    try {
      return JSON.parse(raw) as AppData;
    } catch {
      this.storage?.removeItem(STORAGE_KEY);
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
