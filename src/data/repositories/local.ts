import type { AppData } from "@/domain/types";
import { createDemoData } from "@/data/seed/demo";
import type { Repository } from "./types";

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
}
