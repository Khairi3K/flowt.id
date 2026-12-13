import type {
  BusinessAccount,
  BusinessProfile,
  BusinessEvent,
  BusinessInvoice,
  BusinessRole,
  Journal,
  JournalLine,
  TaxConfig,
} from "./types";

export function businessChartTemplate(workspaceId: string, industry: BusinessProfile["industry"], template: "industry" | "standard" = "industry"): BusinessAccount[] {
  const accounts: BusinessAccount[] = [
    { id: `${workspaceId}:cash`, code: "1-1000", name: "Kas Usaha", type: "asset", openingBalanceMinor: 0 },
    { id: `${workspaceId}:receivable`, code: "1-1100", name: "Piutang Usaha", type: "asset", openingBalanceMinor: 0 },
    { id: `${workspaceId}:payable`, code: "2-1000", name: "Utang Usaha", type: "liability", openingBalanceMinor: 0 },
    { id: `${workspaceId}:equity`, code: "3-1000", name: "Modal Pemilik", type: "equity", openingBalanceMinor: 0 },
    { id: `${workspaceId}:revenue`, code: "4-1000", name: "Pendapatan", type: "revenue", openingBalanceMinor: 0 },
    { id: `${workspaceId}:expense`, code: "6-1000", name: "Beban Operasional", type: "expense", openingBalanceMinor: 0 },
  ];
  if (template === "industry" && ["dagang", "fnb", "produksi"].includes(industry)) {
    accounts.push(
      { id: `${workspaceId}:inventory`, code: "1-1200", name: "Persediaan", type: "asset", openingBalanceMinor: 0 },
      { id: `${workspaceId}:cogs`, code: "5-1000", name: "Harga Pokok Penjualan", type: "expense", openingBalanceMinor: 0 },
    );
  }
  return accounts;
}

const account: Record<string, Pick<JournalLine, "accountName" | "accountType">> = {
  cash: { accountName: "Kas/Bank", accountType: "asset" },
  receivable: { accountName: "Piutang Usaha", accountType: "asset" },
  inventory: { accountName: "Persediaan", accountType: "asset" },
  payable: { accountName: "Utang Usaha", accountType: "liability" },
  equity: { accountName: "Modal Pemilik", accountType: "equity" },
  draw: { accountName: "Prive", accountType: "ownerDraw" },
  revenue: { accountName: "Pendapatan", accountType: "revenue" },
  expense: { accountName: "Beban Operasional", accountType: "expense" },
  bankFee: { accountName: "Beban Admin Bank", accountType: "expense" },
  ownerReceivable: { accountName: "Piutang kepada Pemilik", accountType: "asset" },
  ownerPayable: { accountName: "Utang kepada Pemilik", accountType: "liability" },
  outputVat: { accountName: "PPN Keluaran", accountType: "liability" },
  inputVat: { accountName: "PPN Masukan", accountType: "asset" },
};

function line(key: keyof typeof account, side: "debit" | "credit", amountMinor: number): JournalLine {
  const metadata = account[key];
  if (!metadata) throw new Error("Akun jurnal tidak terdaftar.");
  return {
    accountCode: key === "cash" ? "1-1000" : key === "receivable" ? "1-1100" : key === "inventory" ? "1-1200" : key === "payable" ? "2-1000" : key === "equity" ? "3-1000" : key === "draw" ? "3-2000" : key === "revenue" ? "4-1000" : key === "expense" ? "6-1000" : key === "bankFee" ? "6-6100" : key === "outputVat" ? "2-2100" : key === "ownerReceivable" ? "1-1300" : key === "ownerPayable" ? "2-1100" : "1-2100",
    ...metadata,
    debitMinor: side === "debit" ? amountMinor : 0,
    creditMinor: side === "credit" ? amountMinor : 0,
  };
}

function checkedAmount(amountMinor: number): void {
  if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
    throw new RangeError("Nominal harus berupa integer rupiah positif.");
  }
}

