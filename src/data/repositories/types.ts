import type { AppData } from "@/domain/types";
import type { TransactionFilters, TransactionPage } from "@/domain/transaction-list";
import type { DeletedTransactionSnapshot } from "@/domain/transaction-mutations";
import type { ManualTransactionForm } from "@/domain/schemas";
import type { ConversationRecord } from "@/features/assistant/types";
import type { UserSettings } from "@/domain/user-settings";
import type { SharedLink } from "@/domain/shared-view";

export interface Repository {
  importLocalData(): Promise<{ imported: boolean; links?: SharedLink[] }>;
  savePlan(plan: "free" | "premium"): Promise<void>;
  getSharedLinks(): Promise<SharedLink[]>;
  saveSharedLinks(links: SharedLink[]): Promise<SharedLink[]>;
  getSharedView(token: string): Promise<AppData | null>;
  getSettings(): Promise<UserSettings>;
  saveSettings(settings: UserSettings): Promise<void>;
  getData(): Promise<AppData>;
  saveData(data: AppData): Promise<void>;
  loadDemo(): Promise<AppData>;
  clearAll(): Promise<void>;
  listTransactions(filters: TransactionFilters, offset: number, limit: number): Promise<TransactionPage>;
  updateTransaction(id: string, input: ManualTransactionForm): Promise<void>;
  deleteTransaction(id: string): Promise<DeletedTransactionSnapshot>;
  restoreTransaction(snapshot: DeletedTransactionSnapshot): Promise<void>;
  listConversations(): Promise<ConversationRecord[]>;
  getConversation(id: string): Promise<ConversationRecord | null>;
  saveConversation(conversation: ConversationRecord): Promise<void>;
  appendConversationMessage(id: string, message: ConversationRecord["messages"][number]): Promise<void>;
  renameConversation(id: string, title: string): Promise<void>;
  removeConversation(id: string): Promise<void>;
  assistantQuota(today: string): Promise<number>;
  consumeAssistantQuota(today: string, limit: number): Promise<number | null>;
  importTransactions(inputs: ManualTransactionForm[], batchId: string): Promise<AppData>;
}
