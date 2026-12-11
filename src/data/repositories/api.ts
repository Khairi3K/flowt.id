"use client";

import type { AppData } from "@/domain/types";
import { pageTransactions } from "@/domain/transaction-list";
import { deleteTransactionData, restoreTransactionData, updateTransactionData, type DeletedTransactionSnapshot } from "@/domain/transaction-mutations";
import { appendManualTransactions, createManualTransactions } from "@/domain/manual-transactions";
import { userSettingsSchema, type UserSettings } from "@/domain/user-settings";
import type { SharedLink } from "@/domain/shared-view";
import type { ConversationRecord } from "@/features/assistant/types";
import type { Repository } from "./types";
import type { TransactionFilters } from "@/domain/transaction-list";
import type { ManualTransactionForm } from "@/domain/schemas";
import { LocalRepository } from "./local";

export class ApiRepositoryError extends Error {
  constructor(public readonly code: string) {
    const messages: Record<string, string> = {
      OFFLINE: "Koneksi terputus. Perubahan belum disimpan; data yang sedang diisi tetap ada. Coba lagi saat online.",
      CONFLICT: "Data berubah di perangkat lain. Muat ulang data sebelum menyimpan lagi.",
      PLAN_LIMIT: "Batas fitur paket ini sudah tercapai.",
      ALREADY_IMPORTED: "Data lokal sudah pernah diimpor ke akun ini.",
      NO_LOCAL_DATA: "Tidak ada data lokal yang bisa diimpor.",
    };
    super(messages[code] ?? "Permintaan belum berhasil. Coba lagi.");
    this.name = "ApiRepositoryError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, { ...init, credentials: "include", headers: { ...(init?.body ? { "Content-Type": "application/json" } : {}), ...init?.headers } });
  } catch { throw new ApiRepositoryError("OFFLINE"); }
  const value = await response.json().catch(() => null) as T | { error?: { code?: string } } | null;
  if (!response.ok) {
    const code = (value as { error?: { code?: string } } | null)?.error?.code ?? "REQUEST_FAILED";
    throw new ApiRepositoryError(code);
  }
  return value as T;
}

type DataResponse = { data: AppData; revision: number };

export class ApiRepository implements Repository {
  private revision: number | null = null;

  async savePlan(plan: "free" | "premium") {
    const result = await request<{ revision: number }>("/api/plan", { method: "PUT", body: JSON.stringify({ plan }) });
    this.revision = result.revision;
  }

  private async readData() {
    const result = await request<DataResponse>("/api/data", { cache: "no-store" });
    this.revision = result.revision;
    return result.data;
  }

  async importLocalData() {
    if (this.revision === null) await this.readData();
    const snapshot = await new LocalRepository().exportForAccountImport();
    if (!snapshot) throw new ApiRepositoryError("NO_LOCAL_DATA");
    const result = await request<DataResponse & { links: SharedLink[] }>("/api/import-local", { method: "POST", body: JSON.stringify({ payload: snapshot, revision: this.revision }) });
    this.revision = result.revision;
    return { imported: true, links: result.links };
  }

  async getData() { return this.readData(); }

  async saveData(data: AppData) {
    if (this.revision === null) await this.readData();
    const result = await request<DataResponse>("/api/data", { method: "PUT", body: JSON.stringify({ data, revision: this.revision }) });
    this.revision = result.revision;
  }

  async loadDemo() {
    if (this.revision === null) await this.readData();
    const result = await request<DataResponse>("/api/demo", { method: "POST", body: JSON.stringify({ revision: this.revision }) });
    this.revision = result.revision;
    return result.data;
  }

  async clearAll() {
    if (this.revision === null) await this.readData();
    const result = await request<DataResponse>("/api/data", { method: "DELETE", body: JSON.stringify({ revision: this.revision }) });
    this.revision = result.revision;
  }

  async listTransactions(filters: TransactionFilters, offset: number, limit: number) {
    const data = await this.getData();
    return pageTransactions(data.transactions, filters, data.categories, offset, limit);
  }

  async updateTransaction(id: string, input: ManualTransactionForm) {
    const data = await this.getData();
    await this.saveData(updateTransactionData(data, id, input, crypto.randomUUID(), new Date().toISOString()));
  }

  async deleteTransaction(id: string): Promise<DeletedTransactionSnapshot> {
    const data = await this.getData();
    const result = deleteTransactionData(data, id);
    await this.saveData(result.data);
    return result.snapshot;
  }

  async restoreTransaction(snapshot: DeletedTransactionSnapshot) {
    const data = await this.getData();
    await this.saveData(restoreTransactionData(data, snapshot));
  }

  async importTransactions(inputs: ManualTransactionForm[], batchId: string) {
    const data = await this.getData();
    const transactions = inputs.flatMap((input) => createManualTransactions(input, data, {
      transactionId: crypto.randomUUID(), feeTransactionId: crypto.randomUUID(), createdAt: new Date().toISOString(),
    }, "upload").map((item) => ({ ...item, importBatchId: batchId })));
    const next = appendManualTransactions(data, transactions);
    await this.saveData(next);
    return next;
  }

  async getSettings() { return userSettingsSchema.parse(await request<unknown>("/api/settings", { cache: "no-store" })); }
  async saveSettings(settings: UserSettings) { await request("/api/settings", { method: "PUT", body: JSON.stringify(userSettingsSchema.parse(settings)) }); }
  async getSharedLinks() { return request<SharedLink[]>("/api/shared/links", { cache: "no-store" }); }
  async saveSharedLinks(links: SharedLink[]) { return request<SharedLink[]>("/api/shared/links", { method: "PUT", body: JSON.stringify(links) }); }
  async getSharedView(token: string) {
    try { return await request<AppData>(`/api/shared/${encodeURIComponent(token)}`, { cache: "no-store" }); }
    catch (error) { if (error instanceof ApiRepositoryError && error.code === "NOT_FOUND") return null; throw error; }
  }

  async listConversations() { return request<ConversationRecord[]>("/api/conversations", { cache: "no-store" }); }
  async getConversation(id: string) {
    try { return await request<ConversationRecord>(`/api/conversations/${encodeURIComponent(id)}`, { cache: "no-store" }); }
    catch (error) { if (error instanceof ApiRepositoryError && error.code === "NOT_FOUND") return null; throw error; }
  }
  async saveConversation(conversation: ConversationRecord) { await request("/api/conversations", { method: "POST", body: JSON.stringify(conversation) }); }
  async appendConversationMessage(id: string, message: ConversationRecord["messages"][number]) { await request(`/api/conversations/${encodeURIComponent(id)}/messages`, { method: "POST", body: JSON.stringify(message) }); }
  async renameConversation(id: string, title: string) { await request(`/api/conversations/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ title }) }); }
  async removeConversation(id: string) { await request(`/api/conversations/${encodeURIComponent(id)}`, { method: "DELETE" }); }
  async assistantQuota(today: string) { return request<number>(`/api/assistant/quota?date=${encodeURIComponent(today)}`, { cache: "no-store" }); }
  async consumeAssistantQuota(today: string) { return request<number | null>("/api/assistant/quota", { method: "POST", body: JSON.stringify({ date: today }) }); }
}
