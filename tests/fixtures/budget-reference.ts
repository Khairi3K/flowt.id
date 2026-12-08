import { createDemoData } from "@/data/seed/demo";
import type { AppData } from "@/domain/types";

export function createBudgetReferenceFixture(): AppData {
  const data = createDemoData("2026-12-08");
  data.transactions = [];
  data.budgets = [{ id: "budget-2026-12-total", month: "2026-12", categoryId: null, limitMinor: 1_000_000, currency: "IDR" }];
  return data;
}
