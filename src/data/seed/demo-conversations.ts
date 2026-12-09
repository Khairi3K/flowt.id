import type { ConversationRecord } from "@/features/assistant/types";
export const demoConversations: ConversationRecord[] = [
  { id: "demo-chat-coffee", title: "Catat kopi pagi", createdAt: "2026-12-08T02:15:00.000Z", updatedAt: "2026-12-08T02:15:00.000Z", messages: [
    { id: "demo-user-coffee", role: "user", content: "beli kopi 25rb pakai gopay", parts: [{ type: "text", text: "beli kopi 25rb pakai gopay" }], status: "done", createdAt: "2026-12-08T02:15:00.000Z" },
    { id: "demo-assistant-coffee", role: "assistant", content: "Draf transaksi tersimpan di riwayat percakapan.", parts: [{ type: "text", text: "Draf transaksi tersimpan di riwayat percakapan." }], status: "done", createdAt: "2026-12-08T02:15:01.000Z" },
  ] },
  { id: "demo-chat-budget", title: "Budget makan bulan ini", createdAt: "2026-12-07T03:20:00.000Z", updatedAt: "2026-12-07T03:20:00.000Z", messages: [
    { id: "demo-user-budget", role: "user", content: "budget makan bulan ini", parts: [{ type: "text", text: "budget makan bulan ini" }], status: "done", createdAt: "2026-12-07T03:20:00.000Z" },
    { id: "demo-assistant-budget", role: "assistant", content: "Kamu bisa menyebut jumlah budget, misalnya “budget makan 1,5 juta”.", parts: [{ type: "text", text: "Kamu bisa menyebut jumlah budget, misalnya “budget makan 1,5 juta”." }], status: "done", createdAt: "2026-12-07T03:20:01.000Z" },
  ] },
];
