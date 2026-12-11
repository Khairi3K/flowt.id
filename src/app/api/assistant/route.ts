import { eq, sql } from "drizzle-orm";
import { jakartaDate } from "@/lib/dates";
import { requireUser } from "@/server/authz";
import { HttpError, apiError, rateLimit, readJson } from "@/server/http";
import { serverEnv } from "@/server/env";
import { db } from "@/server/db/client";
import { assistantQuota, userProfiles } from "@/server/db/schema";
import { readAppData } from "@/server/db/app-data";
import { planLimit } from "@/domain/plan";
import { MockAssistantClient } from "@/features/assistant/mock-client";
import type { AssistantEvent } from "@/features/assistant/types";
import { assistantContext } from "@/server/ai/prompts";
import { assistantRequestSchema, trimHistory } from "@/server/ai/schemas";
import { financialToolDeclarations, runFinancialTool } from "@/server/ai/tools";
import { geminiClient } from "@/server/ai/client";

export const runtime = "nodejs";
const encoder = new TextEncoder();
function formatSse(event: AssistantEvent) { return encoder.encode(`data: ${JSON.stringify(event)}\n\n`); }

async function enforceQuota(userId: string) {
  const date = jakartaDate();
  const [profile] = await db.select({ plan: userProfiles.plan }).from(userProfiles).where(eq(userProfiles.userId, userId));
  const limit = planLimit((profile?.plan ?? "free") as "free" | "premium", "assistantMessages");
  if (limit === null) return;
  const query = db.insert(assistantQuota).values({ userId, date, count: 1 });
  const insert = query.onConflictDoUpdate({ target: [assistantQuota.userId, assistantQuota.date], set: { count: sql`${assistantQuota.count} + 1` }, setWhere: sql`${assistantQuota.count} < ${limit}` });
  const [row] = await insert.returning({ count: assistantQuota.count });
  if (!row) throw new HttpError(429, "AI_DAILY_LIMIT");
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (!rateLimit(`ai-chat:${user.id}`, 12, 60_000)) throw new HttpError(429, "RATE_LIMITED");
    const input = assistantRequestSchema.parse(await readJson(request, 65_536));
    const messages = trimHistory(input.messages);
    const lastUser = messages.at(-1)?.content ?? "";
    const { data } = await readAppData(user.id, user.name);
    await enforceQuota(user.id);
    const context = { data, today: jakartaDate() };
    const abortController = new AbortController();
    let timedOut = false;
    request.signal.addEventListener("abort", () => abortController.abort(), { once: true });
    const timeout = setTimeout(() => { timedOut = true; abortController.abort(); }, 45_000);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const emit = (event: AssistantEvent) => controller.enqueue(formatSse(event));
        void (async () => {
          if (serverEnv.ASSISTANT_PROVIDER === "mock") {
            const mock = new MockAssistantClient(true);
            for await (const event of mock.send({ conversationId: input.conversationId, messages: messages.map((row, index) => ({ id: `message-${index}`, role: row.role, content: row.content, parts: [], status: "done", createdAt: new Date().toISOString() })), context, signal: abortController.signal, modelId: input.modelId })) {
              if (event.type === "card" && event.part.type === "draft" && (event.part.kind === "transaction" || event.part.kind === "budget")) {
                const toolName = event.part.kind === "transaction" ? "propose_transaction" : "propose_budget";
                const result = await runFinancialTool(toolName, event.part.payload, data, user.id, lastUser) as { draftId: string; kind: "transaction" | "budget"; payload: Record<string, unknown> };
                emit({ type: "card", part: { ...event.part, payload: { ...result.payload, serverDraftId: result.draftId } } });
              } else emit(event);
            }
            emit({ type: "done" }); return;
          }
          const ai = geminiClient();
          const history: Array<Record<string, unknown>> = messages.map((message) => ({ type: message.role === "user" ? "user_input" : "model_output", ...(message.role === "user" ? { content: message.content } : { content: [{ type: "text", text: message.content }] }) }));
          const contextText = assistantContext(context.today, data.accounts.map(({ id, name, type, currency }) => ({ id, name, type, currency })), data.categories.map(({ id, name }) => ({ id, name })), input.locale);
          let rounds = 0;
          let hasOutput = false;
          while (rounds++ < 5 && !abortController.signal.aborted) {
            const calls: Array<{ id: string; name: string; arguments: Record<string, unknown> }> = [];
            const response = await ai.interactions.create({ model: serverEnv.GEMINI_MODEL!, input: history as never, system_instruction: contextText, tools: financialToolDeclarations as never, store: false, stream: true, generation_config: { max_output_tokens: 1200 } }, { fetch_options: { signal: abortController.signal }, timeout_ms: 45_000, retries: { strategy: "attempt-count-backoff", maxRetries: 1 }, retry_codes: ["429", "500", "502", "503", "504"] });
            for await (const event of response) {
              if (event.event_type === "step.start" && event.step.type === "function_call") calls.push({ id: event.step.id, name: event.step.name, arguments: event.step.arguments });
              if (event.event_type === "step.delta" && event.delta.type === "text") { hasOutput = true; emit({ type: "text-delta", text: event.delta.text }); }
            }
            if (!calls.length) break;
            for (const call of calls) {
              emit({ type: "tool", name: call.name });
              history.push({ type: "function_call", id: call.id, name: call.name, arguments: call.arguments });
              try {
                const result = await runFinancialTool(call.name, call.arguments, data, user.id, lastUser);
                history.push({ type: "function_result", call_id: call.id, name: call.name, result: JSON.stringify(result) });
                if (call.name.startsWith("propose_")) {
                  const draft = result as { draftId: string; kind: "transaction" | "transfer" | "budget" | "goal_contribution"; payload: Record<string, unknown> };
                  emit({ type: "card", part: { type: "draft", kind: draft.kind === "transfer" ? "transaction" : draft.kind, payload: { ...draft.payload, serverDraftId: draft.draftId } } });
                  hasOutput = true;
                }
              } catch { history.push({ type: "function_result", call_id: call.id, name: call.name, is_error: true, result: "Argumen tidak valid atau data tidak tersedia. Tanyakan klarifikasi kepada pengguna." }); }
            }
          }
          if (rounds > 5) emit({ type: "text-delta", text: "\nAku berhenti setelah beberapa langkah. Coba tanyakan bagian yang ingin kamu cek dulu." });
          if (!hasOutput && !abortController.signal.aborted) emit({ type: "error", message: "Flowt AI belum menemukan jawaban. Coba tanyakan dengan cara lain atau catat secara manual." });
          if (!abortController.signal.aborted) emit({ type: "done" });
        })().catch((error: unknown) => {
          if (!abortController.signal.aborted || timedOut) { console.error(JSON.stringify({ requestId: crypto.randomUUID(), status: timedOut ? "ai_timeout" : "ai_error", provider: serverEnv.ASSISTANT_PROVIDER, errorClass: error instanceof Error ? error.name : "unknown" })); emit({ type: "error", message: timedOut ? "Flowt AI butuh waktu terlalu lama. Coba lagi atau catat secara manual." : "Flowt AI sedang kesulitan. Coba lagi atau catat transaksi secara manual." }); }
        }).finally(() => { clearTimeout(timeout); try { controller.close(); } catch {} });
      },
      cancel() { abortController.abort(); clearTimeout(timeout); },
    });
    return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" } });
  } catch (error) { return apiError(error); }
}
