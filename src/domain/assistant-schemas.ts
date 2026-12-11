import { z } from "zod";

const payloadSchema = z.record(z.string(), z.unknown());
export const assistantPartSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), text: z.string().max(20_000) }),
  z.object({ type: z.literal("draft"), kind: z.enum(["transaction", "budget", "bill", "goal_contribution"]), payload: payloadSchema, status: z.enum(["pending", "saved"]).optional() }),
  z.object({ type: z.literal("data"), kind: z.enum(["summary", "transactions", "simulation", "bills", "goals"]), payload: payloadSchema }),
]);
export const assistantMessageSchema = z.object({
  id: z.string().min(1).max(120), role: z.enum(["user", "assistant"]), content: z.string().max(20_000),
  parts: z.array(assistantPartSchema).max(100), status: z.enum(["streaming", "done", "error"]), createdAt: z.iso.datetime(),
});
export const conversationSchema = z.object({
  id: z.string().min(1).max(120), title: z.string().min(1).max(60), messages: z.array(assistantMessageSchema).max(500),
  createdAt: z.iso.datetime(), updatedAt: z.iso.datetime(), modelId: z.enum(["flowt-4-5", "flowt-5-0", "flowt-5-1"]).optional(),
});
