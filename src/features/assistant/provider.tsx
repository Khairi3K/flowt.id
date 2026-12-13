"use client";
import { localizedText } from "@/i18n/inline";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { AssistantClient } from "./types";
import { ApiAssistantClient } from "./api-client";
import { MockAssistantClient } from "./mock-client";
const AssistantContext = createContext<AssistantClient | null>(null);
export function AssistantProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => process.env.NEXT_PUBLIC_REPOSITORY_MODE === "api" ? new ApiAssistantClient() : new MockAssistantClient(typeof window !== "undefined" && new URLSearchParams(window.location.search).has("testNoDelay")), []);
  return <AssistantContext value={client}>{children}</AssistantContext>;
}
export function useAssistantClient() { const client = useContext(AssistantContext); if (!client) throw new Error(localizedText("AssistantProvider belum dipasang.")); return client; }
