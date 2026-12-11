import { create } from "zustand";
import type { ManualTransactionForm } from "@/domain/schemas";
interface ManualDraftState {
  draft: ManualTransactionForm | null;
  serverDraftId: string | null;
  setDraft: (draft: ManualTransactionForm, serverDraftId?: string) => void;
  consumeDraft: () => ManualTransactionForm | null;
  clear: () => void;
}
export const useManualDraftStore = create<ManualDraftState>((set, get) => ({
  draft: null,
  serverDraftId: null,
  setDraft: (draft, serverDraftId) => set({ draft, serverDraftId: serverDraftId ?? null }),
  consumeDraft: () => { const draft = get().draft; set({ draft: null }); return draft; },
  clear: () => set({ draft: null, serverDraftId: null }),
}));
