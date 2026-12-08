import type { AppData } from "@/domain/types";
import type { TransactionFilters, TransactionPage } from "@/domain/transaction-list";
import type { DeletedTransactionSnapshot } from "@/domain/transaction-mutations";
import type { ManualTransactionForm } from "@/domain/schemas";

export interface Repository {
  getData(): Promise<AppData>;
  saveData(data: AppData): Promise<void>;
  loadDemo(): Promise<AppData>;
  clearAll(): Promise<void>;
  listTransactions(filters: TransactionFilters, offset: number, limit: number): Promise<TransactionPage>;
  updateTransaction(id: string, input: ManualTransactionForm): Promise<void>;
  deleteTransaction(id: string): Promise<DeletedTransactionSnapshot>;
  restoreTransaction(snapshot: DeletedTransactionSnapshot): Promise<void>;
}
