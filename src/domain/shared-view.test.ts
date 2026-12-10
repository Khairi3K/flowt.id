import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { filterSharedData } from "./shared-view";

describe("shared view filtering", () => {
  it("returns only selected accounts and their transactions, or nothing when revoked", () => {
    const data = createDemoData("2026-12-08");
    const selected = data.accounts[0]!;
    const filtered = filterSharedData(data, { id: "share", token: "token", accountIds: [selected.id], includeSummary: true, revoked: false, createdAt: "2026-12-08T00:00:00Z" });
    expect(filtered?.accounts.map((account) => account.id)).toEqual([selected.id]);
    expect(filtered?.transactions.every((item) => item.accountId === selected.id || item.fromAccountId === selected.id || item.toAccountId === selected.id)).toBe(true);
    expect(filterSharedData(data, { id: "share", token: "token", accountIds: [selected.id], includeSummary: true, revoked: true, createdAt: "2026-12-08T00:00:00Z" })).toBeNull();
  });
});
