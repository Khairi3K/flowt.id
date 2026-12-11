import "server-only";
import { z } from "zod";

export const assistantRequestSchema = z.object({
  conversationId: z.string().min(1).max(120),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4_000) })).min(1).max(40),
  modelId: z.string().max(40).optional(),
  locale: z.enum(["id", "en"]).default("id"),
}).refine((value) => value.messages.at(-1)?.role === "user", "Pesan terakhir harus dari pengguna.");

export function trimHistory(messages: Array<{ role: "user" | "assistant"; content: string }>) {
  return messages.slice(-20).map((message) => ({ role: message.role, content: message.content.slice(-4_000) }));
}

export const transactionDraftSchema = z.object({
  type: z.enum(["expense", "income"]), amountMinor: z.number().int().positive().refine(Number.isSafeInteger),
  accountId: z.string().min(1), categoryId: z.string().nullable(), date: z.iso.date(), merchant: z.string().max(100).default(""), note: z.string().max(500).default(""),
});
