import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { namespaceAppData } from "./namespace-app-data";
import { guessCategory, matchAccount, parseAmountPhrase, parseDatePhrase, parseQuickEntry } from "./quick-parse";
const data = createDemoData();
describe("quick parse", () => {
  it.each([["25rb", 25_000], ["25 ribu", 25_000], ["25k", 25_000], ["1,5jt", 1_500_000], ["1.5 juta", 1_500_000], ["Rp25.000", 25_000], ["Rp 25.000", 25_000], ["25000", 25_000], ["2 jt 500 rb", 2_500_000], ["setengah juta", 500_000]])("%s parses to an integer", (text, amount) => expect(parseAmountPhrase(text)).toBe(amount));
  it("returns null for no amount and matches Indonesian dates", () => {
    expect(parseAmountPhrase("beli kopi pakai GoPay")).toBeNull();
    expect(parseDatePhrase("kemarin", "2026-12-08")).toBe("2026-12-07");
    expect(parseDatePhrase("tadi pagi", "2026-12-08")).toBe("2026-12-08");
    expect(parseDatePhrase("setengah jam lalu", "2026-12-08")).toBe("2026-12-08");
    expect(parseDatePhrase("lusa", "2026-12-08")).toBeNull();
    expect(parseDatePhrase("tanggal 5", "2026-12-08")).toBe("2026-11-05");
    expect(parseDatePhrase("Senin", "2026-12-08")).toBe("2026-12-07");
    expect(parseDatePhrase("5/12", "2026-12-08")).toBe("2026-12-05");
    expect(parseDatePhrase("5 Des", "2026-12-08")).toBe("2026-12-05");
    expect(parseDatePhrase("yesterday", "2026-12-08")).toBe("2026-12-07");
    expect(parseDatePhrase("5 December", "2026-12-08")).toBe("2026-12-05");
  });
  it("matches accounts and known categories only", () => {
    expect(matchAccount("bayar pakai gopay", data.accounts)?.id).toBe("acc-gopay");
    expect(guessCategory("kopi di GoFood", data.categories)?.id).toBe("exp-coffee");
    expect(guessCategory("tidak dikenal", data.categories)).toBeNull();
    expect(parseQuickEntry("beli kopi 25rb pakai gopay", { accounts: data.accounts, categories: data.categories, today: "2026-12-08" })).toMatchObject({ type: "expense", amountMinor: 25_000, account: { id: "acc-gopay" }, category: { id: "exp-coffee" }, merchant: "kopi" });
    expect(guessCategory("coffee for 25k", data.categories)?.id).toBe("exp-coffee");
    expect(guessCategory("monthly salary", data.categories, "income")?.id).toBe("inc-salary");
    expect(parseQuickEntry("coffee 25k using gopay yesterday", { accounts: data.accounts, categories: data.categories, today: "2026-12-08" })).toMatchObject({ type: "expense", amountMinor: 25_000, account: { id: "acc-gopay" }, category: { id: "exp-coffee" }, date: "2026-12-07" });
  });
  it("matches categories after API data has been namespaced per user", () => {
    const namespaced = namespaceAppData(data, "user_123_");
    expect(guessCategory("kopi di GoFood", namespaced.categories)?.id).toBe("user_123_exp-coffee");
  });
});
