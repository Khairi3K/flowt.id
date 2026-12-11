import { create } from "zustand";
import type { TransactionDraft } from "./parser";
interface ImportDraftState { fileName: string; isDemo: boolean; drafts: TransactionDraft[]; warnings: string[]; requiresAccountSelection: boolean; previewUrl?: string; set: (value: Omit<ImportDraftState, "set" | "clear" | "requiresAccountSelection"> & { requiresAccountSelection?: boolean }) => void; clear: () => void }
export const useImportDraftStore = create<ImportDraftState>((set) => ({ fileName: "", isDemo: false, drafts: [], warnings: [], requiresAccountSelection: false, set: (value) => set((state) => { if (state.previewUrl) URL.revokeObjectURL(state.previewUrl); return { ...value, requiresAccountSelection: value.requiresAccountSelection ?? false }; }), clear: () => set((state) => { if (state.previewUrl) URL.revokeObjectURL(state.previewUrl); return { fileName: "", isDemo: false, drafts: [], warnings: [], requiresAccountSelection: false }; }) }));
export function markImportDuplicates(drafts: TransactionDraft[], accountId: string, existing: readonly { date: string; amountMinor: number; accountId: string; type?: "income" | "expense"; merchant?: string }[]) {
  const seen = new Set<string>();
  return drafts.map((draft) => {
    const description = draft.merchant.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const key = `${draft.date}|${draft.type}|${draft.amountMinor}|${description}`;
    const duplicate = seen.has(key) || existing.some((row) => row.date === draft.date && row.amountMinor === draft.amountMinor && row.accountId === accountId && (!row.type || row.type === draft.type) && (!row.merchant || row.merchant.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim() === description));
    seen.add(key);
    return { ...draft, duplicate, selected: !duplicate };
  });
}
