import type { AppData } from "@/domain/types";
export type AssistantPart =
  | { type: "text"; text: string }
  | { type: "draft"; kind: "transaction" | "budget" | "bill" | "goal_contribution"; payload: Record<string, unknown>; status?: "pending" | "saved" }
  | { type: "data"; kind: "summary" | "transactions" | "simulation" | "bills" | "goals"; payload: Record<string, unknown> };
export interface AssistantMessage { id: string; role: "user" | "assistant"; content: string; parts: AssistantPart[]; status: "streaming" | "done" | "error"; createdAt: string }
export interface ConversationRecord { id: string; title: string; messages: AssistantMessage[]; createdAt: string; updatedAt: string; modelId?: "flowt-4-5" | "flowt-5-0" | "flowt-5-1" }
export type AssistantEvent = { type: "text-delta"; text: string } | { type: "tool"; name: string } | { type: "card"; part: AssistantPart } | { type: "done" } | { type: "error"; message: string };
export interface AssistantContext { data: AppData; today: string }
export interface AssistantClient { send(input: { conversationId: string; messages: AssistantMessage[]; context: AssistantContext; signal: AbortSignal; modelId?: string; locale?: "id" | "en" }): AsyncIterable<AssistantEvent> }
