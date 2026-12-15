export type WorkbookStatus = "fresh" | "syncing" | "stale" | "attention" | "disconnected" | "expired" | "conflict";
export type Permission = "read" | "approval";
export type CopilotScenario = "fill" | "overwrite" | "compare" | "profit" | "link" | "structure" | "permission" | "conflict";

export interface WorkbookTab { id: string; name: string; rows: string[][] }
export interface WorkbookFixture { id: string; name: string; provider: "Excel" | "Google Sheets"; owner: string; changed: { id: string; en: string }; tabs: WorkbookTab[] }
export interface WorkbookConnection { workbookId: string; permission: Permission; status: WorkbookStatus; connectedAt: string }
export interface WorkbookLink { id: string; workbookId: string; dataset: string; tabId: string; range: string; frequency: "manual" | "daily" | "transaction"; status: WorkbookStatus }
export interface CellChange { address: string; label: string; before: string; after: string; source: string; overwrite?: boolean }
export interface CopilotState { connections: WorkbookConnection[]; links: WorkbookLink[]; applied: CellChange[]; undone: boolean; hiddenOnboarding: boolean; defaultPermission?: Permission }

const monthRows = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const idr = (value: number) => new Intl.NumberFormat("id-ID").format(value);
const makeRows = (values: Array<[string, number]>) => [["Akun", "Target", "Realisasi", "Selisih"], ...values.map(([name, target]) => [name, idr(target), "—", "—"] )];

export const workbookFixtures: WorkbookFixture[] = [
  { id: "budget-2026", name: "Anggaran 2026", provider: "Excel", owner: "Nabil Khairi", changed: { id: "2 hari lalu", en: "2 days ago" }, tabs: [
    { id: "budget", name: "Anggaran", rows: makeRows([["Penjualan", 30000000], ["Biaya operasional", 6000000], ["Gaji", 9500000], ["Pemasaran", 2500000]]) },
    { id: "actuals", name: "Realisasi", rows: makeRows([["Penjualan", 30000000], ["Biaya operasional", 6000000], ["Gaji", 9500000], ["Pemasaran", 2500000]]) },
    { id: "notes", name: "Catatan", rows: [["Periode", "Catatan"], ...monthRows.map((month) => [month, "Tinjau bersama tim"])] },
  ] },
  { id: "monthly-report", name: "Laporan Bulanan", provider: "Excel", owner: "Tim keuangan", changed: { id: "kemarin", en: "yesterday" }, tabs: [
    { id: "summary", name: "Ringkasan", rows: makeRows([["Pendapatan", 0], ["Beban", 0], ["Laba bersih", 0]]) },
    { id: "cash-flow", name: "Arus Kas", rows: [["Bulan", "Masuk", "Keluar", "Saldo"], ...monthRows.map((month) => [month, "—", "—", "—"])] },
  ] },
  { id: "sales-target", name: "Target Penjualan", provider: "Google Sheets", owner: "Nabil Khairi", changed: { id: "5 hari lalu", en: "5 days ago" }, tabs: [
    { id: "targets", name: "Target", rows: makeRows([["Penjualan", 28500000], ["Produk", 17000000], ["Jasa", 11500000]]) },
  ] },
];

export const denseWorkbookFixture: WorkbookFixture = {
  ...workbookFixtures[0]!,
  id: "dense-workbook",
  name: "Rencana Keuangan Bulanan dengan Nama Berkas yang Panjang hingga Enam Puluh Karakter",
  tabs: Array.from({ length: 40 }, (_unused, tabIndex) => ({
    id: `tab-${tabIndex + 1}`,
    name: `Tab ${String(tabIndex + 1).padStart(2, "0")}`,
    rows: Array.from({ length: 200 }, (_row, rowIndex) => [
      `Akun ${rowIndex + 1}`,
      idr(100000 + rowIndex * 1000),
      idr(95000 + rowIndex * 850),
      idr(5000 + rowIndex * 150),
      monthRows[rowIndex % monthRows.length] ?? "Des",
    ]),
  })),
};

const fillChanges: CellChange[] = [
    { address: "C2", label: "Penjualan", before: "—", after: "28.700.000", source: "Jurnal 4-1000" },
    { address: "C3", label: "Biaya operasional", before: "—", after: "4.725.000", source: "Jurnal 5-1000" },
    { address: "C4", label: "Gaji", before: "—", after: "9.500.000", source: "Jurnal 5-2000" },
    { address: "C5", label: "Pemasaran", before: "—", after: "2.180.000", source: "Jurnal 5-3000" },
    ...monthRows.slice(0, 8).map((month, index) => ({ address: `C${index + 6}`, label: `Realisasi ${month}`, before: "—", after: idr(1000000 + index * 250000), source: "Jurnal 4-1000" })),
  ];

export const scenarioChanges: Record<"fill" | "overwrite", CellChange[]> = {
  fill: fillChanges,
  overwrite: [
    { address: "C2", label: "Penjualan", before: "27.900.000", after: "28.700.000", source: "Jurnal 4-1000", overwrite: true },
    { address: "C3", label: "Biaya operasional", before: "4.600.000", after: "4.725.000", source: "Jurnal 5-1000", overwrite: true },
    { address: "C4", label: "Gaji", before: "9.500.000", after: "9.500.000", source: "Jurnal 5-2000", overwrite: true },
    ...fillChanges.slice(3, 12),
  ],
};

export const initialCopilotState = (): CopilotState => ({ connections: [], links: [], applied: [], undone: false, hiddenOnboarding: false, defaultPermission: "read" });
export const COPILOT_STORAGE_KEY = "flowt:copilot:v1";
export const FIXTURE_TODAY = "2026-12-15";

export function workbookById(id: string): WorkbookFixture | undefined {
  return workbookFixtures.find((workbook) => workbook.id === id);
}

export function changesForScenario(scenario: CopilotScenario): CellChange[] {
  if (scenario === "overwrite") return scenarioChanges.overwrite;
  if (scenario === "fill") return scenarioChanges.fill;
  return [];
}
