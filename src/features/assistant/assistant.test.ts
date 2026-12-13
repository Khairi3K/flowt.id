import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { executeAssistantTool } from "./tool-executor";
import { assistantTools, toGeminiFunctionDeclarations } from "./tools";
import { MockAssistantClient } from "./mock-client";
import type { AssistantMessage } from "./types";
const context = { data: createDemoData(), today: "2026-12-08" };
async function run(prompt: string, noDelay = true) {
  const client = new MockAssistantClient(noDelay), controller = new AbortController();
  const user: AssistantMessage = { id: "u", role: "user", content: prompt, parts: [{ type: "text", text: prompt }], status: "done", createdAt: "2026-12-08T00:00:00Z" };
  const events = [];
  for await (const event of client.send({ conversationId: "test", messages: [user], context, signal: controller.signal })) events.push(event);
  return events;
}
describe("assistant tools and mock", () => {
  it("converts zod declarations to Gemini function declaration shape", () => {
    const declaration = toGeminiFunctionDeclarations().find((item) => item.name === "create_transaction_draft")!;
    expect(declaration.parameters.type).toBe("OBJECT");
    expect(declaration.parameters.properties?.amountMinor?.type).toBe("INTEGER");
    expect(assistantTools.length).toBeGreaterThanOrEqual(7);
  });
  it("returns drafts without writing to the provided financial data", () => {
    const before = structuredClone(context.data);
    const draft = executeAssistantTool("create_transaction_draft", { text: "beli kopi 25rb pakai gopay" }, context);
    expect(draft).toMatchObject({ type: "draft", kind: "transaction", payload: { amountMinor: 25_000, accountId: "acc-gopay", categoryId: "exp-coffee" } });
    expect(context.data).toEqual(before);
    const budget = executeAssistantTool("create_budget_draft", { month: "2026-12", amountMinor: 1_500_000, categoryId: "exp-dining" }, context);
    expect(budget).toMatchObject({ type: "draft", kind: "budget" });
    expect(context.data).toEqual(before);
  });
  it.each(["beli kopi 25rb pakai gopay", "gajian 8 juta ke BCA kemarin", "pengeluaran minggu ini", "transaksi makan bulan lalu", "budget makan 1,5 juta", "nabung 500rb per bulan, kapan dapat 10 juta?", "lihat tagihan", "lihat target tabungan", "buat tagihan PLN 300rb tanggal 20"])("recognizes %s", async (prompt) => {
    const events = await run(prompt);
    expect(events.at(-1)?.type).toBe("done");
    expect(events.some((event) => event.type === "card")).toBe(true);
  });
  it("asks for missing details, refuses off-topic requests and can force an error", async () => {
    expect((await run("beli kopi"))[0]).toMatchObject({ type: "text-delta" });
    expect((await run("ceritakan cuaca"))[0]).toMatchObject({ type: "text-delta" });
    expect((await run("__error__"))[0]).toMatchObject({ type: "error" });
  });
  it.each(["halo", "namamu siapa?"]) ("answers identity correctly after %s", async (prompt) => {
    const events = await run(prompt);
    const response = events.filter((event) => event.type === "text-delta").map((event) => event.type === "text-delta" ? event.text : "").join("");
    if (prompt === "namamu siapa?") expect(response).toContain("Aku Flowt AI");
    else expect(response).toContain("Halo!");
  });
  it("answers greetings naturally and mock model variants never prepend template labels", async () => {
    const hello = await run("halo");
    expect(hello.map((event) => event.type === "text-delta" ? event.text : "").join("")).toMatch(/^Halo!/);
    for (const modelId of ["flowt-5-0", "flowt-5-1"] as const) {
      const client = new MockAssistantClient(true), controller = new AbortController();
      const user: AssistantMessage = { id: "u", role: "user", content: "ceritakan cuaca", parts: [{ type: "text", text: "ceritakan cuaca" }], status: "done", createdAt: "2026-12-08T00:00:00Z" };
      const events = [];
      for await (const event of client.send({ conversationId: "test", messages: [user], context, signal: controller.signal, modelId })) events.push(event);
      expect(events.map((event) => event.type === "text-delta" ? event.text : "").join("")).not.toMatch(/^(Analisis|Ringkasan|Analysis|Summary):/);
    }
  });
});
