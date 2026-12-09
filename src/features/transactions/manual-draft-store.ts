import { create } from "zustand";
import type { ManualTransactionForm } from "@/domain/schemas";
interface ManualDraftState {
  draft: ManualTransactionForm | null;
  setDraft: (draft: ManualTransactionForm) => void;
  consumeDraft: () => ManualTransactionForm | null;
  clear: () => void;
}
export const useManualDraftStore = create<ManualDraftState>((set, get) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
  consumeDraft: () => { const draft = get().draft; set({ draft: null }); return draft; },
  clear: () => set({ draft: null }),
}));
