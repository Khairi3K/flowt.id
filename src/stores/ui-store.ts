import { create } from "zustand";

interface UiState {
  navigationOpen: boolean;
  setNavigationOpen(open: boolean): void;
  balancesHidden: boolean;
  toggleBalancesHidden(): void;
}
export const useUiStore = create<UiState>((set) => ({
  navigationOpen: false,
  setNavigationOpen: (navigationOpen) => set({ navigationOpen }),
  balancesHidden: false,
  toggleBalancesHidden: () =>
    set((state) => ({ balancesHidden: !state.balancesHidden })),
}));
