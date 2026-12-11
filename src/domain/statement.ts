export interface StatementRow { date: string | null; description: string; direction: "debit" | "credit"; amountMinor: number }
export function reconcileStatement(opening: number | null, rows: readonly StatementRow[], closing: number | null) {
  const debitMinor = rows.filter((row) => row.direction === "debit").reduce((sum, row) => sum + row.amountMinor, 0);
  const creditMinor = rows.filter((row) => row.direction === "credit").reduce((sum, row) => sum + row.amountMinor, 0);
  return { openingMinor: opening, debitMinor, creditMinor, closingMinor: closing, reconciled: opening !== null && closing !== null && opening + creditMinor - debitMinor === closing };
}
export function duplicateStatementRows(rows: readonly StatementRow[]) {
  const seen = new Set<string>();
  return rows.map((row) => {
    const description = row.description.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const key = `${row.date}|${row.direction}|${row.amountMinor}|${description}`;
    const duplicate = seen.has(key); seen.add(key);
    return { ...row, duplicate };
  });
}
