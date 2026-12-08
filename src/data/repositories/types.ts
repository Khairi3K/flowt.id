import type { AppData } from "@/domain/types";

export interface Repository {
  getData(): Promise<AppData>;
  saveData(data: AppData): Promise<void>;
  loadDemo(): Promise<AppData>;
  clearAll(): Promise<void>;
}
