import { COPILOT_STORAGE_KEY, initialCopilotState, type CopilotState } from "./fixtures";
import { useCallback, useSyncExternalStore, type SetStateAction } from "react";

let snapshot: CopilotState = initialCopilotState();
let snapshotRaw: string | null | undefined;

function snapshotFromStorage(): CopilotState {
  const raw = window.localStorage.getItem(COPILOT_STORAGE_KEY);
  if (raw === snapshotRaw) return snapshot;
  snapshotRaw = raw;
  try {
    const parsed: unknown = JSON.parse(raw ?? "null");
    if (!parsed || typeof parsed !== "object") snapshot = initialCopilotState();
    else {
      const value = parsed as Partial<CopilotState>;
      snapshot = {
        connections: Array.isArray(value.connections) ? value.connections : [],
        links: Array.isArray(value.links) ? value.links : [],
        applied: Array.isArray(value.applied) ? value.applied : [],
        undone: value.undone === true,
        hiddenOnboarding: value.hiddenOnboarding === true,
        defaultPermission: value.defaultPermission === "approval" ? "approval" : "read",
      };
    }
  } catch { snapshot = initialCopilotState(); }
  return snapshot;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("flowt:copilot-state-change", callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener("flowt:copilot-state-change", callback); };
}

export function useCopilotState() {
  const state = useSyncExternalStore(subscribe, snapshotFromStorage, initialCopilotState);
  const setState = useCallback((update: SetStateAction<CopilotState>) => {
    const next = typeof update === "function" ? update(snapshotFromStorage()) : update;
    writeCopilotState(next);
  }, []);
  const reset = useCallback(() => {
    window.localStorage.removeItem(COPILOT_STORAGE_KEY);
    snapshotRaw = undefined;
    snapshot = initialCopilotState();
    window.dispatchEvent(new Event("flowt:copilot-state-change"));
  }, []);
  return [state, setState, reset] as const;
}

export function writeCopilotState(state: CopilotState): void {
  if (typeof window !== "undefined") {
    const raw = JSON.stringify(state);
    window.localStorage.setItem(COPILOT_STORAGE_KEY, raw);
    snapshotRaw = raw;
    snapshot = state;
    window.dispatchEvent(new Event("flowt:copilot-state-change"));
  }
}
