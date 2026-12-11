import { describe, expect, it } from "vitest";
import { assistantContext } from "./prompts";
import { assistantRequestSchema } from "./schemas";
import { vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("assistant locale", () => {
  it("instructs Gemini to answer in the selected app language", () => {
    const context = assistantContext("2026-12-11", [], [], "en");
    expect(context).toContain("Reply in concise, polite English.");
    expect(context).not.toContain("Jawab dalam Bahasa Indonesia");
    expect(assistantContext("2026-12-11", [], [])).toContain("Jawab dalam Bahasa Indonesia");
  });

  it("accepts English requests while preserving Indonesian as the default", () => {
    const request = { conversationId: "chat", messages: [{ role: "user", content: "coffee 25k" }] };
    expect(assistantRequestSchema.parse(request).locale).toBe("id");
    expect(assistantRequestSchema.parse({ ...request, locale: "en" }).locale).toBe("en");
  });
});
