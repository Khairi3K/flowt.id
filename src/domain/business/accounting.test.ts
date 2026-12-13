import { describe, expect, it } from "vitest";
import {
  businessChartTemplate,
  applyPayment,
  buildAging,
  buildBalanceSheet,
  buildCashFlowSummary,
  buildIncomeStatement,
  buildLedger,
  buildTrialBalance,
  computeTax,
  deriveInvoiceStatus,
  lockedPeriodGuard,
  moveTransaction,
  ownerFlow,
  permissionFor,
  postFromEvent,
  postMovedTransaction,
  reverseJournal,
  validateJournal,
} from "./accounting";
import type { BusinessEvent, Journal } from "./types";

describe("business journal rules", () => {
  it("uses an industry-specific chart template only when selected", () => {
    expect(businessChartTemplate("biz-shop", "dagang").map((account) => account.code)).toContain("5-1000");
    expect(businessChartTemplate("biz-shop", "dagang", "standard").map((account) => account.code)).not.toContain("5-1000");
  });

  it("posts every configured event to a balanced journal", () => {
    const kinds: BusinessEvent[] = [
      { kind: "sales_invoice", id: "a", date: "2026-12-01", amountMinor: 110, taxMinor: 10 },
      { kind: "invoice_payment", id: "b", date: "2026-12-01", amountMinor: 100 },
      { kind: "cash_sale", id: "c", date: "2026-12-01", amountMinor: 110, taxMinor: 10 },
      { kind: "purchase_bill", id: "d", date: "2026-12-01", amountMinor: 110, taxMinor: 10 },
      { kind: "purchase_bill", id: "e", date: "2026-12-01", amountMinor: 100, inventory: true },
      { kind: "bill_payment", id: "f", date: "2026-12-01", amountMinor: 100 },
      { kind: "cash_expense", id: "g", date: "2026-12-01", amountMinor: 100 },
      { kind: "owner_contribution", id: "h", date: "2026-12-01", amountMinor: 100 },
      { kind: "owner_withdrawal", id: "i", date: "2026-12-01", amountMinor: 100 },
      { kind: "cash_transfer", id: "j", date: "2026-12-01", amountMinor: 100 },
      { kind: "bank_fee", id: "k", date: "2026-12-01", amountMinor: 100 },
    ];
    for (const event of kinds) expect(validateJournal(postFromEvent(event)).valid).toBe(true);
  });

  it("rejects unbalanced, one-sided, fractional and zero journals", () => {
    const base = { accountCode: "1-1", accountName: "Kas", accountType: "asset" as const, debitMinor: 0, creditMinor: 0 };
    expect(validateJournal({ lines: [{ ...base, debitMinor: 1 }] }).valid).toBe(false);
    expect(validateJournal({ lines: [{ ...base, debitMinor: 3 }, { ...base, creditMinor: 2 }] }).valid).toBe(false);
    expect(validateJournal({ lines: [{ ...base, debitMinor: 1.5 }, { ...base, creditMinor: 1.5 }] }).valid).toBe(false);
    expect(() => postFromEvent({ kind: "cash_sale", id: "x", date: "2026-12-01", amountMinor: 0 })).toThrow(RangeError);
  });

  it("reverses without mutating the posted journal", () => {
    const original = postFromEvent({ kind: "cash_expense", id: "orig", date: "2026-12-01", amountMinor: 50 });
    const reversal = reverseJournal(original, "rev", "2026-12-02");
    expect(reversal.reversalOf).toBe("orig");
    expect(validateJournal(reversal).valid).toBe(true);
    expect(original.lines[0]?.debitMinor).toBe(50);
    expect(() => reverseJournal(reversal, "rev-2", "2026-12-03")).toThrow();
  });
});