export function validateJournal(journal: Pick<Journal, "lines">): { valid: boolean; differenceMinor: number; reason?: string } {
  if (journal.lines.length < 2) return { valid: false, differenceMinor: 0, reason: "Jurnal memerlukan minimal dua baris." };
  for (const row of journal.lines) {
    if (!Number.isSafeInteger(row.debitMinor) || !Number.isSafeInteger(row.creditMinor) || row.debitMinor < 0 || row.creditMinor < 0) {
      return { valid: false, differenceMinor: 0, reason: "Nominal jurnal harus integer rupiah positif atau nol." };
    }
    if ((row.debitMinor === 0) === (row.creditMinor === 0)) {
      return { valid: false, differenceMinor: 0, reason: "Setiap baris hanya boleh memiliki debit atau kredit." };
    }
  }
  const debit = journal.lines.reduce((total, row) => total + BigInt(row.debitMinor), BigInt(0));
  const credit = journal.lines.reduce((total, row) => total + BigInt(row.creditMinor), BigInt(0));
  const delta = debit - credit;
  const differenceMinor = Number(delta);
  return delta === BigInt(0)
    ? { valid: true, differenceMinor: 0 }
    : { valid: false, differenceMinor, reason: "Total debit dan kredit belum seimbang." };
}

export function postFromEvent(event: BusinessEvent): Journal {
  checkedAmount(event.amountMinor);
  const tax = "taxMinor" in event ? event.taxMinor ?? 0 : 0;
  if (!Number.isSafeInteger(tax) || tax < 0 || tax >= event.amountMinor && tax > 0) throw new RangeError("Pajak harus integer rupiah yang lebih kecil dari total.");
  const base = event.amountMinor - tax;
  let lines: JournalLine[];
  switch (event.kind) {
    case "sales_invoice":
      lines = [line("receivable", "debit", event.amountMinor), line("revenue", "credit", base), ...(tax ? [line("outputVat", "credit", tax)] : [])];
      break;
    case "invoice_payment":
      lines = [line("cash", "debit", event.amountMinor), line("receivable", "credit", event.amountMinor)];
      break;
    case "cash_sale":
      lines = [line("cash", "debit", event.amountMinor), line("revenue", "credit", base), ...(tax ? [line("outputVat", "credit", tax)] : [])];
      break;
    case "purchase_bill":
      lines = [line(event.inventory ? "inventory" : "expense", "debit", base), ...(tax ? [line("inputVat", "debit", tax)] : []), line("payable", "credit", event.amountMinor)];
      break;
    case "bill_payment":
      lines = [line("payable", "debit", event.amountMinor), line("cash", "credit", event.amountMinor)];
      break;
    case "cash_expense":
      lines = [line("expense", "debit", event.amountMinor), line("cash", "credit", event.amountMinor)];
      break;
    case "owner_contribution":
      lines = [line("cash", "debit", event.amountMinor), line("equity", "credit", event.amountMinor)];
      break;
    case "owner_withdrawal":
      lines = [line("draw", "debit", event.amountMinor), line("cash", "credit", event.amountMinor)];
      break;
    case "cash_transfer":
      lines = [line("cash", "debit", event.amountMinor), { ...line("cash", "credit", event.amountMinor), accountCode: "1-1001", accountName: "Kas/Bank Asal" }];
      break;
    case "bank_fee":
      lines = [line("bankFee", "debit", event.amountMinor), line("cash", "credit", event.amountMinor)];
      break;
  }
  const journal: Journal = { id: event.id, date: event.date, memo: event.kind, sourceEvent: event.kind, posted: true, lines };
  const result = validateJournal(journal);
  if (!result.valid) throw new Error(result.reason ?? "Jurnal tidak valid.");
  return journal;
}

export function reverseJournal(original: Journal, id: string, date: string): Journal {
  if (!original.posted || original.reversalOf) throw new Error("Hanya jurnal terposting yang dapat dibalik satu kali.");
  const reversal: Journal = {
    id,
    date,
    memo: `Pembalik ${original.id}`,
    sourceEvent: "reversal",
    posted: true,
    reversalOf: original.id,
    lines: original.lines.map((row) => ({ ...row, debitMinor: row.creditMinor, creditMinor: row.debitMinor })),
  };
  if (!validateJournal(reversal).valid) throw new Error("Jurnal pembalik tidak seimbang.");
  return reversal;
}

