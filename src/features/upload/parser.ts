import type { Account, Category } from "@/domain/types";
import { guessCategory } from "@/domain/quick-parse";
import { parseDatePhrase } from "@/domain/quick-parse";
import { uploadDemoRows } from "@/data/seed/upload-demo";

export interface TransactionDraft {
  id: string; date: string; type: "income" | "expense"; amountMinor: number; merchant: string;
  categoryId: string | null; accountId?: string; note: string; selected: boolean; duplicate?: boolean;
}
export interface ColumnMapping { date?: string; description?: string; debit?: string; credit?: string; amount?: string; type?: string; balance?: string }
export interface ParseResult { kind: "statement" | "receipt"; drafts: TransactionDraft[]; warnings: string[]; isDemo: boolean; columns?: string[]; rows?: Record<string, unknown>[]; needsMapping?: boolean; institution?: string }
export interface DocumentParser { parse(file: File, options?: { mapping?: ColumnMapping; accounts?: readonly Account[]; categories?: readonly Category[]; today?: string; existing?: readonly { date: string; amountMinor: number; accountId: string }[] }): Promise<ParseResult> }
export const MAX_UPLOAD_BYTES = 10_000_000;
export function parseLocalAmount(input: unknown): { amountMinor: number; type?: "income" | "expense" } | null {
  const s = String(input ?? "").trim().replace(/\s/g, "");
  if (!s) return null;
  const suffix = s.match(/(DB|CR)$/i)?.[1]?.toUpperCase();
  const raw = s.replace(/(DB|CR)$/i, "").replace(/^Rp\.?/i, "");
  const negative = raw.startsWith("-"); const clean = raw.replace(/[^0-9,.-]/g, "");
  let normalized: string;
  if (clean.includes(",") && clean.includes(".")) normalized = clean.lastIndexOf(",") > clean.lastIndexOf(".") ? clean.replace(/\./g, "").replace(",", ".") : clean.replace(/,/g, "");
  else if (clean.includes(",")) normalized = clean.replace(/\./g, "").replace(",", ".");
  else normalized = clean.includes(".") && /^\d{1,3}(?:\.\d{3})+$/.test(clean) ? clean.replace(/\./g, "") : clean;
  const value = Math.round(Math.abs(Number(normalized)));
  if (!Number.isSafeInteger(value) || value <= 0) return null;
  return { amountMinor: value, type: suffix ? suffix === "CR" ? "income" : "expense" : negative ? "expense" : undefined };
}
function splitCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i]!;
    if (char === '"' && text[i + 1] === '"' && quoted) { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { row.push(cell); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) { if (char === "\r" && text[i + 1] === "\n") i++; row.push(cell); if (row.some((v) => v.trim())) rows.push(row); row = []; cell = ""; }
    else cell += char;
  }
  row.push(cell); if (row.some((v) => v.trim())) rows.push(row);
  return rows;
}
function normalizeHeader(value: string) { return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, ""); }
function detectColumns(headers: string[]): ColumnMapping {
  const find = (patterns: RegExp[]) => headers.find((header) => patterns.some((pattern) => pattern.test(normalizeHeader(header))));
  return {
    date: find([/^tanggal$/, /^date$/, /^transactiondate$/, /^postingdate$/]),
    description: find([/^keterangan$/, /^deskripsi$/, /^description$/, /^merchant$/, /^rincian$/, /^detail$/]),
    debit: find([/^debit$/, /^keluar$/, /^pengeluaran$/, /^withdrawal$/, /^db$/]),
    credit: find([/^kredit$/, /^masuk$/, /^pemasukan$/, /^credit$/, /^deposit$/, /^cr$/]),
    amount: find([/^nominal$/, /^jumlah$/, /^amount$/, /^nilai$/]),
    type: find([/^jenis$/, /^type$/, /^dc$/]),
    balance: find([/^saldo$/, /^balance$/]),
  };
}
function toIsoDate(value: unknown, today: string): string | null {
  const raw = String(value ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const slashed = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const parsed = slashed ? Number(slashed[1]) + " " + slashed[2] + " " + slashed[3] : raw;
  const monthName = raw.match(/^(\d{1,2})\s+(\p{L}+)\s+(\d{4})$/u);
  if (monthName) return parseDatePhrase(monthName[1] + " " + monthName[2], monthName[3] + "-12-31");
  if (slashed) { const d = new Date(Number(slashed[3]), Number(slashed[2]) - 1, Number(slashed[1]), 12); return d.toString() !== "Invalid Date" && d.getDate() === Number(slashed[1]) ? d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") : null; }
  const match = parsed.match(/^(\d{1,2})\s+(\d{1,2})\s+(\d{4})$/);
  if (match) { const d = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]), 12); return d.getDate() === Number(match[1]) ? d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") : null; }
  return parseDatePhrase(raw, today);
}
function mapRows(headers: string[], records: string[][], mapping: ColumnMapping, categories: readonly Category[], today: string, existing: readonly { date: string; amountMinor: number; accountId: string }[] = []): TransactionDraft[] {
  const index = (key?: string) => key ? headers.indexOf(key) : -1;
  return records.flatMap((values, rowIndex) => {
    const get = (key?: string) => { const i = index(key); return i < 0 ? "" : values[i] ?? ""; };
    let type: "income" | "expense" | undefined, amountMinor = 0;
    if (mapping.debit || mapping.credit) {
      const debit = parseLocalAmount(get(mapping.debit)), credit = parseLocalAmount(get(mapping.credit));
      if (credit?.amountMinor) { type = "income"; amountMinor = credit.amountMinor; }
      else if (debit?.amountMinor) { type = "expense"; amountMinor = debit.amountMinor; }
    } else {
      const amount = parseLocalAmount(get(mapping.amount)); if (amount) { amountMinor = amount.amountMinor; type = amount.type ?? (/cr|kredit|masuk/i.test(get(mapping.type)) ? "income" : "expense"); }
    }
    const date = toIsoDate(get(mapping.date), today), merchant = get(mapping.description).trim();
    if (!date || !amountMinor || !merchant || !type) return [];
    const category = guessCategory(merchant, categories, type);
    return [{ id: "upload-row-" + rowIndex, date, amountMinor, type, merchant, categoryId: category?.id ?? null, note: "", selected: !existing.some((tx) => tx.date === date && tx.amountMinor === amountMinor) }];
  });
}
export class LocalDocumentParser implements DocumentParser {
  async parse(file: File, options: { mapping?: ColumnMapping; accounts?: readonly Account[]; categories?: readonly Category[]; today?: string; existing?: readonly { date: string; amountMinor: number; accountId: string }[] } = {}): Promise<ParseResult> {
    if (file.size > MAX_UPLOAD_BYTES) throw new Error("Ukuran file maksimal 10 MB.");
    const ext = file.name.split(".").at(-1)?.toLowerCase() ?? "";
    if (["pdf", "png", "jpg", "jpeg", "webp"].includes(ext)) return { kind: ext === "pdf" ? "statement" : "receipt", drafts: uploadDemoRows.slice(0, ext === "pdf" ? 5 : 1).map((row, i) => ({ ...row, id: "demo-" + i, categoryId: row.categoryId, note: "", selected: true })), warnings: ["Data ini contoh dan tidak dibaca dari berkas."], isDemo: true };
    if (!["csv", "xlsx", "xls"].includes(ext)) throw new Error("Pilih file CSV, Excel, PDF, atau gambar.");
    let rows: string[][];
    if (ext === "csv") rows = splitCsv(await file.text());
    else {
      const bytes = await file.arrayBuffer();
      const XLSX = await import("xlsx");
      const workbook = XLSX.read(bytes, { type: "array", cellDates: true, dateNF: "yyyy-mm-dd" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]!];
      rows = XLSX.utils.sheet_to_json<unknown[]>(sheet!, { header: 1, raw: false, defval: "" }).map((row) => row.map(String));
    }
    if (rows.length < 2) throw new Error("File belum berisi baris transaksi.");
    const headers = rows[0]!.map((value) => value.trim());
    const mapping = options.mapping ?? detectColumns(headers);
    if (!mapping.date || !mapping.description || !(mapping.amount || mapping.debit || mapping.credit)) return { kind: "statement", drafts: [], warnings: [], isDemo: false, columns: headers, rows: rows.slice(1, 6).map((row) => Object.fromEntries(headers.map((header, i) => [header, row[i] ?? ""]))), needsMapping: true };
    const drafts = mapRows(headers, rows.slice(1), mapping, options.categories ?? [], options.today ?? "2026-12-09", options.existing);
    return { kind: "statement", drafts, warnings: drafts.length ? [] : ["Tidak ada baris yang cocok dengan kolom terpilih."], isDemo: false };
  }
}
export function transactionDraftToForm(draft: TransactionDraft, accountId: string): import("@/domain/schemas").ManualTransactionForm {
  const common = { amountMinor: draft.amountMinor, accountId, categoryId: draft.categoryId ?? "other-expense", merchant: draft.merchant, date: draft.date, note: draft.note };
  return draft.type === "income" ? { ...common, type: "income" } : { ...common, type: "expense" };
}
