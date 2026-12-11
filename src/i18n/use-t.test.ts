import { afterEach, describe, expect, it, vi } from "vitest";
import { translate } from "./use-t";

afterEach(() => { vi.unstubAllGlobals(); });

describe("pseudo locale", () => {
  it("expands and marks English messages when xx is active", () => {
    vi.stubGlobal("document", { documentElement: { lang: "xx" } });
    const message = translate("id", "assistantGeneralHelp");
    expect(message.startsWith("\u27e6")).toBe(true);
    expect(message.endsWith("\u27e7")).toBe(true);
    expect(message).toContain("~");
    expect(message.length).toBeGreaterThanOrEqual(Math.ceil("assistantGeneralHelp".length * 1.35));
    vi.stubGlobal("document", { documentElement: { lang: "id" } });
    expect(message).not.toBe(translate("id", "assistantGeneralHelp"));
  });

  it("can be enabled by lang=xx for QA", () => {
    vi.stubGlobal("document", { documentElement: { lang: "id" } });
    vi.stubGlobal("window", { location: { search: "?lang=xx" } });
    expect(translate("id", "assistantGeneralHelp").startsWith("\u27e6")).toBe(true);
  });
});