export function deriveInvoiceStatus(invoice: BusinessInvoice, todayJakarta: string, sent = true): "draft" | "terkirim" | "sebagian" | "terlambat" | "lunas" | "batal" {
  if (invoice.cancelled) return "batal";
  if (invoice.paidMinor >= invoice.totalMinor) return "lunas";
  if (invoice.paidMinor > 0) return "sebagian";
  if (!sent || invoice.sent === false) return "draft";
  if (invoice.dueDate < todayJakarta) return "terlambat";
  return "terkirim";
}

export function applyPayment(openMinor: number, paymentMinor: number): number {
  checkedAmount(paymentMinor);
  if (!Number.isSafeInteger(openMinor) || openMinor < 0) throw new RangeError("Sisa tagihan tidak valid.");
  if (paymentMinor > openMinor) throw new RangeError("Pembayaran melebihi sisa tagihan.");
  return openMinor - paymentMinor;
}

export function computeTax(baseMinor: number, config: TaxConfig): number {
  if (!Number.isSafeInteger(baseMinor) || baseMinor < 0 || !Number.isSafeInteger(config.numerator) || config.numerator < 0 || !Number.isSafeInteger(config.denominator) || config.denominator <= 0) {
    throw new RangeError("Dasar atau konfigurasi pajak tidak valid.");
  }
  const numerator = BigInt(baseMinor) * BigInt(config.numerator);
  const denominator = BigInt(config.denominator);
  const result = Number((numerator * BigInt(2) + denominator) / (denominator * BigInt(2)));
  if (!Number.isSafeInteger(result)) throw new RangeError("Pajak melebihi integer rupiah aman.");
  return result;
}

export interface AgingBucket { current: number; days31to60: number; days61to90: number; over90: number }
export function buildAging(rows: readonly { dueDate: string; openMinor: number }[], todayJakarta: string): AgingBucket {
  const result: AgingBucket = { current: 0, days31to60: 0, days61to90: 0, over90: 0 };
  const today = Date.parse(`${todayJakarta}T00:00:00Z`);
  for (const row of rows) {
    if (!Number.isSafeInteger(row.openMinor) || row.openMinor < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(row.dueDate)) throw new RangeError("Baris aging tidak valid.");
    const days = Math.max(0, Math.floor((today - Date.parse(`${row.dueDate}T00:00:00Z`)) / 86_400_000));
    if (days <= 30) result.current += row.openMinor;
    else if (days <= 60) result.days31to60 += row.openMinor;
    else if (days <= 90) result.days61to90 += row.openMinor;
    else result.over90 += row.openMinor;
  }
  return result;
}

export interface ReportAccount { code: string; name: string; type: JournalLine["accountType"]; openingBalanceMinor?: number }
export function buildTrialBalance(journals: readonly Journal[]): Record<string, { debitMinor: number; creditMinor: number }> {
  const result: Record<string, { debitMinor: number; creditMinor: number }> = {};
  for (const journal of journals) if (journal.posted) for (const row of journal.lines) {
    const slot = result[row.accountCode] ??= { debitMinor: 0, creditMinor: 0 };
    slot.debitMinor += row.debitMinor;
    slot.creditMinor += row.creditMinor;
  }
  return result;
}

export function buildLedger(journals: readonly Journal[], accountCode: string): JournalLine[] {
  return journals.filter((journal) => journal.posted).flatMap((journal) => journal.lines.filter((row) => row.accountCode === accountCode));
}

export function buildIncomeStatement(journals: readonly Journal[]): { revenueMinor: number; expenseMinor: number; profitMinor: number } {
  let revenueMinor = 0;
  let expenseMinor = 0;
  for (const journal of journals) if (journal.posted) for (const row of journal.lines) {
    if (row.accountType === "revenue") revenueMinor += row.creditMinor - row.debitMinor;
    if (row.accountType === "expense") expenseMinor += row.debitMinor - row.creditMinor;
  }
  return { revenueMinor, expenseMinor, profitMinor: revenueMinor - expenseMinor };
}

