import type { AssistantClient, AssistantEvent } from "./types";

export class ApiAssistantClient implements AssistantClient {
  async *send({ conversationId, messages, signal, modelId, locale = "id" }: Parameters<AssistantClient["send"]>[0]): AsyncIterable<AssistantEvent> {
    const response = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ conversationId, messages: messages.map(({ role, content }) => ({ role, content })), modelId, locale }), signal, cache: "no-store" });
    if (!response.ok || !response.body) {
      const body = await response.json().catch(() => null) as { error?: { code?: string } } | null;
      yield { type: "error", message: body?.error?.code === "AI_DAILY_LIMIT" ? "Kuota Flowt AI hari ini habis. Kamu bisa lanjut mencatat transaksi secara manual atau lihat pilihan Premium." : "Flowt AI sedang kesulitan. Coba lagi atau catat transaksi secara manual." };
      return;
    }
    const reader = response.body.getReader(), decoder = new TextDecoder(); let buffer = "";
    while (true) {
      const { done, value } = await reader.read(); if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n"); buffer = events.pop() ?? "";
      for (const raw of events) { const line = raw.split("\n").find((item) => item.startsWith("data: ")); if (!line) continue; const event = JSON.parse(line.slice(6)) as AssistantEvent; yield event; }
    }
  }
}
