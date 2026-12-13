import { afterEach, describe, expect, it, vi } from "vitest";
import { localizedText } from "./inline";

afterEach(() => vi.unstubAllGlobals());

describe("localizedText", () => {
  it("keeps Indonesian text in the default locale", () => {
    vi.stubGlobal("document", { documentElement: { lang: "id" } });
    expect(localizedText("  Pengeluaran  ")).toBe("  Pengeluaran  ");
  });

  it("translates dictionary and inline messages in English", () => {
    vi.stubGlobal("document", { documentElement: { lang: "en" } });
    expect(localizedText("Pengeluaran")).toBe("Expense");
    expect(localizedText("Pengeluaran belum bisa dimuat")).toBe("Expenses could not be loaded");
  });
});