describe("business calculations", () => {
  it("derives invoice states and prevents overpayment", () => {
    const invoice = { id: "i", contactName: "A", issueDate: "2026-12-01", dueDate: "2026-12-03", totalMinor: 100, paidMinor: 0 };
    expect(deriveInvoiceStatus(invoice, "2026-12-02")).toBe("terkirim");
    expect(deriveInvoiceStatus(invoice, "2026-12-04")).toBe("terlambat");
    expect(deriveInvoiceStatus({ ...invoice, paidMinor: 20 }, "2026-12-04")).toBe("sebagian");
    expect(deriveInvoiceStatus({ ...invoice, paidMinor: 100 }, "2026-12-04")).toBe("lunas");
    expect(deriveInvoiceStatus({ ...invoice, cancelled: true }, "2026-12-02")).toBe("batal");
    expect(applyPayment(100, 60)).toBe(40);
    expect(() => applyPayment(20, 21)).toThrow(/melebihi/);
  });

  it("rounds configured tax half-up with integer arithmetic", () => {
    const config = { numerator: 1, denominator: 8, source: "fixture", effectiveFrom: "2026-01-01" };
    expect(computeTax(4, config)).toBe(1);
    expect(computeTax(3, config)).toBe(0);
    expect(computeTax(1_000_000, { ...config, numerator: 12, denominator: 100 })).toBe(120_000);
  });

  it("builds 0-30, 31-60, 61-90, and >90 aging buckets", () => {
    expect(buildAging([
      { dueDate: "2026-12-10", openMinor: 1 }, { dueDate: "2026-11-01", openMinor: 2 },
      { dueDate: "2026-10-01", openMinor: 3 }, { dueDate: "2026-08-01", openMinor: 4 },
    ], "2026-12-14")).toEqual({ current: 1, days31to60: 2, days61to90: 3, over90: 4 });
  });

  it("builds ledger, trial balance, and income statement from posted journals only", () => {
    const expense = postFromEvent({ kind: "cash_expense", id: "e", date: "2026-12-01", amountMinor: 40 });
    const sale = postFromEvent({ kind: "cash_sale", id: "s", date: "2026-12-01", amountMinor: 100 });
    const unposted: Journal = { ...sale, id: "draft", posted: false };
    expect(buildLedger([expense, sale, unposted], "6-1000")).toHaveLength(1);
    expect(buildTrialBalance([expense, sale, unposted])["4-1000"]).toEqual({ debitMinor: 0, creditMinor: 100 });
    expect(buildIncomeStatement([expense, sale, unposted])).toEqual({ revenueMinor: 100, expenseMinor: 40, profitMinor: 60 });
  });

  it("keeps opening equity balanced and checks cash-flow movements", () => {
    const accounts = [
      { code: "1-1000", name: "Kas", type: "asset" as const, openingBalanceMinor: 100 },
      { code: "3-1000", name: "Modal", type: "equity" as const, openingBalanceMinor: 100 },
      { code: "4-1000", name: "Pendapatan", type: "revenue" as const },
      { code: "6-1000", name: "Beban", type: "expense" as const },
    ];
    const sale = postFromEvent({ kind: "cash_sale", id: "s", date: "2026-12-01", amountMinor: 100 });
    const expense = postFromEvent({ kind: "cash_expense", id: "e", date: "2026-12-02", amountMinor: 30 });
    expect(buildBalanceSheet(accounts, [sale, expense]).balanced).toBe(true);
    expect(buildCashFlowSummary([sale, expense], ["1-1000"])).toEqual({ inflowMinor: 100, outflowMinor: 30, netMinor: 70 });
  });

  it("blocks locked dates, verifies role scopes, and makes a confirmable move draft", () => {
    expect(lockedPeriodGuard("2026-11-01", "2026-11-30").allowed).toBe(false);
    expect(lockedPeriodGuard("2026-12-01", "2026-11-30").allowed).toBe(true);
    expect(permissionFor("viewer", "view_reports")).toBe(true);
    expect(permissionFor("viewer", "create_expense")).toBe(false);
    expect(permissionFor("staff", "create_sale")).toBe(true);
    expect(ownerFlow(50, "contribution", "2026-12-01", "flow").business.sourceEvent).toBe("owner_contribution");
    expect(moveTransaction({ id: "p1", date: "2026-12-01", amountMinor: 100, categoryId: "cat", targetWorkspaceId: "biz1" }).target.status).toBe("draft");
  });

  it("posts moved personal income and expense against owner balances", () => {
    const expense = postMovedTransaction({ id: "move-expense", date: "2026-12-01", type: "expense", amountMinor: 10_000, merchant: "Printer" });
    const income = postMovedTransaction({ id: "move-income", date: "2026-12-01", type: "income", amountMinor: 20_000, merchant: "Client" });
    expect(validateJournal(expense).valid).toBe(true);
    expect(expense.lines[1]?.accountCode).toBe("2-1100");
    expect(validateJournal(income).valid).toBe(true);
    expect(income.lines[0]?.accountCode).toBe("1-1300");
  });
});
