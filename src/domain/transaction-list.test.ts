import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { filterTransactions, groupTransactionsByDay, pageTransactions, parseTransactionFilters, transactionDayLabel } from "./transaction-list";

describe("transaction list domain", () => {
  const data = createDemoData();

  it("searches merchant, note, and category and applies filters", () => {
    const target = data.transactions.find((transaction) => transaction.categoryId === "exp-dining")!;
    const filtered = filterTransactions(data.transactions, { q: data.categories.find((item) => item.id === "exp-dining")!.name, type: "expense", category: "exp-dining" }, data.categories);
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((transaction) => transaction.type === "expense" && transaction.categoryId === "exp-dining")).toBe(true);
    expect(filterTransactions(data.transactions, { q: target.merchant }, data.categories)).toContainEqual(target);
  });

  it("filters exact merchants, empty merchants, and multiple categories", () => {
    const emptyMerchant = data.transactions.find((item) => item.type === "expense" && item.merchant === "")!;
    expect(filterTransactions(data.transactions, { merchant: "__empty__", from: emptyMerchant.date, to: emptyMerchant.date }, data.categories)).toContainEqual(emptyMerchant);
    expect(filterTransactions(data.transactions, { categories: "food,transport" }, data.categories).every((item) => ["exp-dining", "exp-ride"].includes(item.categoryId ?? ""))).toBe(true);
    expect(filterTransactions(data.transactions, { merchant: "spotify" }, data.categories).every((item) => item.merchant.toLowerCase() === "spotify")).toBe(true);
    expect(filterTransactions(data.transactions, { accounts: "acc-wise,acc-bca" }, data.categories).every((item) => ["acc-wise", "acc-bca"].includes(item.accountId))).toBe(true);
    expect(filterTransactions(data.transactions, { merchants: "spotify,__empty__" }, data.categories).every((item) => ["spotify", ""].includes(item.merchant.toLowerCase()))).toBe(true);
    expect(parseTransactionFilters({ categories: "food,transport", accounts: "acc-bca,acc-wise", merchants: "spotify,__empty__" })).toEqual({ categories: "food,transport", accounts: "acc-bca,acc-wise", merchants: "spotify,__empty__" });
  });

  it("parses URL filters safely and ignores invalid values individually", () => {
    expect(parseTransactionFilters({ q: " GoFood ", type: "transfer", account: "bad/ id", from: "2026-12-31", to: "2026-12-01", limit: "999999" })).toEqual({ q: "GoFood", type: "transfer", from: "2026-12-31" });
    expect(parseTransactionFilters({ type: ["income", "expense"], q: "x" })).toEqual({ type: "income", q: "x" });
  });

  it("pages through sorted repository results without gaps", () => {
    const first = pageTransactions(data.transactions, {}, data.categories, 0, 10);
    const second = pageTransactions(data.transactions, {}, data.categories, first.nextOffset!, 10);
    expect(first.items).toHaveLength(10);
    expect(second.items).toHaveLength(10);
    expect(first.items.at(-1)?.id).not.toBe(second.items[0]?.id);
    expect(first.items[0]!.date >= first.items[1]!.date).toBe(true);
  });

  it("groups Jakarta calendar dates without UTC shifts and nets non-transfer amounts in IDR", () => {
    const nearMidnight = { ...data.transactions[0]!, id: "near-midnight", date: "2026-12-31", createdAt: "2027-01-01T00:05:00.000Z", amountMinor: 100_000, currency: "IDR" as const, type: "expense" as const };
    const income = { ...nearMidnight, id: "income", type: "income" as const, amountMinor: 150_000 };
    const transfer = { ...nearMidnight, id: "transfer", createdAt: "2027-01-01T00:06:00.000Z", type: "transfer" as const, fromAccountId: "acc-bca", toAccountId: "acc-mandiri", amountMinor: 2_000_000 };
    const ownerFlow = { ...nearMidnight, id: "owner-flow", ownerFlow: "contribution" as const, amountMinor: 80_000 };
    const moved = { ...nearMidnight, id: "moved", movedToWorkspaceId: "biz-demo", amountMinor: 70_000 };
    const groups = groupTransactionsByDay([nearMidnight, income, transfer, ownerFlow, moved], data.rates, "2027-01-01");
    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({ date: "2026-12-31", label: "Kemarin", netMinor: 50_000 });
    expect(groups[0]?.transactions[0]?.id).toBe("transfer");
  });

  it("labels today, yesterday, and localized dates", () => {
    expect(transactionDayLabel("2026-12-08", "2026-12-08")).toBe("Hari ini");
    expect(transactionDayLabel("2026-12-07", "2026-12-08")).toBe("Kemarin");
    expect(transactionDayLabel("2026-12-01", "2026-12-08")).toContain("Desember");
  });
});