export function buildBalanceSheet(accounts: readonly ReportAccount[], journals: readonly Journal[]): { assetsMinor: number; liabilitiesMinor: number; equityMinor: number; balanced: boolean } {
  const balances = new Map<string, number>();
  for (const account of accounts) balances.set(account.code, account.openingBalanceMinor ?? 0);
  for (const journal of journals) if (journal.posted) for (const row of journal.lines) {
    const sign = row.accountType === "asset" || row.accountType === "expense" ? 1 : -1;
    balances.set(row.accountCode, (balances.get(row.accountCode) ?? 0) + sign * (row.debitMinor - row.creditMinor));
  }
  const total = (types: readonly JournalLine["accountType"][]) => accounts.filter((item) => types.includes(item.type)).reduce((sum, item) => sum + (balances.get(item.code) ?? 0), 0);
  const assetsMinor = total(["asset"]);
  const liabilitiesMinor = total(["liability"]);
  const equityMinor = total(["equity", "ownerDraw"]) + buildIncomeStatement(journals).profitMinor;
  return { assetsMinor, liabilitiesMinor, equityMinor, balanced: assetsMinor === liabilitiesMinor + equityMinor };
}

export function buildCashFlowSummary(journals: readonly Journal[], cashCodes: readonly string[]): { inflowMinor: number; outflowMinor: number; netMinor: number } {
  const cash = new Set(cashCodes);
  let inflowMinor = 0;
  let outflowMinor = 0;
  for (const journal of journals) if (journal.posted && journal.sourceEvent !== "owner_flow") for (const row of journal.lines) if (cash.has(row.accountCode)) {
    inflowMinor += row.debitMinor;
    outflowMinor += row.creditMinor;
  }
  return { inflowMinor, outflowMinor, netMinor: inflowMinor - outflowMinor };
}

export function lockedPeriodGuard(journalDate: string, lockedThrough: string | null): { allowed: boolean; reason?: string } {
  return lockedThrough && journalDate <= lockedThrough
    ? { allowed: false, reason: "Periode ini terkunci. Buka periode atau pilih tanggal lain." }
    : { allowed: true };
}

export function permissionFor(role: BusinessRole, action: string): boolean {
  if (role === "owner") return true;
  const ownerOnly = ["manage_team", "delete_business", "owner_flow", "manage_period", "manage_coa"];
  if (ownerOnly.includes(action)) return false;
  if (role === "admin") return true;
  if (role === "accountant") return !["manage_team", "delete_business", "owner_flow"].includes(action);
  if (role === "staff") return ["view_sales", "create_sale", "create_expense", "view_dashboard_limited"].includes(action);
  return action.startsWith("view_");
}

export function ownerFlow(amountMinor: number, direction: "contribution" | "withdrawal", date: string, id: string): { personal: { id: string; kind: "owner_flow"; amountMinor: number; date: string }; business: Journal } {
  checkedAmount(amountMinor);
  const business = postFromEvent({ kind: direction === "contribution" ? "owner_contribution" : "owner_withdrawal", id: `${id}:biz`, date, amountMinor });
  return { personal: { id: `${id}:personal`, kind: "owner_flow", amountMinor, date }, business };
}

export function postMovedTransaction(input: { id: string; date: string; type: "income" | "expense"; amountMinor: number; merchant: string }): Journal {
  checkedAmount(input.amountMinor);
  const lines = input.type === "expense"
    ? [line("expense", "debit", input.amountMinor), line("ownerPayable", "credit", input.amountMinor)]
    : [line("ownerReceivable", "debit", input.amountMinor), line("revenue", "credit", input.amountMinor)];
  const journal: Journal = { id: input.id, date: input.date, memo: `Pindahan Pribadi · ${input.merchant}`, sourceEvent: "moved_personal_transaction", posted: true, lines };
  if (!validateJournal(journal).valid) throw new Error("Jurnal pindahan belum seimbang.");
  return journal;
}

export function moveTransaction(input: { id: string; date: string; amountMinor: number; categoryId: string | null; targetWorkspaceId: string }): { sourceId: string; target: { id: string; date: string; amountMinor: number; categoryId: string | null; workspaceId: string; status: "draft" } } {
  checkedAmount(input.amountMinor);
  if (!input.targetWorkspaceId || !/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw new Error("Tujuan bisnis dan tanggal lokal wajib valid.");
  return { sourceId: input.id, target: { id: `${input.id}:moved`, date: input.date, amountMinor: input.amountMinor, categoryId: input.categoryId, workspaceId: input.targetWorkspaceId, status: "draft" } };
}
