import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface UiState {
  navigationOpen: boolean;
  setNavigationOpen(open: boolean): void;
  balancesHidden: boolean;
  toggleBalancesHidden(): void;
  assistantModelId: string;
  setAssistantModelId(modelId: string): void;
}
export const useUiStore = create<UiState>()(persist((set) => ({
  navigationOpen: false,
  setNavigationOpen: (navigationOpen) => set({ navigationOpen }),
  balancesHidden: false,
  assistantModelId: "flowt-4-5",
  setAssistantModelId: (assistantModelId) => set({ assistantModelId }),
  toggleBalancesHidden: () =>
    set((state) => ({ balancesHidden: !state.balancesHidden })),
}), { name: "flowt-ui-preferences", storage: createJSONStorage(() => localStorage), partialize: (state) => ({ assistantModelId: state.assistantModelId, balancesHidden: state.balancesHidden }) as UiState }));
