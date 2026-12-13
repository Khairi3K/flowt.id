import { postFromEvent } from "@/domain/business/accounting";
import type {
  BusinessAccount,
  BusinessDataset,
  BusinessEvent,
  BusinessWorkspace,
} from "@/domain/business/types";

function shiftDate(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function monthDate(today: string, monthsBack: number, day = 4): string {
  const date = new Date(`${today.slice(0, 7)}-01T00:00:00.000Z`);
  date.setUTCMonth(date.getUTCMonth() - monthsBack);
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const lastDay = new Date(Date.UTC(yyyy, date.getUTCMonth() + 1, 0)).getUTCDate();
  return `${yyyy}-${mm}-${String(Math.min(day, lastDay)).padStart(2, "0")}`;
}

const kopiWorkspace: BusinessWorkspace = {
  id: "biz-kopi-senja",
  type: "business",
  name: "Kopi Senja",
  createdAt: "2026-06-01T00:00:00.000Z",
  profile: { name: "Kopi Senja", entity: "perorangan", industry: "fnb", isPkp: false, fiscalYearStartMonth: 1, mode: "simple", invoicePrefix: "KS", defaultPaymentDays: 14 },
};

const studioWorkspace: BusinessWorkspace = {
  id: "biz-studio-lentera",
  type: "business",
  name: "Studio Lentera",
  createdAt: "2026-06-01T00:00:00.000Z",
  profile: { name: "Studio Lentera", entity: "CV", industry: "jasa", isPkp: true, fiscalYearStartMonth: 1, mode: "accounting", invoicePrefix: "SL", defaultPaymentDays: 30 },
};

function accounts(): BusinessAccount[] {
  return [
    { id: "cash-main", code: "1-1000", name: "Kas Utama", type: "asset", openingBalanceMinor: 0 },
    { id: "cash-bank", code: "1-1001", name: "Bank Usaha", type: "asset", openingBalanceMinor: 0 },
    { id: "receivable", code: "1-1100", name: "Piutang Usaha", type: "asset", openingBalanceMinor: 0 },
    { id: "inventory", code: "1-1200", name: "Persediaan", type: "asset", openingBalanceMinor: 0 },
    { id: "input-vat", code: "1-2100", name: "PPN Masukan", type: "asset", openingBalanceMinor: 0 },
    { id: "payable", code: "2-1000", name: "Utang Usaha", type: "liability", openingBalanceMinor: 0 },
    { id: "output-vat", code: "2-2100", name: "PPN Keluaran", type: "liability", openingBalanceMinor: 0 },
    { id: "equity", code: "3-1000", name: "Modal Pemilik", type: "equity", openingBalanceMinor: 0 },
    { id: "draw", code: "3-2000", name: "Prive", type: "ownerDraw", openingBalanceMinor: 0 },
    { id: "revenue", code: "4-1000", name: "Pendapatan Jasa/Usaha", type: "revenue", openingBalanceMinor: 0 },
    { id: "expense", code: "6-1000", name: "Beban Operasional", type: "expense", openingBalanceMinor: 0 },
    { id: "bank-fee", code: "6-6100", name: "Beban Admin Bank", type: "expense", openingBalanceMinor: 0 },
  ];
}

function generateEvents(workspace: BusinessWorkspace, today: string): BusinessEvent[] {
  const rows: BusinessEvent[] = [
    { kind: "owner_contribution", id: `${workspace.id}:opening`, date: monthDate(today, 5, 1), amountMinor: 5_000_000 },
  ];
  for (let monthsBack = 5; monthsBack >= 0; monthsBack -= 1) {
    const date = monthDate(today, monthsBack, 4);
    const prefix = `${workspace.id}:${date.slice(0, 7)}`;
    rows.push({ kind: "cash_sale", id: `${prefix}:sale`, date, amountMinor: workspace.id === kopiWorkspace.id ? 2_400_000 : 1_600_000 });
    rows.push({ kind: "cash_expense", id: `${prefix}:expense`, date: shiftDate(date, 2), amountMinor: workspace.id === kopiWorkspace.id ? 1_350_000 : 780_000 });
    if (workspace.id === studioWorkspace.id) {
      const withVat = monthsBack % 2 === 0;
      const total = 3_360_000;
      rows.push({ kind: "sales_invoice", id: `${prefix}:invoice`, date, amountMinor: total, taxMinor: withVat ? 360_000 : 0 });
      if (monthsBack > 1) rows.push({ kind: "invoice_payment", id: `${prefix}:payment`, date: shiftDate(date, 8), amountMinor: monthsBack === 4 ? 1_000_000 : total });
    }
  }
  if (workspace.id === kopiWorkspace.id) {
    rows.push({ kind: "owner_withdrawal", id: `${workspace.id}:draw`, date: monthDate(today, 1, 10), amountMinor: 300_000 });
  }
  return rows;
}

export function createDemoBusinessData(todayJakarta = new Date().toISOString().slice(0, 10)): BusinessDataset {
  const workspaces = [kopiWorkspace, studioWorkspace];
  const accountsByWorkspace: BusinessDataset["accountsByWorkspace"] = {};
  const journalsByWorkspace: BusinessDataset["journalsByWorkspace"] = {};
  const invoicesByWorkspace: BusinessDataset["invoicesByWorkspace"] = {};
  const billsByWorkspace: BusinessDataset["billsByWorkspace"] = {};
  const movedDraftsByWorkspace: NonNullable<BusinessDataset["movedDraftsByWorkspace"]> = {};
  const contactsByWorkspace: NonNullable<BusinessDataset["contactsByWorkspace"]> = {};
  const itemsByWorkspace: NonNullable<BusinessDataset["itemsByWorkspace"]> = {};
  for (const workspace of workspaces) {
    accountsByWorkspace[workspace.id] = accounts();
    journalsByWorkspace[workspace.id] = generateEvents(workspace, todayJakarta).map(postFromEvent);
    const d = shiftDate(todayJakarta, -5);
    const contact = workspace.id === kopiWorkspace.id ? "Pesanan Catering" : "PT Ruang Karya";
    invoicesByWorkspace[workspace.id] = [
      { id: `${workspace.id}:paid`, contactName: contact, issueDate: shiftDate(d, 2), dueDate: shiftDate(d, 16), totalMinor: 1_200_000, paidMinor: 1_200_000 },
      { id: `${workspace.id}:partial`, contactName: contact, issueDate: shiftDate(d, 7), dueDate: shiftDate(d, 21), totalMinor: 2_000_000, paidMinor: 700_000 },
      { id: `${workspace.id}:overdue`, contactName: contact, issueDate: shiftDate(todayJakarta, -100), dueDate: shiftDate(todayJakarta, -72), totalMinor: 2_500_000, paidMinor: 0 },
      { id: `${workspace.id}:sent`, contactName: contact, issueDate: shiftDate(todayJakarta, -1), dueDate: shiftDate(todayJakarta, 13), totalMinor: 850_000, paidMinor: 0 },
      { id: `${workspace.id}:draft`, contactName: "Draf pesanan", issueDate: todayJakarta, dueDate: shiftDate(todayJakarta, 14), totalMinor: 450_000, paidMinor: 0 },
    ];
    billsByWorkspace[workspace.id] = [
      { id: `${workspace.id}:bill-overdue`, contactName: "Pemasok Operasional", dueDate: shiftDate(todayJakarta, -9), totalMinor: 640_000, paidMinor: 150_000 },
      { id: `${workspace.id}:bill-current`, contactName: "PLN", dueDate: shiftDate(todayJakarta, 8), totalMinor: 430_000, paidMinor: 0 },
    ];
    movedDraftsByWorkspace[workspace.id] = [];
    contactsByWorkspace[workspace.id] = [
      { id: `${workspace.id}:customer`, name: workspace.id === kopiWorkspace.id ? "Pelanggan Catering" : "PT Ruang Karya", type: "customer", email: "", phone: "" },
      { id: `${workspace.id}:supplier`, name: "Pemasok Operasional", type: "supplier", email: "", phone: "" },
    ];
    itemsByWorkspace[workspace.id] = [
      { id: `${workspace.id}:service`, name: workspace.profile.industry === "fnb" ? "Paket katering" : "Jasa konsultasi", type: "service", priceMinor: 350_000, quantity: null },
      { id: `${workspace.id}:product`, name: "Bahan operasional", type: "product", priceMinor: 85_000, quantity: 24 },
    ];
  }
  return { workspaces, accountsByWorkspace, journalsByWorkspace, invoicesByWorkspace, billsByWorkspace, movedDraftsByWorkspace, contactsByWorkspace, itemsByWorkspace, activeWorkspaceId: null };
}
