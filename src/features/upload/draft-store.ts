import { create } from "zustand";
import type { TransactionDraft } from "./parser";
interface ImportDraftState { fileName: string; isDemo: boolean; drafts: TransactionDraft[]; set: (value: Omit<ImportDraftState, "set" | "clear">) => void; clear: () => void }
export const useImportDraftStore = create<ImportDraftState>((set) => ({ fileName: "", isDemo: false, drafts: [], set: (value) => set(value), clear: () => set({ fileName: "", isDemo: false, drafts: [] }) }));
export function markImportDuplicates(drafts: TransactionDraft[], accountId: string, existing: readonly { date: string; amountMinor: number; accountId: string }[]) {
  return drafts.map((draft) => {
    const duplicate = existing.some((row) => row.date === draft.date && row.amountMinor === draft.amountMinor && row.accountId === accountId);
    return { ...draft, duplicate, selected: !duplicate };
  });
}
