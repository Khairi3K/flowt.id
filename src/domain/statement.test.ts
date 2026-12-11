import { describe, expect, it } from "vitest";
import { duplicateStatementRows, reconcileStatement } from "./statement";

describe("e-statement review", () => {
  it("checks opening plus credits minus debits against closing", () => {
    const rows = [{ date: "2026-12-01", description: "Setor", direction: "credit" as const, amountMinor: 500_000 }, { date: "2026-12-02", description: "Belanja", direction: "debit" as const, amountMinor: 125_000 }];
    expect(reconcileStatement(1_000_000, rows, 1_375_000).reconciled).toBe(true);
    expect(reconcileStatement(1_000_000, rows, 1_300_000).reconciled).toBe(false);
    expect(reconcileStatement(null, rows, 1_300_000).reconciled).toBe(false);
  });
  it("marks repeated rows in the same imported document", () => {
    const rows = [{ date: "2026-12-01", description: "Kopi Pagi", direction: "debit" as const, amountMinor: 25_000 }, { date: "2026-12-01", description: "kopi-pagi", direction: "debit" as const, amountMinor: 25_000 }];
    expect(duplicateStatementRows(rows).map((row) => row.duplicate)).toEqual([false, true]);
  });
});
