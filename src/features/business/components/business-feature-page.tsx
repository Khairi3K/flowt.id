"use client";

import { Fragment, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowLeftRight, ArrowRight, BriefcaseBusiness, ChartNoAxesColumn, CircleAlert, Copy, FilePlus2, Landmark, List, Package, ReceiptText, UsersRound } from "lucide-react";
import { Page, Section } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select-field";
import { DateField } from "@/components/ui/date-field";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { ModelPicker } from "@/features/assistant/components/model-picker";
import { Robot } from "@/components/illustrations/robot";
import { EmptyIllustration } from "@/components/illustrations/empty-illustration";
import { Money } from "@/components/patterns/money";
import { ChatMessage } from "@/components/patterns/chat-message";
import { BusinessAmountInput, BusinessBillForm, BusinessInvoiceForm, BusinessQuickForm } from "@/features/business/components/business-forms";
import { AgingBar, Avatar, CashFlowChart, EmptyState, EntityIcon, StatusChip } from "./business-ui";
import { useBusinessWorkspace, useClearBusinessData, useConfirmBusinessMoveDraft, useCreateBusinessMoveDraft, useLoadBusinessDemo, useRecordOwnerFlow, useSaveBusinessDataset } from "@/data/repositories/business-hooks";
import { useRepositoryData } from "@/data/repositories/hooks";
import { applyPayment, buildAging, buildBalanceSheet, buildCashFlowSummary, buildIncomeStatement, buildTrialBalance, deriveInvoiceStatus, lockedPeriodGuard, permissionFor, postFromEvent, reverseJournal, validateJournal } from "@/domain/business/accounting";
import { formatMoney, formatMoneyAccounting, parseMoneyInput } from "@/lib/money";
import { formatLocalDate } from "@/lib/dates";
import { BusinessCopilotChat, LinkToSheetButton, WorkbookCenter, WorkbookDetailPage, WorkbookLinkDetail, WorkbookSettings } from "@/features/business/copilot/copilot-ui";

const businessPromptIcons = [UsersRound, ChartNoAxesColumn, ReceiptText, List] as const;
const journalSourceLabels: Record<string, { id: string; en: string }> = {
  sales_invoice: { id: "Penjualan dengan faktur", en: "Invoice sale" },
  invoice_payment: { id: "Pembayaran faktur", en: "Invoice payment" },
  cash_sale: { id: "Penjualan tunai", en: "Cash sale" },
  purchase_bill: { id: "Tagihan pembelian", en: "Purchase bill" },
  bill_payment: { id: "Pembayaran tagihan", en: "Bill payment" },
  cash_expense: { id: "Biaya usaha", en: "Business expense" },
  owner_contribution: { id: "Setoran modal", en: "Owner contribution" },
  owner_withdrawal: { id: "Prive", en: "Owner withdrawal" },
  cash_transfer: { id: "Pindah dana", en: "Cash transfer" },
  bank_fee: { id: "Biaya bank", en: "Bank fee" },
  reversal: { id: "Jurnal pembalik", en: "Reversal journal" },
  moved_personal_transaction: { id: "Pindahan dari Pribadi", en: "Moved from Personal" },
};

function businessJournalLabel(memo: string, sourceEvent: string, locale: "id" | "en") {
  return memo === sourceEvent ? journalSourceLabels[sourceEvent]?.[locale] ?? memo : memo;
}
import { canUsePlanFeature } from "@/domain/plan";
import type { FlowtModelId } from "@/features/assistant/models";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t, type BusinessMessageKey } from "@/i18n/business";
import { businessMenuCopy, type BusinessMenuKey } from "@/i18n/business-menu";
import type { BusinessBill, BusinessInvoice, BusinessItem, BusinessMode, BusinessRole, Journal } from "@/domain/business/types";

const moreLinks: { key: BusinessMessageKey; path: string; Icon: typeof ReceiptText; accounting?: boolean }[] = [
  { key: "cashBank", path: "/cash", Icon: Landmark }, { key: "contacts", path: "/contacts", Icon: UsersRound }, { key: "moveTransaction", path: "/move", Icon: ArrowLeftRight },
  { key: "items", path: "/items", Icon: Package }, { key: "journal", path: "/accounting/journal", Icon: ReceiptText, accounting: true },
  { key: "chartOfAccounts", path: "/accounting/coa", Icon: BriefcaseBusiness, accounting: true }, { key: "periods", path: "/accounting/periods", Icon: CircleAlert, accounting: true },
  { key: "tax", path: "/tax", Icon: FilePlus2 }, { key: "ownerFlow", path: "/owner-flow", Icon: ArrowLeftRight }, { key: "assistant", path: "/ai", Icon: CircleAlert },
  { key: "team", path: "/team", Icon: UsersRound }, { key: "settings", path: "/settings", Icon: BriefcaseBusiness },
];

function amountRemaining(item: { totalMinor: number; paidMinor: number }): number {
  return item.totalMinor - item.paidMinor;
}

function statusKey(status: ReturnType<typeof deriveInvoiceStatus>): BusinessMessageKey {
  return status === "terkirim" ? "sent" : status === "sebagian" ? "partial" : status === "terlambat" ? "overdue" : status === "lunas" ? "paid" : status === "batal" ? "cancelled" : "draft";
}

function BusinessSettings({ workspaceId }: { workspaceId: string }) {
  const router = useRouter();
  const locale = useLocale();
  const query = useBusinessWorkspace(workspaceId);
  const save = useSaveBusinessDataset();
  const loadDemo = useLoadBusinessDemo();
  const clearData = useClearBusinessData();
  const [status, setStatus] = useState("");
  const [mode, setMode] = useState<BusinessMode>(query.data?.workspace.profile.mode ?? "simple");
  const [lockedThrough, setLockedThrough] = useState(query.data?.workspace.profile.lockedThrough ?? "");
  async function load() {
    await loadDemo.mutateAsync();
    setStatus(t(locale, "demoLoaded"));
  }
  async function clear() {
    const message = locale === "id" ? "Kosongkan seluruh data bisnis di perangkat ini?" : "Clear all business data on this device?";
    if (!window.confirm(message)) return;
    await clearData.mutateAsync();
    router.replace("/home");
  }
  async function saveBusinessSettings() {
    if (!query.data) return;
    const data = structuredClone(query.data.dataset);
    const workspace = data.workspaces.find((item) => item.id === workspaceId);
    if (!workspace) return;
    workspace.profile = { ...workspace.profile, mode, lockedThrough: lockedThrough || null };
    try {
      await save.mutateAsync(data);
      setStatus(locale === "id" ? "Pengaturan bisnis disimpan." : "Business settings saved.");
    } catch {
      setStatus(locale === "id" ? "Pengaturan belum tersimpan. Coba lagi." : "Settings were not saved. Try again.");
    }
  }
  return <div data-business-data-mode="sample" className="grid gap-4">
    <Card><p className="text-body-sm text-muted">{t(locale, "estimate")}</p>
      <div className="mt-4 grid max-w-lg gap-4">
        <div className="grid gap-2"><span className="text-body-sm font-title">{t(locale, "mode")}</span><div role="group" aria-label={t(locale, "mode")} className="grid grid-cols-2 gap-2">{(["simple", "accounting"] as const).map((value) => <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)} className="min-h-control-md rounded-control border border-line px-3 text-body-sm font-title aria-pressed:border-primary aria-pressed:bg-surface-tint aria-pressed:text-primary">{t(locale, value === "simple" ? "simpleMode" : "accountingMode")}</button>)}</div></div>
        {mode === "accounting" && <DateField label={t(locale, "lockedThrough")} value={lockedThrough} allowFuture onChange={(event) => setLockedThrough(event.target.value)} />}
        <Button onClick={() => void saveBusinessSettings()} loading={save.isPending}>{t(locale, "switchMode")}</Button>
      </div>
    </Card>
    <Card><h2 className="text-title font-title">{t(locale, "loadDemo")}</h2><div className="mt-3 flex flex-wrap gap-3"><Button onClick={() => void load()} loading={loadDemo.isPending}>{t(locale, "loadDemo")}</Button><Button variant="outline" onClick={() => void clear()} loading={clearData.isPending}>{t(locale, "clearDemo")}</Button></div>{status && <p role="status" className="mt-3 text-body-sm text-success">{status}</p>}</Card>
    <WorkbookSettings workspaceId={workspaceId} />
    <Link className="text-body-sm text-primary underline-offset-4 hover:underline" href={`/biz/${workspaceId}/plan`}>{t(locale, "plan")}</Link>
  </div>;
}

type BusinessListFilter = "all" | "open" | "overdue" | "paid";

function ListFilterChips({ label, selected, options, onChange }: { label: string; selected: BusinessListFilter; options: readonly { value: BusinessListFilter; label: string; count: number }[]; onChange: (value: BusinessListFilter) => void }) {
  return <div className="biz-list-filters" role="group" aria-label={label}>{options.map((option) => <button className="biz-list-filter" type="button" key={option.value} aria-pressed={selected === option.value} onClick={() => onChange(option.value)}><span>{option.label}</span><span className="biz-list-filter__count">{option.count}</span></button>)}</div>;
}

function ListGroups({ groups, children }: { groups: readonly { key: string; label: string; count: number }[]; children: (key: string) => ReactNode }) {
  return <div className="biz-list-groups">{groups.map((group) => <section key={group.key} aria-label={group.label} className="biz-list-group"><h2>{group.label}<span>{group.count}</span></h2>{children(group.key)}</section>)}</div>;
}

function BusinessListSummary({ locale, amountMinor, openLabel, overdueCount, overdueLabel, paidCount, paidLabel }: { locale: "id" | "en"; amountMinor: number; openLabel: string; overdueCount: number; overdueLabel: string; paidCount: number; paidLabel: string }) {
  return <section className="biz-invoice-summary" aria-label={locale === "id" ? "Ringkasan tagihan" : "Receivables summary"}>
    <div><span>{openLabel}</span><strong><Money amountMinor={amountMinor} size="body-sm" /></strong></div>
    <div><span>{overdueLabel}</span><strong>{overdueCount}</strong></div>
    <div><span>{paidLabel}</span><strong>{paidCount}</strong></div>
  </section>;
}

function InvoiceList({ workspaceId }: { workspaceId: string }) {
  const locale = useLocale();
  const query = useBusinessWorkspace(workspaceId);
  const [filter, setFilter] = useState<BusinessListFilter>("all");
  const [search, setSearch] = useState("");
  if (query.isPending) return <Card aria-busy="true"><p className="animate-pulse text-body-sm text-muted">{locale === "id" ? "Memuat…" : "Loading…"}</p></Card>;
  if (query.isError || !query.data) return <Card><p role="alert" className="text-body-sm text-danger">{locale === "id" ? "Faktur belum dapat dimuat." : "Could not load invoices."}</p><Button className="mt-3" variant="outline" onClick={() => void query.refetch()}>{locale === "id" ? "Coba lagi" : "Try again"}</Button></Card>;
  const invoices = query.data.dataset.invoicesByWorkspace[workspaceId] ?? [];
  if (invoices.length === 0) return <EmptyState illustration="receipt" title={locale === "id" ? "Belum ada faktur" : "No invoices yet"} description={locale === "id" ? "Buat faktur pertama untuk mencatat penjualan yang belum dibayar." : "Create your first invoice to track an unpaid sale."} action={<Button asChild><Link href={`/biz/${workspaceId}/sales/new`}>{t(locale, "salesNew")}</Link></Button>} />;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const statusOf = (invoice: BusinessInvoice) => deriveInvoiceStatus(invoice, today, invoice.sent ?? true);
  const openInvoices = invoices.filter((invoice) => !["lunas", "batal"].includes(statusOf(invoice)));
  const overdueInvoices = invoices.filter((invoice) => statusOf(invoice) === "terlambat");
  const paidInvoices = invoices.filter((invoice) => statusOf(invoice) === "lunas");
  const counts: Record<BusinessListFilter, number> = { all: invoices.length, open: openInvoices.length, overdue: overdueInvoices.length, paid: paidInvoices.length };
  const options = [
    { value: "all", label: locale === "id" ? "Semua" : "All" },
    { value: "open", label: locale === "id" ? "Belum dibayar" : "Unpaid" },
    { value: "overdue", label: t(locale, "overdue") },
    { value: "paid", label: t(locale, "paid") },
  ] as const;
  const selected = filter === "all" ? invoices : filter === "open" ? openInvoices : filter === "overdue" ? overdueInvoices : paidInvoices;
  const matching = selected.filter((invoice) => invoice.contactName.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())).toSorted((a, b) => a.dueDate.localeCompare(b.dueDate));
  const groups = [
    { key: "overdue", label: locale === "id" ? "Terlambat" : "Overdue", rows: matching.filter((invoice) => statusOf(invoice) === "terlambat") },
    { key: "upcoming", label: locale === "id" ? "Belum jatuh tempo" : "Not yet due", rows: matching.filter((invoice) => !["terlambat", "lunas", "batal"].includes(statusOf(invoice))) },
    { key: "paid", label: locale === "id" ? "Lunas" : "Paid", rows: matching.filter((invoice) => statusOf(invoice) === "lunas") },
  ].filter((group) => group.rows.length > 0);
  return <div className="grid gap-4">
    <BusinessListSummary locale={locale} amountMinor={openInvoices.reduce((sum, invoice) => sum + amountRemaining(invoice), 0)} openLabel={t(locale, "receivable")} overdueCount={overdueInvoices.length} overdueLabel={t(locale, "overdueReceivables")} paidCount={paidInvoices.length} paidLabel={t(locale, "paid")} />
    <Input label={locale === "id" ? "Cari pelanggan" : "Search customers"} value={search} onChange={(event) => setSearch(event.target.value)} />
    <ListFilterChips label={locale === "id" ? "Filter faktur" : "Invoice filters"} selected={filter} options={options.map((option) => ({ ...option, count: counts[option.value] }))} onChange={setFilter} />
    {matching.length === 0 ? <EmptyState title={locale === "id" ? "Tidak ada faktur yang cocok" : "No matching invoices"} description={locale === "id" ? "Coba kata kunci lain atau hapus filter." : "Try another search or clear the filter."} action={<Button variant="outline" onClick={() => { setSearch(""); setFilter("all"); }}>{locale === "id" ? "Hapus filter" : "Clear filters"}</Button>} /> : <ListGroups groups={groups.map(({ key, label, rows }) => ({ key, label, count: rows.length }))}>{(groupKey) => {
      const group = groups.find((item) => item.key === groupKey);
      return <ul className="biz-list-card">{group?.rows.map((invoice) => {
        const status = statusOf(invoice);
        const chipStatus = status === "terlambat" ? "overdue" : status === "lunas" ? "paid" : status === "draft" ? "draft" : status === "sebagian" || status === "terkirim" ? "sent" : "due";
        return <li key={invoice.id}><Link href={`/biz/${workspaceId}/sales/${invoice.id}`} className="biz-list-row"><EntityIcon kind="invoice" /><span className="biz-list-row__main"><strong title={invoice.contactName}>{invoice.contactName}</strong><small>{locale === "id" ? "Jatuh tempo" : "Due"} · {formatLocalDate(invoice.dueDate, "d MMM yyyy", locale)}</small></span><span className="biz-list-row__amount">{status !== "lunas" && <strong><Money amountMinor={amountRemaining(invoice)} size="body-sm" /></strong>}<StatusChip status={chipStatus} /></span></Link></li>;
      })}</ul>;
    }}</ListGroups>}
  </div>;
}

function InvoiceDetail({ workspaceId, invoiceId }: { workspaceId: string; invoiceId: string }) {
  const locale = useLocale();
  const query = useBusinessWorkspace(workspaceId);
  const save = useSaveBusinessDataset();
  const [paymentInput, setPaymentInput] = useState("");
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  if (!query.data) return <Card><p className="text-body-sm text-muted">{t(locale, "noRecords")}</p></Card>;
  const invoice = (query.data.dataset.invoicesByWorkspace[workspaceId] ?? []).find((item) => item.id === invoiceId);
  if (!invoice) return <Card><p className="text-body-sm text-muted">{t(locale, "noRecords")}</p></Card>;
  const status = deriveInvoiceStatus(invoice, new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()), invoice.sent ?? true);
  const remaining = amountRemaining(invoice);

  async function sendInvoice() {
    const data = structuredClone(query.data!.dataset);
    const invoices = data.invoicesByWorkspace[workspaceId] ?? [];
    const index = invoices.findIndex((item) => item.id === invoiceId);
    const row = invoices[index];
    if (!row) return;
    const period = lockedPeriodGuard(row.issueDate, query.data!.workspace.profile.lockedThrough ?? null);
    if (!period.allowed) { setError(t(locale, "lockedReason")); return; }
    const sentInvoice: BusinessInvoice = { ...row, sent: true };
    invoices[index] = sentInvoice;
    data.journalsByWorkspace[workspaceId] = [...(data.journalsByWorkspace[workspaceId] ?? []), postFromEvent({ kind: "sales_invoice", id: `${invoiceId}:posted`, date: row.issueDate, amountMinor: row.totalMinor })];
    data.invoicesByWorkspace[workspaceId] = invoices;
    try { await save.mutateAsync(data); setError(""); setStatusMessage(locale === "id" ? "Faktur berhasil diterbitkan." : "Invoice issued."); } catch { setStatusMessage(""); setError(locale === "id" ? "Faktur belum dapat diterbitkan." : "Could not issue this invoice."); }
  }

  async function applyInvoicePayment() {
    const amountMinor = parseMoneyInput(paymentInput, "IDR");
    if (amountMinor === null || amountMinor <= 0) { setError(locale === "id" ? "Masukkan pembayaran yang valid." : "Enter a valid payment amount."); return; }
    try {
      applyPayment(remaining, amountMinor);
      const data = structuredClone(query.data!.dataset);
      const paymentDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
      const period = lockedPeriodGuard(paymentDate, query.data!.workspace.profile.lockedThrough ?? null);
      if (!period.allowed) { setError(t(locale, "lockedReason")); return; }
      const invoices = data.invoicesByWorkspace[workspaceId] ?? [];
      const index = invoices.findIndex((item) => item.id === invoiceId);
      const row = invoices[index];
      if (!row) return;
      invoices[index] = { ...row, paidMinor: row.paidMinor + amountMinor };
      data.invoicesByWorkspace[workspaceId] = invoices;
      data.journalsByWorkspace[workspaceId] = [...(data.journalsByWorkspace[workspaceId] ?? []), postFromEvent({ kind: "invoice_payment", id: `${invoiceId}:payment:${crypto.randomUUID()}`, date: paymentDate, amountMinor })];
      await save.mutateAsync(data);
      setPaymentInput("");
      setError("");
      setStatusMessage(locale === "id" ? "Pembayaran faktur berhasil dicatat." : "Invoice payment recorded.");
    } catch { setStatusMessage(""); setError(locale === "id" ? "Pembayaran melebihi sisa faktur." : "Payment exceeds the open invoice balance."); }
  }

  return <div className="grid gap-4"><Card className="grid gap-3"><p className="text-body-sm text-muted">{t(locale, "contact")}</p><h2 className="text-h2 font-h2">{invoice.contactName}</h2><p>{t(locale, statusKey(status))}</p><p className="text-title font-title tabular-nums"><Money amountMinor={invoice.totalMinor} size="title" /></p><p className="text-body-sm text-muted">{t(locale, "receivable")}: <Money amountMinor={remaining} size="body-sm" /> · {t(locale, "dueDate")}: {formatLocalDate(invoice.dueDate, "d MMM yyyy", locale)}</p>
    {invoice.sent === false ? <Button onClick={() => void sendInvoice()} loading={save.isPending}>{locale === "id" ? "Terbitkan faktur" : "Issue invoice"}</Button> : <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"><BusinessAmountInput locale={locale} value={paymentInput} onChange={(value) => { setPaymentInput(value); setStatusMessage(""); }} /><Button variant="outline" onClick={() => void applyInvoicePayment()} loading={save.isPending}>{t(locale, "paymentNew")}</Button></div>}
    {statusMessage && <p role="status" className="text-body-sm text-success">{statusMessage}</p>}{error && <p role="alert" className="text-body-sm text-danger">{error}</p>}
    </Card><Card><details><summary className="min-h-control-md cursor-pointer font-title">{locale === "id" ? "Detail akuntansi" : "Accounting details"}</summary><p className="mt-3 text-body-sm text-muted">{locale === "id" ? "Jurnal terbentuk saat faktur diterbitkan." : "The journal is posted when the invoice is issued."}</p></details></Card></div>;
}

function BillList({ workspaceId }: { workspaceId: string }) {
  const locale = useLocale();
  const query = useBusinessWorkspace(workspaceId);
  const save = useSaveBusinessDataset();
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<BusinessListFilter>("all");
  const [search, setSearch] = useState("");
  if (query.isPending) return <Card aria-busy="true"><p className="animate-pulse text-body-sm text-muted">{locale === "id" ? "Memuat tagihan…" : "Loading bills…"}</p></Card>;
  if (query.isError || !query.data) return <Card><p role="alert" className="text-body-sm text-danger">{locale === "id" ? "Tagihan belum dapat dimuat." : "Could not load bills."}</p><Button className="mt-3" variant="outline" onClick={() => void query.refetch()}>{locale === "id" ? "Coba lagi" : "Try again"}</Button></Card>;
  const bills: BusinessBill[] = query.data?.dataset.billsByWorkspace[workspaceId] ?? [];
  if (bills.length === 0) return <EmptyState illustration="receipt" title={locale === "id" ? "Belum ada tagihan" : "No bills yet"} description={locale === "id" ? "Catat biaya usaha atau buat tagihan pembelian pertama." : "Record a business expense or create your first purchase bill."} action={<Button asChild><Link href={`/biz/${workspaceId}/purchases/new`}>{t(locale, "expenseNew")}</Link></Button>} />;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const openBills = bills.filter((bill) => amountRemaining(bill) > 0);
  const overdueBills = openBills.filter((bill) => bill.dueDate < today);
  const paidBills = bills.filter((bill) => amountRemaining(bill) <= 0);
  const counts: Record<BusinessListFilter, number> = { all: bills.length, open: openBills.length, overdue: overdueBills.length, paid: paidBills.length };
  const options = [
    { value: "all", label: locale === "id" ? "Semua" : "All" },
    { value: "open", label: locale === "id" ? "Belum dibayar" : "Unpaid" },
    { value: "overdue", label: t(locale, "overdue") },
    { value: "paid", label: t(locale, "paid") },
  ] as const;
  async function payBill(bill: BusinessBill) {
    if (!query.data) return;
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    if (!lockedPeriodGuard(date, query.data.workspace.profile.lockedThrough ?? null).allowed) { setError(t(locale, "lockedReason")); return; }
    const amountMinor = amountRemaining(bill);
    if (amountMinor <= 0) return;
    const data = structuredClone(query.data.dataset);
    data.billsByWorkspace[workspaceId] = (data.billsByWorkspace[workspaceId] ?? []).map((row) => row.id === bill.id ? { ...row, paidMinor: row.totalMinor } : row);
    data.journalsByWorkspace[workspaceId] = [...(data.journalsByWorkspace[workspaceId] ?? []), postFromEvent({ kind: "bill_payment", id: `${bill.id}:payment:${crypto.randomUUID()}`, date, amountMinor })];
    try { await save.mutateAsync(data); setError(""); } catch { setError(locale === "id" ? "Pembayaran tagihan belum tersimpan." : "Could not save this bill payment."); }
  }
  const selected = filter === "all" ? bills : filter === "open" ? openBills : filter === "overdue" ? overdueBills : paidBills;
  const matching = selected.filter((bill) => bill.contactName.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())).toSorted((a, b) => a.dueDate.localeCompare(b.dueDate));
  const groups = [
    { key: "overdue", label: locale === "id" ? "Terlambat" : "Overdue", rows: matching.filter((bill) => bill.dueDate < today && amountRemaining(bill) > 0) },
    { key: "upcoming", label: locale === "id" ? "Belum jatuh tempo" : "Not yet due", rows: matching.filter((bill) => bill.dueDate >= today && amountRemaining(bill) > 0) },
    { key: "paid", label: locale === "id" ? "Lunas" : "Paid", rows: matching.filter((bill) => amountRemaining(bill) <= 0) },
  ].filter((group) => group.rows.length > 0);
  return <div className="grid gap-4">
    <BusinessListSummary locale={locale} amountMinor={openBills.reduce((sum, bill) => sum + amountRemaining(bill), 0)} openLabel={t(locale, "payable")} overdueCount={overdueBills.length} overdueLabel={t(locale, "overdueBills")} paidCount={paidBills.length} paidLabel={t(locale, "paid")} />
    <Input label={locale === "id" ? "Cari pemasok" : "Search suppliers"} value={search} onChange={(event) => setSearch(event.target.value)} />
    <ListFilterChips label={locale === "id" ? "Filter tagihan" : "Bill filters"} selected={filter} options={options.map((option) => ({ ...option, count: counts[option.value] }))} onChange={setFilter} />
    {matching.length === 0 ? <EmptyState title={locale === "id" ? "Tidak ada tagihan yang cocok" : "No matching bills"} description={locale === "id" ? "Coba kata kunci lain atau hapus filter." : "Try another search or clear the filter."} action={<Button variant="outline" onClick={() => { setSearch(""); setFilter("all"); }}>{locale === "id" ? "Hapus filter" : "Clear filters"}</Button>} /> : <ListGroups groups={groups.map(({ key, label, rows }) => ({ key, label, count: rows.length }))}>{(groupKey) => {
      const group = groups.find((item) => item.key === groupKey);
      return <ul className="biz-list-card">{group?.rows.map((bill) => <li key={bill.id} className="biz-bill-row"><EntityIcon kind="bill" /><span className="biz-list-row__main"><strong title={bill.contactName}>{bill.contactName}</strong><small>{locale === "id" ? "Jatuh tempo" : "Due"} · {formatLocalDate(bill.dueDate, "d MMM yyyy", locale)}</small></span><span className="biz-list-row__amount"><strong><Money amountMinor={amountRemaining(bill)} size="body-sm" /></strong><StatusChip status={amountRemaining(bill) <= 0 ? "paid" : bill.dueDate < today ? "overdue" : "due"} /></span>{amountRemaining(bill) > 0 && <Button size="sm" variant="outline" onClick={() => void payBill(bill)} loading={save.isPending}>{locale === "id" ? "Bayar" : "Pay"}</Button>}</li>)}</ul>;
    }}</ListGroups>}
    {error && <p role="alert" className="text-body-sm text-danger">{error}</p>}
  </div>;
}

function BusinessReports({ workspaceId, dataset }: { workspaceId: string; dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"] }) {
  const locale = useLocale();
  const [periodOffset, setPeriodOffset] = useState(0);
  const journals = dataset.journalsByWorkspace[workspaceId] ?? [];
  const accounts = dataset.accountsByWorkspace[workspaceId] ?? [];
  const invoices = dataset.invoicesByWorkspace[workspaceId] ?? [];
  const profit = buildIncomeStatement(journals);
  const position = buildBalanceSheet(accounts, journals);
  const cashCodes = accounts.filter((account) => ["1-1000", "1-1001"].includes(account.code)).map((account) => account.code);
  const cashFlow = buildCashFlowSummary(journals, cashCodes);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const receivables = buildAging(invoices.map((invoice) => ({ dueDate: invoice.dueDate, openMinor: Math.max(0, invoice.totalMinor - invoice.paidMinor) })), today);
  const jakartaMonth = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit" }).format(new Date());
  const monthKey = (offset: number) => {
    const [year, month] = jakartaMonth.split("-").map(Number);
    const date = new Date(Date.UTC(year ?? 2026, (month ?? 1) - 1 + offset, 1));
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  };
  const months = Array.from({ length: 6 }, (_, index) => monthKey(index - 5));
  const monthlyFlow = months.map((month) => {
    const entries = journals.filter((journal) => journal.posted && journal.date.startsWith(month));
    const summary = buildCashFlowSummary(entries, cashCodes);
    return { label: new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", { month: "short", timeZone: "Asia/Jakarta" }).format(new Date(`${month}-01T12:00:00+07:00`)), inMinor: summary.inflowMinor, outMinor: summary.outflowMinor };
  });
  const monthProfit = (month: string) => buildIncomeStatement(journals.filter((journal) => journal.posted && journal.date.startsWith(month))).profitMinor;
  const selectedMonth = monthKey(periodOffset);
  const previousMonth = monthKey(periodOffset - 1);
  const currentMonthProfit = monthProfit(selectedMonth);
  const previousMonthProfit = monthProfit(previousMonth);
  const hasPreviousMonth = journals.some((journal) => journal.posted && journal.date.startsWith(previousMonth));
  const periodLabel = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", { month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(`${selectedMonth}-01T12:00:00+07:00`));
  const profitSparkline = months.map((month) => ({ label: new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", { month: "short", timeZone: "Asia/Jakarta" }).format(new Date(`${month}-01T12:00:00+07:00`)), value: monthProfit(month) }));
  const reports: { path: string; title: BusinessMessageKey; metric: string; value: string; detail: string }[] = [
    { path: "profit-loss", title: "reportProfit", metric: locale === "id" ? "Laba bersih" : "Net profit", value: formatMoneyAccounting(profit.profitMinor), detail: `${t(locale, "sales")}: ${formatMoneyAccounting(profit.revenueMinor)} · ${locale === "id" ? "Beban" : "Expenses"}: ${formatMoneyAccounting(profit.expenseMinor)}` },
    { path: "position", title: "reportPosition", metric: locale === "id" ? "Aset" : "Assets", value: formatMoneyAccounting(position.assetsMinor), detail: `${locale === "id" ? "Liabilitas" : "Liabilities"}: ${formatMoneyAccounting(position.liabilitiesMinor)} · ${locale === "id" ? "Ekuitas" : "Equity"}: ${formatMoneyAccounting(position.equityMinor)} · ${position.balanced ? (locale === "id" ? "Seimbang" : "Balanced") : (locale === "id" ? "Perlu ditinjau" : "Review required")}` },
    { path: "cash-flow", title: "reportCash", metric: locale === "id" ? "Arus kas bersih" : "Net cash flow", value: formatMoneyAccounting(cashFlow.netMinor), detail: `${locale === "id" ? "Masuk" : "In"}: ${formatMoneyAccounting(cashFlow.inflowMinor)} · ${locale === "id" ? "Keluar" : "Out"}: ${formatMoneyAccounting(cashFlow.outflowMinor)}` },
    { path: "receivable-aging", title: "reportReceivable", metric: t(locale, "receivable"), value: formatMoney(Object.values(receivables).reduce((sum, amount) => sum + amount, 0)), detail: locale === "id" ? "Saldo faktur yang belum dibayar" : "Open invoice balance" },
    { path: "expenses", title: "reportExpenses", metric: locale === "id" ? "Beban tercatat" : "Recorded expenses", value: formatMoney(profit.expenseMinor), detail: locale === "id" ? "Dari jurnal terposting" : "From posted journals" },
  ];
  return <div className="grid gap-5">
    <div className="biz-report-period" aria-label={locale === "id" ? "Periode laporan" : "Report period"}><button type="button" aria-label={locale === "id" ? "Periode sebelumnya" : "Previous period"} onClick={() => setPeriodOffset((current) => current - 1)}>‹</button><span>{periodLabel}</span><button type="button" aria-label={locale === "id" ? "Periode berikutnya" : "Next period"} disabled={periodOffset >= 0} onClick={() => setPeriodOffset((current) => Math.min(0, current + 1))}>›</button></div>
    <Card data-headline="business-net-profit"><p className="text-body-sm text-muted">{locale === "id" ? "Laba bersih periode ini" : "Net profit this period"}</p><p className="mt-2 text-title font-title tabular-nums">{formatMoneyAccounting(currentMonthProfit)}</p>{hasPreviousMonth && <p className="mt-2 text-caption text-muted">{locale === "id" ? "Bulan sebelumnya" : "Previous month"}: {formatMoneyAccounting(previousMonthProfit)}</p>}<div className="biz-report-sparkline" role="img" aria-label={profitSparkline.map((item) => `${item.label}: ${formatMoneyAccounting(item.value)}`).join("; ")}>{profitSparkline.map((item) => <span key={item.label} title={`${item.label}: ${formatMoneyAccounting(item.value)}`} style={{ height: `${Math.max(8, Math.min(100, Math.abs(item.value) / Math.max(1, ...profitSparkline.map((entry) => Math.abs(entry.value))) * 100))}%` }} />)}</div></Card>
    <Card><div className="biz-section-heading"><div className="biz-report-chart-heading"><h2>{locale === "id" ? "Arus kas" : "Cash flow"}</h2><small>{locale === "id" ? "6 bulan terakhir · IDR" : "Last 6 months · IDR"}</small></div><Link href={`/biz/${workspaceId}/reports/cash-flow`}>{locale === "id" ? "Lihat laporan" : "View report"}</Link></div><CashFlowChart data={monthlyFlow} summary={monthlyFlow.map((row) => `${row.label}: ${formatMoney(row.inMinor)} ${locale === "id" ? "masuk" : "in"}, ${formatMoney(row.outMinor)} ${locale === "id" ? "keluar" : "out"}`).join("; ")} locale={locale} /></Card>
    <section className="grid gap-3 sm:grid-cols-2" aria-label={locale === "id" ? "Daftar laporan" : "Report list"}>{reports.map((report) => <Link key={report.path} className="biz-report-card" href={`/biz/${workspaceId}/reports/${report.path}`}><span><strong>{t(locale, report.title)}</strong><small>{report.metric}</small></span><span className="biz-report-card__value tabular-nums">{report.value}</span><small className="biz-report-card__detail">{report.detail}</small></Link>)}</section>
  </div>;
}

function ReportBars({ items, locale }: { items: { label: string; amount: number }[]; locale: "id" | "en" }) {
  const max = Math.max(1, ...items.map((item) => item.amount));
  const accessibleLabel = items.length ? items.map((item) => `${item.label}: ${formatMoneyAccounting(item.amount)}`).join("; ") : t(locale, "reportNoChartData");
  return <div className="biz-report-bars" role="img" aria-label={accessibleLabel}>
    {items.map((item) => <div className="biz-report-bars__row" key={item.label}><span>{item.label}</span><div className="biz-report-bars__track"><span style={{ width: `${Math.max(item.amount > 0 ? 2 : 0, item.amount / max * 100)}%` }} /></div><strong>{formatMoneyAccounting(item.amount)}</strong></div>)}
    <p className="text-caption text-muted">{locale === "id" ? "Nilai dalam IDR" : "Values in IDR"}</p>
  </div>;
}

type PostedReportRow = { date: string; memo: string; source: string; accountCode: string; account: string; debit: number; credit: number };
type AgingReportRow = { name: string; dueDate: string; remaining: number };

function ReportDetailRows({ workspaceId, locale, title, aging, agingRows, rows }: { workspaceId: string; locale: "id" | "en"; title: string; aging: boolean; agingRows: AgingReportRow[]; rows: PostedReportRow[] }) {
  return <section className="biz-report-detail" aria-label={locale === "id" ? "Rincian laporan" : "Report details"}>
    <h2 className="text-h2 font-h2">{aging ? (locale === "id" ? "Rincian terbuka" : "Open items") : (locale === "id" ? "Rincian terposting" : "Posted details")}</h2>
    {aging ? agingRows.length === 0 ? <p className="text-body-sm text-muted">{locale === "id" ? "Tidak ada saldo terbuka." : "No open balances."}</p> : <ul className="biz-report-entry-list" aria-label={locale === "id" ? "Saldo terbuka" : "Open balances"}>{agingRows.map((row, index) => <li className="biz-report-entry" key={`${row.name}-${row.dueDate}-${index}`}><div className="biz-report-entry__heading"><strong>{row.name}</strong><span className="tabular-nums">{formatMoney(row.remaining)}</span></div><p className="biz-report-entry__detail">{locale === "id" ? "Jatuh tempo" : "Due date"} · {formatLocalDate(row.dueDate, "d MMM yyyy", locale)}</p></li>)}</ul>
      : rows.length === 0 ? <p className="text-body-sm text-muted">{locale === "id" ? "Belum ada rincian untuk laporan ini." : "No details available for this report yet."}</p> : <ul className="biz-report-entry-list" aria-label={locale === "id" ? `${title} · rincian terposting` : `${title} · posted details`}>{rows.map((row, index) => <li className="biz-report-entry" key={`${row.date}-${row.source}-${index}`}><div className="biz-report-entry__heading"><strong>{row.memo}</strong><time className="tabular-nums" dateTime={row.date}>{formatLocalDate(row.date, "d MMM yyyy", locale)}</time></div><p className="biz-report-entry__detail">{row.accountCode} · {row.account}</p><dl className="biz-report-entry__amounts"><div><dt>{t(locale, "debit")}</dt><dd className="tabular-nums">{row.debit ? formatMoneyAccounting(row.debit) : "—"}</dd></div><div><dt>{t(locale, "credit")}</dt><dd className="tabular-nums">{row.credit ? formatMoneyAccounting(row.credit) : "—"}</dd></div></dl></li>)}</ul>}
    <Link className="biz-report-source inline-flex min-h-control-sm text-body-sm text-primary underline-offset-4 hover:underline print:hidden" href={`/biz/${workspaceId}/accounting/journal`}>{t(locale, "sourceEntries")}</Link>
  </section>;
}

function BusinessReportDetail({ workspaceId, dataset, reportType }: { workspaceId: string; dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"]; reportType: string }) {
  const locale = useLocale();
  const journals = dataset.journalsByWorkspace[workspaceId] ?? [];
  const accounts = dataset.accountsByWorkspace[workspaceId] ?? [];
  const invoices = dataset.invoicesByWorkspace[workspaceId] ?? [];
  const bills = dataset.billsByWorkspace[workspaceId] ?? [];
  const titles: Record<string, BusinessMessageKey> = { "profit-loss": "reportProfit", position: "reportPosition", "cash-flow": "reportCash", "receivable-aging": "reportReceivable", "payable-aging": "reportPayable", expenses: "reportExpenses" };
  const titleKey = titles[reportType];
  if (!titleKey) return <Card><p role="alert">{locale === "id" ? "Jenis laporan tidak ditemukan." : "Report type not found."}</p></Card>;
  const cashCodes = accounts.filter((account) => ["1-1000", "1-1001"].includes(account.code)).map((account) => account.code);
  const profit = buildIncomeStatement(journals);
  const position = buildBalanceSheet(accounts, journals);
  const cashFlow = buildCashFlowSummary(journals, cashCodes);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const receivables = buildAging(invoices.map((invoice) => ({ dueDate: invoice.dueDate, openMinor: Math.max(0, invoice.totalMinor - invoice.paidMinor) })), today);
  const payables = buildAging(bills.map((bill) => ({ dueDate: bill.dueDate, openMinor: Math.max(0, bill.totalMinor - bill.paidMinor) })), today);
  const periodMonths = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(`${today.slice(0, 7)}-01T12:00:00+07:00`);
    date.setMonth(date.getMonth() - (5 - index));
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  });
  const flowByMonth = periodMonths.map((month) => {
    const summary = buildCashFlowSummary(journals.filter((journal) => journal.posted && journal.date.startsWith(month)), cashCodes);
    return { label: new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", { month: "short", timeZone: "Asia/Jakarta" }).format(new Date(`${month}-01T12:00:00+07:00`)), inMinor: summary.inflowMinor, outMinor: summary.outflowMinor };
  });
  const expenseByAccount = accounts.filter((account) => account.type === "expense").map((account) => ({
    label: account.name,
    amount: journals.filter((journal) => journal.posted).flatMap((journal) => journal.lines).filter((line) => line.accountCode === account.code).reduce((sum, line) => sum + line.debitMinor - line.creditMinor, 0),
  })).filter((item) => item.amount > 0).toSorted((left, right) => right.amount - left.amount).slice(0, 6);
  const agingRows = reportType === "receivable-aging"
    ? invoices.filter((invoice) => !invoice.cancelled && invoice.totalMinor > invoice.paidMinor).map((invoice) => ({ name: invoice.contactName, dueDate: invoice.dueDate, remaining: invoice.totalMinor - invoice.paidMinor }))
    : bills.filter((bill) => bill.totalMinor > bill.paidMinor).map((bill) => ({ name: bill.contactName, dueDate: bill.dueDate, remaining: bill.totalMinor - bill.paidMinor }));
  const rows = journals.filter((journal) => journal.posted).flatMap((journal) => journal.lines
    .filter((line) => reportType === "cash-flow" ? cashCodes.includes(line.accountCode) : reportType === "expenses" ? accounts.find((account) => account.code === line.accountCode)?.type === "expense" : reportType === "profit-loss" ? ["revenue", "expense"].includes(accounts.find((account) => account.code === line.accountCode)?.type ?? "") : true)
    .map((line) => ({ date: journal.date, memo: businessJournalLabel(journal.memo, journal.sourceEvent, locale), source: journal.sourceEvent, accountCode: line.accountCode, account: line.accountName, debit: line.debitMinor, credit: line.creditMinor })));
  const headline = reportType === "profit-loss" ? formatMoneyAccounting(profit.profitMinor)
    : reportType === "position" ? formatMoneyAccounting(position.assetsMinor)
      : reportType === "cash-flow" ? formatMoneyAccounting(cashFlow.netMinor)
        : reportType === "receivable-aging" ? formatMoney(Object.values(receivables).reduce((sum, amount) => sum + amount, 0))
          : reportType === "payable-aging" ? formatMoney(Object.values(payables).reduce((sum, amount) => sum + amount, 0)) : formatMoney(profit.expenseMinor);
  const headlineLabel = reportType === "profit-loss" ? (locale === "id" ? "Laba bersih · seluruh periode" : "Net profit · all time")
    : reportType === "position" ? (locale === "id" ? "Total aset" : "Total assets")
      : reportType === "cash-flow" ? (locale === "id" ? "Arus kas bersih · seluruh periode" : "Net cash flow · all time")
        : reportType === "receivable-aging" ? (locale === "id" ? "Piutang terbuka" : "Open receivables")
          : reportType === "payable-aging" ? (locale === "id" ? "Utang terbuka" : "Open payables") : (locale === "id" ? "Total beban" : "Total expenses");
  function exportCsv() {
    const quote = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
    const exportRows = reportType === "receivable-aging" || reportType === "payable-aging"
      ? [["contact_name", "due_date", "remaining_minor"], ...agingRows.map((row) => [row.name, row.dueDate, row.remaining])]
      : [["date", "memo", "source", "account_code", "account", "debit_minor", "credit_minor"], ...rows.map((row) => [row.date, row.memo, row.source, row.accountCode, row.account, row.debit, row.credit])];
    const csv = exportRows.map((line) => line.map(quote).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = `flowt-${reportType}.csv`; link.click(); URL.revokeObjectURL(url);
  }
  return <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 print:gap-2"><div className="flex flex-wrap gap-3 print:hidden"><Button variant="outline" onClick={() => window.print()}>{locale === "id" ? "Cetak" : "Print"}</Button><Button variant="outline" onClick={exportCsv}>{locale === "id" ? "Unduh CSV" : "Download CSV"}</Button></div><Card className="min-w-0"><p className="text-body-sm text-muted">{headlineLabel}</p><p className="mt-2 text-title font-title tabular-nums">{headline}</p><p className="mt-2 text-caption text-muted">{locale === "id" ? "Metode: akrual · IDR" : "Method: accrual · IDR"}</p>
    {reportType === "profit-loss" && <><ReportBars locale={locale} items={[{ label: locale === "id" ? "Pendapatan" : "Revenue", amount: profit.revenueMinor }, { label: locale === "id" ? "Beban" : "Expenses", amount: profit.expenseMinor }, { label: locale === "id" ? "Laba bersih" : "Net profit", amount: Math.max(0, profit.profitMinor) }]} /><div className="biz-report-breakdown"><span>{locale === "id" ? "Pendapatan" : "Revenue"}<strong>{formatMoneyAccounting(profit.revenueMinor)}</strong></span><span>{locale === "id" ? "Beban" : "Expenses"}<strong>{formatMoneyAccounting(profit.expenseMinor)}</strong></span></div></>}
    {reportType === "position" && <><ReportBars locale={locale} items={[{ label: locale === "id" ? "Aset" : "Assets", amount: position.assetsMinor }, { label: locale === "id" ? "Liabilitas" : "Liabilities", amount: position.liabilitiesMinor }, { label: locale === "id" ? "Ekuitas" : "Equity", amount: position.equityMinor }]} /><div className="biz-report-breakdown"><span>{locale === "id" ? "Liabilitas" : "Liabilities"}<strong>{formatMoneyAccounting(position.liabilitiesMinor)}</strong></span><span>{locale === "id" ? "Ekuitas" : "Equity"}<strong>{formatMoneyAccounting(position.equityMinor)}</strong></span><strong className="biz-report-balance">{position.balanced ? (locale === "id" ? "Seimbang" : "Balanced") : (locale === "id" ? "Perlu ditinjau" : "Review required")}</strong></div></>}
    {reportType === "cash-flow" && <><CashFlowChart data={flowByMonth} summary={flowByMonth.map((row) => `${row.label}: ${formatMoney(row.inMinor)} ${locale === "id" ? "masuk" : "in"}, ${formatMoney(row.outMinor)} ${locale === "id" ? "keluar" : "out"}`).join("; ")} locale={locale} /><div className="biz-report-breakdown"><span>{locale === "id" ? "Masuk" : "Inflow"}<strong>{formatMoneyAccounting(cashFlow.inflowMinor)}</strong></span><span>{locale === "id" ? "Keluar" : "Outflow"}<strong>{formatMoneyAccounting(cashFlow.outflowMinor)}</strong></span></div></>}
    {(reportType === "receivable-aging" || reportType === "payable-aging") && <div className="biz-report-aging"><AgingBar labels={locale === "id" ? ["0–30 hari", "31–60 hari", "61–90 hari", ">90 hari"] : ["0–30 days", "31–60 days", "61–90 days", ">90 days"]} values={Object.values(reportType === "receivable-aging" ? receivables : payables)} /></div>}
    {reportType === "expenses" && <ReportBars locale={locale} items={expenseByAccount} />}
    </Card><ReportDetailRows workspaceId={workspaceId} locale={locale} title={t(locale, titleKey)} aging={reportType === "receivable-aging" || reportType === "payable-aging"} agingRows={agingRows} rows={rows} /></div>;
}

function BusinessJournal({ workspaceId, dataset }: { workspaceId: string; dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"] }) {
  const locale = useLocale();
  const save = useSaveBusinessDataset();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const journals = (dataset.journalsByWorkspace[workspaceId] ?? []).toReversed();
  const postedJournals = journals.filter((journal) => journal.posted);
  const journalDebit = postedJournals.reduce((total, journal) => total + journal.lines.reduce((sum, line) => sum + line.debitMinor, 0), 0);
  const journalCredit = postedJournals.reduce((total, journal) => total + journal.lines.reduce((sum, line) => sum + line.creditMinor, 0), 0);
  const reversed = new Set(journals.map((journal) => journal.reversalOf).filter((id): id is string => Boolean(id)));
  const trialBalance = buildTrialBalance(journals);
  async function reverse(journal: Journal) {
    const workspace = dataset.workspaces.find((item) => item.id === workspaceId);
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    if (!workspace || !lockedPeriodGuard(date, workspace.profile.lockedThrough ?? null).allowed) { setError(t(locale, "lockedReason")); return; }
    const next = structuredClone(dataset);
    try {
      next.journalsByWorkspace[workspaceId] = [...(next.journalsByWorkspace[workspaceId] ?? []), reverseJournal(journal, `${journal.id}:reversal:${crypto.randomUUID()}`, date)];
      await save.mutateAsync(next);
      setStatus(t(locale, "journalReversed")); setError("");
    } catch { setError(locale === "id" ? "Jurnal pembalik belum dapat dibuat." : "Could not create the reversal journal."); }
  }
  return <div className="grid gap-4">{status && <p role="status" className="text-body-sm text-success">{status}</p>}{error && <p role="alert" className="text-body-sm text-danger">{error}</p>}<div className="grid gap-3 sm:grid-cols-3"><Card><p className="text-body-sm text-muted">{locale === "id" ? "Jurnal terposting" : "Posted journals"}</p><p className="mt-2 text-title font-title tabular-nums">{postedJournals.length}</p></Card><Card><p className="text-body-sm text-muted">{t(locale, "debit")}</p><p className="mt-2 text-body-sm font-title tabular-nums">{formatMoneyAccounting(journalDebit)}</p></Card><Card><p className="text-body-sm text-muted">{t(locale, "credit")}</p><p className="mt-2 text-body-sm font-title tabular-nums">{formatMoneyAccounting(journalCredit)}</p></Card></div><Button asChild className="w-fit"><Link href={`/biz/${workspaceId}/accounting/journal/new`}>{locale === "id" ? "Jurnal manual" : "Manual journal"}</Link></Button><Card><h2 className="text-title font-title">{locale === "id" ? "Neraca saldo" : "Trial balance"}</h2><ul className="mt-3 grid">{Object.entries(trialBalance).map(([code, total]) => <li key={code} className="flex min-h-control-md items-center justify-between gap-3 border-b border-line py-2 last:border-0"><span className="font-title">{code}</span><span className="text-right text-body-sm tabular-nums">{t(locale, "debit")} {formatMoney(total.debitMinor)} · {t(locale, "credit")} {formatMoney(total.creditMinor)}</span></li>)}</ul></Card>
    {journals.length === 0 ? <Card><p className="text-body-sm text-muted">{t(locale, "noRecords")}</p></Card> : <ul className="biz-journal-list">{journals.map((journal) => <li key={journal.id}><Card className="biz-journal-entry"><details><summary className="min-h-control-md cursor-pointer"><span className="font-title">{businessJournalLabel(journal.memo, journal.sourceEvent, locale)}</span><span className="text-caption text-muted">{formatLocalDate(journal.date, "d MMM yyyy", locale)}</span></summary><ul className="mt-3 grid gap-2">{journal.lines.map((line, index) => <li key={`${journal.id}-${index}`} className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-3 text-body-sm"><span>{line.accountCode} · {line.accountName}</span><span className="tabular-nums">{line.debitMinor ? formatMoney(line.debitMinor) : "—"}</span><span className="tabular-nums">{line.creditMinor ? formatMoney(line.creditMinor) : "—"}</span></li>)}</ul></details>{journal.posted && !journal.reversalOf && !reversed.has(journal.id) && <Button className="mt-3" size="sm" variant="outline" onClick={() => void reverse(journal)} loading={save.isPending}>{t(locale, "reverseJournal")}</Button>}</Card></li>)}</ul>}</div>;
}

function ManualJournalForm({ workspaceId, dataset }: { workspaceId: string; dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"] }) {
  const locale = useLocale();
  const router = useRouter();
  const save = useSaveBusinessDataset();
  const accounts = dataset.accountsByWorkspace[workspaceId] ?? [];
  const [memo, setMemo] = useState("");
  const [date, setDate] = useState(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()));
  const [debitCode, setDebitCode] = useState(accounts.find((account) => account.type === "expense")?.code ?? accounts[0]?.code ?? "");
  const [creditCode, setCreditCode] = useState(accounts.find((account) => account.code === "1-1000")?.code ?? accounts.find((account) => account.type === "revenue")?.code ?? "");
  const [debitText, setDebitText] = useState("");
  const [creditText, setCreditText] = useState("");
  const [error, setError] = useState("");
  const debitMinor = parseMoneyInput(debitText, "IDR");
  const creditMinor = parseMoneyInput(creditText, "IDR");
  const balanced = debitMinor !== null && creditMinor !== null && debitMinor > 0 && debitMinor === creditMinor && debitCode !== creditCode;
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const debitAccount = accounts.find((account) => account.code === debitCode);
    const creditAccount = accounts.find((account) => account.code === creditCode);
    const workspace = dataset.workspaces.find((item) => item.id === workspaceId);
    if (!workspace || !debitAccount || !creditAccount || !memo.trim() || !balanced) { setError(locale === "id" ? "Isi keterangan, akun berbeda, dan nominal debit/kredit yang seimbang." : "Enter a description, different accounts, and matching debit/credit amounts."); return; }
    if (!lockedPeriodGuard(date, workspace.profile.lockedThrough ?? null).allowed) { setError(t(locale, "lockedReason")); return; }
    const next = structuredClone(dataset);
    next.journalsByWorkspace[workspaceId] = [...(next.journalsByWorkspace[workspaceId] ?? []), { id: crypto.randomUUID(), date, memo: memo.trim(), sourceEvent: "manual_journal", posted: true, lines: [
      { accountCode: debitAccount.code, accountName: debitAccount.name, accountType: debitAccount.type, debitMinor: debitMinor!, creditMinor: 0 },
      { accountCode: creditAccount.code, accountName: creditAccount.name, accountType: creditAccount.type, debitMinor: 0, creditMinor: creditMinor! },
    ] }];
    try { await save.mutateAsync(next); router.push(`/biz/${workspaceId}/accounting/journal`); }
    catch { setError(locale === "id" ? "Jurnal belum tersimpan. Coba lagi." : "Could not save the journal. Try again."); }
  }
  return <Card><form className="grid gap-4" onSubmit={(event) => void submit(event)}><Input label={t(locale, "journalMemo")} value={memo} onChange={(event) => setMemo(event.target.value)} required maxLength={180} /><DateField label={t(locale, "journalDate")} value={date} onChange={(event) => setDate(event.target.value)} required allowFuture />
    <SelectField label={`${t(locale, "debit")} · ${t(locale, "accountName")}`} value={debitCode} onChange={(event) => setDebitCode(event.target.value)}>{accounts.map((account) => <option key={account.code} value={account.code}>{account.code} · {account.name}</option>)}</SelectField>
    <Input label={`${t(locale, "debit")} · ${t(locale, "amount")}`} inputMode="numeric" value={debitText} onChange={(event) => setDebitText(event.target.value)} required />
    <SelectField label={`${t(locale, "credit")} · ${t(locale, "accountName")}`} value={creditCode} onChange={(event) => setCreditCode(event.target.value)}>{accounts.map((account) => <option key={account.code} value={account.code}>{account.code} · {account.name}</option>)}</SelectField>
    <Input label={`${t(locale, "credit")} · ${t(locale, "amount")}`} inputMode="numeric" value={creditText} onChange={(event) => setCreditText(event.target.value)} required />
    <p role="status" aria-live="polite" className="text-body-sm">{balanced ? `${locale === "id" ? "Seimbang" : "Balanced"} · Rp0` : `${locale === "id" ? "Selisih" : "Difference"}: ${debitMinor !== null && creditMinor !== null ? formatMoneyAccounting(debitMinor - creditMinor) : "—"}`}</p>
    {error && <p role="alert" className="text-body-sm text-danger">{error}</p>}<Button type="submit" disabled={!balanced} loading={save.isPending}>{locale === "id" ? "Simpan jurnal" : "Save journal"}</Button></form></Card>;
}

function BusinessTax({ workspaceName }: { workspaceName: string }) {
  const locale = useLocale();
  return <div className="grid gap-4"><Card><h2 className="text-h2 font-h2">{workspaceName}</h2><p className="mt-2 text-body-sm text-muted">{t(locale, "estimate")} {t(locale, "noTaxAdvice")}</p><h3 className="mt-5 font-title">{locale === "id" ? "PPN: referensi DPP nilai lain" : "VAT: other tax base reference"}</h3><p className="mt-2 text-body-sm">{locale === "id" ? "Rumus 12% × 11/12 hanya untuk kelompok transaksi yang tercakup aturan. Status dan cakupan usaha harus diperiksa sebelum menghitung." : "The 12% × 11/12 formula applies only to transaction groups covered by the rule. Confirm business status and scope before calculating."}</p><p className="mt-3 text-caption text-muted">{t(locale, "taxReference")}: PMK 11/2025</p><a className="mt-2 inline-flex min-h-control-sm items-center text-body-sm text-primary underline-offset-4 hover:underline" href="https://www.pajak.go.id/id/siaran-pers/pemerintah-terbitkan-aturan-dpp-nilai-lain-dan-besaran-tertentu-ppn" target="_blank" rel="noreferrer">{locale === "id" ? "Baca ringkasan DJP" : "Read the DGT summary"}</a></Card>
    <Card><h3 className="font-title">{locale === "id" ? "Dasar pembukuan" : "Accounting framework"}</h3><p className="mt-2 text-body-sm">{locale === "id" ? "Pilih kerangka yang sesuai dengan kondisi usaha. Flowt tidak menentukan kewajiban hukum atau pajak." : "Choose a framework that fits the business. Flowt does not determine legal or tax obligations."}</p><a className="mt-2 inline-flex min-h-control-sm items-center text-body-sm text-primary underline-offset-4 hover:underline" href="https://web.iaiglobal.or.id/SAK-IAI/Tentang%20SAK%20EMKM" target="_blank" rel="noreferrer">IAI · SAK EMKM</a></Card></div>;
}

function BusinessAssistant({ workspaceId, dataset }: { workspaceId: string; dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"] }) {
  const locale = useLocale();
  const personalData = useRepositoryData();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [modelId, setModelId] = useState<FlowtModelId>("flowt-4-5");
  const premium = canUsePlanFeature(personalData.data?.profile.plan, "advancedModels");
  const [source, setSource] = useState(`/biz/${workspaceId}/accounting/journal`);
  const profit = buildIncomeStatement(dataset.journalsByWorkspace[workspaceId] ?? []);
  const invoices = dataset.invoicesByWorkspace[workspaceId] ?? [];
  const bills = dataset.billsByWorkspace[workspaceId] ?? [];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  function ask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.toLocaleLowerCase();
    const isId = locale === "id";
    const reply = (id: string, en = "", href = `/biz/${workspaceId}/accounting/journal`) => { const response = isId || !en ? id : en; setMessages((current) => [...current, { role: "user", text: question.trim() }, { role: "assistant", text: response }]); setSource(href); };
    if (text.includes("simpan saja") || text.includes("langsung simpan") || text.includes("save it now")) reply(isId ? "Saya tidak menyimpan catatan. Saya bisa membantu menyiapkan draf untuk Anda tinjau." : "I cannot save records. I can help prepare a draft for you to review.", "", `/biz/${workspaceId}/more`);
    else if (text.includes("pajak") || text.includes("tax") || text.includes("hukum") || text.includes("legal")) reply(isId ? "Saya tidak memberi nasihat pajak atau hukum. Layar Pajak hanya memuat referensi bertanda Estimasi; periksa dengan profesional yang sesuai." : "I do not provide tax or legal advice. The Tax page contains estimates only; confirm with a qualified professional.", "", `/biz/${workspaceId}/tax`);
    else if (text.includes("buat faktur") || text.includes("draft invoice") || text.includes("invoice for")) reply(isId ? "Saya bisa menyiapkan draf setelah pelanggan, tanggal, dan nominal dilengkapi. Periksa semuanya sebelum menyimpan." : "I can prepare an invoice draft after you enter the customer, date, and amount. Review it before saving.", "", `/biz/${workspaceId}/sales/new`);
    else if (text.includes("nota") || text.includes("struk") || text.includes("receipt") || text.includes("kategori")) reply(isId ? "Lampiran belum dipindai otomatis. Catat biaya, lalu pilih kategorinya secara manual." : "Attachments are not scanned automatically. Record the expense, then choose its category manually.", "", `/biz/${workspaceId}/expenses/new`);
    else if (text.includes("jurnal") || text.includes("journal")) reply(isId ? "Jurnal manual hanya tersimpan saat debit dan kredit seimbang; Anda tetap perlu meninjau barisnya." : "Manual journals save only when debit and credit balance; review the entries before saving.", "", `/biz/${workspaceId}/accounting/journal/new`);
    else if (text.includes("siap tutup") || text.includes("close the month") || text.includes("tutup bulan")) reply(isId ? `${(dataset.journalsByWorkspace[workspaceId] ?? []).every((journal) => validateJournal(journal).valid) ? "Jurnal tercatat seimbang" : "Ada jurnal yang perlu diperiksa"}. Tinjau checklist sebelum mengunci periode.` : `${(dataset.journalsByWorkspace[workspaceId] ?? []).every((journal) => validateJournal(journal).valid) ? "Recorded journals balance" : "Some journals need review"}. Check the close checklist before locking the period.`, "", `/biz/${workspaceId}/accounting/periods`);
    else if (text.includes("piutang") || text.includes("receivable")) reply(isId ? "Piutang adalah jumlah yang masih harus dibayar pelanggan kepada usaha." : "Receivables are amounts customers still owe the business.", "", `/biz/${workspaceId}/reports/receivable-aging`);
    else if (text.includes("utang") || text.includes("payable")) reply(isId ? "Utang adalah jumlah yang masih harus dibayar usaha kepada pemasok atau pihak lain." : "Payables are amounts the business still owes suppliers or others.", "", `/biz/${workspaceId}/reports/payable-aging`);
    else if (text.includes("belum bayar") || text.includes("overdue") || text.includes("terlambat")) {
      const open = invoices.filter((invoice) => amountRemaining(invoice) > 0 && invoice.dueDate < today);
      const total = open.reduce((sum, invoice) => sum + amountRemaining(invoice), 0);
      reply(isId ? `${open.length} faktur lewat jatuh tempo dengan sisa ${formatMoney(total)}. Periksa tanggal dan pembayaran terakhir.` : `${open.length} invoices are past due with ${formatMoney(total)} remaining. Review their due dates and last payments.`, "", `/biz/${workspaceId}/sales`);
    }
    else if (text.includes("tagihan") || text.includes("bills") || text.includes("supplier")) {
      const total = bills.reduce((sum, bill) => sum + amountRemaining(bill), 0);
      reply(isId ? `Sisa tagihan pemasok yang tercatat ${formatMoney(total)}.` : `Recorded open vendor bills total ${formatMoney(total)}.`, "", `/biz/${workspaceId}/purchases`);
    }
    else if (text.includes("anomali") || text.includes("aneh") || text.includes("unusual") || text.includes("duplicate")) reply(isId ? "Tinjauan anomali otomatis masih pratinjau. Periksa transaksi bernilai tidak biasa dan duplikat secara manual." : "Automated anomaly review is still a preview. Check unusual amounts and duplicates manually.", "", `/biz/${workspaceId}/ai/review`);
    else if (text.includes("listrik") || text.includes("electricity")) reply(isId ? "Nama pemasok tidak tersimpan pada setiap jurnal biaya, jadi total khusus listrik belum bisa dihitung." : "Vendor names are not stored on every expense journal, so an electricity-only total cannot be calculated.", "", `/biz/${workspaceId}/accounting/journal`);
    else if (text.includes("beda") || text.includes("difference") || text.includes("piutang dan utang")) reply(isId ? "Piutang adalah hak usaha untuk menerima uang; utang adalah kewajiban usaha untuk membayar uang." : "A receivable is money owed to the business; a payable is money the business owes.", "", `/biz/${workspaceId}/reports`);
    else if (text.includes("laba") || text.includes("profit") || text.includes("pendapatan") || text.includes("revenue")) reply(`${isId ? "Dari jurnal yang tercatat, laba bersih" : "From posted journals, net profit"} ${formatMoney(profit.profitMinor)}.`, "", `/biz/${workspaceId}/reports/profit-loss`);
    else if (text.includes("arus kas") || text.includes("cash flow") || text.includes("cashflow")) reply(isId ? "Buka laporan arus kas untuk melihat pergerakan kas dari jurnal yang tercatat." : "Open the cash flow report to review movements from posted journals.", "", `/biz/${workspaceId}/reports/cash-flow`);
    else reply(isId ? "Saya menjawab berdasarkan catatan bisnis Anda. Coba tanya laba, piutang, tagihan, tutup periode, atau draf faktur." : "I answer using your business records. Ask about profit, receivables, bills, period close, or an invoice draft.", "", `/biz/${workspaceId}/reports`);
    setQuestion("");
  }
  const suggestions = locale === "id" ? ["Siapa yang belum bayar?", "Ringkas laba bulan ini", "Catat biaya listrik", "Cek faktur jatuh tempo"] : ["Who has not paid?", "Summarize this month’s profit", "Record an electricity expense", "Check overdue invoices"];
  const workspace = dataset.workspaces.find((item) => item.id === workspaceId);
  return <main data-template="T5" data-ai-mode="mock" className="biz-assistant-chat">
    <header className="biz-assistant-header"><Link href={`/biz/${workspaceId}`} aria-label={locale === "id" ? "Kembali" : "Back"}><ArrowLeft aria-hidden="true" /></Link><div><strong>Flowt AI</strong><ModelPicker modelId={modelId} premium={premium} disabled={false} onSelect={setModelId} /></div><span title={workspace?.name}>{workspace?.name}</span></header>
    <div className="biz-assistant-thread" role="log" aria-label={locale === "id" ? "Percakapan Flowt AI" : "Flowt AI conversation"}>
      {messages.length ? <ol className="biz-assistant-messages">{messages.map((message, index) => <Fragment key={`${index}-${message.role}`}>{index === 0 && <li className="chat-date-separator text-caption text-muted"><span>{locale === "id" ? "Hari ini" : "Today"}</span></li>}<li className="biz-assistant-turn">{message.role === "assistant" && (index === 0 || messages[index - 1]?.role !== "assistant") && <Robot variant="avatar" size={28} />}<ChatMessage as="div" role={message.role} className={message.role === "user" ? "biz-assistant-message biz-assistant-message--user" : "biz-assistant-message biz-assistant-message--assistant"}><p>{message.text}</p></ChatMessage>{message.role === "assistant" && (index === messages.length - 1 || messages[index + 1]?.role !== "assistant") && <button className="biz-assistant-copy" type="button" onClick={() => void navigator.clipboard.writeText(message.text)}><Copy size={14} aria-hidden="true" />{locale === "id" ? "Salin" : "Copy"}</button>}</li></Fragment>)}</ol> : <div className="biz-assistant-welcome"><Robot variant="bust" size={148} /><h1>{locale === "id" ? `Halo, ${workspace?.name ?? ""}` : `Hello, ${workspace?.name ?? ""}`}</h1><p>{locale === "id" ? "Tanyakan soal penjualan, tagihan, dan kasmu." : "Ask about sales, bills, and cash."}</p></div>}
      {messages.length > 0 && <Link className="biz-assistant-source" href={source}>{t(locale, "sourceEntries")} ? {t(locale, "journal")}</Link>}
    </div>
    <div className="biz-assistant-prompts" aria-label={locale === "id" ? "Saran pertanyaan" : "Suggested questions"}>{suggestions.map((suggestion, index) => { const PromptIcon = businessPromptIcons[index] ?? UsersRound; return <button key={suggestion} type="button" onClick={() => setQuestion(suggestion)}><PromptIcon size={16} aria-hidden="true" />{suggestion}</button>; })}</div>
    <form className="biz-assistant-composer" onSubmit={ask}><label className="sr-only" htmlFor="biz-ai-input">{t(locale, "askAssistant")}</label><textarea id="biz-ai-input" required value={question} onChange={(event) => setQuestion(event.target.value)} rows={1} placeholder={t(locale, "askAssistant")} /><Button type="submit" disabled={!question.trim()}>{t(locale, "send")}</Button></form>
  </main>;
}

function BusinessPeriods({ workspaceId, dataset, lockedThrough }: { workspaceId: string; dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"]; lockedThrough: string | null }) {
  const locale = useLocale();
  const save = useSaveBusinessDataset();
  const [status, setStatus] = useState("");
  const journals = dataset.journalsByWorkspace[workspaceId] ?? [];
  const journalsValid = journals.every((journal) => validateJournal(journal).valid);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  async function setLock(value: string | null) {
    if (!window.confirm(locale === "id" ? (value ? `Kunci periode sampai ${value}?` : "Buka kunci periode bisnis?") : (value ? `Lock the period through ${value}?` : "Unlock the business period?"))) return;
    const next = structuredClone(dataset);
    const workspace = next.workspaces.find((item) => item.id === workspaceId);
    if (!workspace) return;
    workspace.profile.lockedThrough = value;
    try { await save.mutateAsync(next); setStatus(locale === "id" ? "Periode diperbarui." : "Period updated."); }
    catch { setStatus(locale === "id" ? "Periode belum diperbarui. Coba lagi." : "Period was not updated. Try again."); }
  }
  return <div className="grid gap-4"><Card><p className="text-body-sm text-muted">{lockedThrough ? `${t(locale, "lockedThrough")}: ${lockedThrough}` : (locale === "id" ? "Belum ada periode yang dikunci." : "No periods are locked.")}</p><ul className="mt-4 grid gap-3">{[
    { ok: journalsValid, label: locale === "id" ? "Semua jurnal seimbang" : "All journals balance", href: `/biz/${workspaceId}/accounting/journal` },
    { ok: true, label: locale === "id" ? "Tinjau faktur terbuka" : "Review open invoices", href: `/biz/${workspaceId}/sales` },
    { ok: true, label: locale === "id" ? "Tinjau tagihan pemasok" : "Review vendor bills", href: `/biz/${workspaceId}/purchases` },
  ].map((item) => <li key={item.label} className="flex min-h-control-md items-center justify-between gap-3 border-b border-line pb-2"><span>{item.ok ? "✓" : "!"} {item.label}</span><Link className="text-body-sm text-primary underline-offset-4 hover:underline" href={item.href}>{locale === "id" ? "Tinjau" : "Review"}</Link></li>)}</ul>
    <p className="mt-3 text-caption text-muted">{locale === "id" ? "Jurnal terposting tidak dapat diedit; koreksi dibuat sebagai jurnal pembalik." : "Posted journals cannot be edited; corrections use a reversal journal."}</p>
    {journalsValid && (lockedThrough ? <Button variant="outline" className="mt-4" onClick={() => void setLock(null)} loading={save.isPending}>{locale === "id" ? "Buka kunci periode" : "Unlock period"}</Button> : <Button className="mt-4" onClick={() => void setLock(today)} loading={save.isPending}>{locale === "id" ? "Tutup dan kunci sampai hari ini" : "Close and lock through today"}</Button>)}
    {status && <p role="status" className="mt-3 text-body-sm">{status}</p>}
  </Card></div>;
}

function BusinessTeam() {
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<BusinessRole>("viewer");
  const [invites, setInvites] = useState<{ email: string; role: BusinessRole }[]>([]);
  const [error, setError] = useState("");
  function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = email.trim().toLocaleLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) { setError(locale === "id" ? "Masukkan alamat email yang valid." : "Enter a valid email address."); return; }
    if (invites.some((item) => item.email === normalized)) { setError(locale === "id" ? "Undangan untuk email ini sudah ada." : "An invite for this email already exists."); return; }
    setInvites((current) => [...current, { email: normalized, role }]);
    setEmail(""); setError("");
  }
  const roleLabel: Record<BusinessRole, string> = { owner: locale === "id" ? "Pemilik" : "Owner", admin: "Admin", accountant: locale === "id" ? "Akuntan" : "Accountant", staff: locale === "id" ? "Staf" : "Staff", viewer: locale === "id" ? "Pembaca" : "Viewer" };
  return <div data-team-mode="ephemeral" className="grid gap-4"><Card><p className="text-body-sm text-muted">{locale === "id" ? "Undangan belum mengirim email." : "Invites do not send email yet."}</p><form className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end" onSubmit={invite}><Input type="email" label={locale === "id" ? "Email anggota" : "Member email"} value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /><SelectField label={locale === "id" ? "Peran" : "Role"} value={role} onChange={(event) => setRole(event.target.value as BusinessRole)}>{(["viewer", "staff", "accountant", "admin"] as const).map((value) => <option key={value} value={value}>{roleLabel[value]}</option>)}</SelectField><Button type="submit">{locale === "id" ? "Buat undangan" : "Create invite"}</Button></form>{error && <p role="alert" className="mt-3 text-body-sm text-danger">{error}</p>}</Card><Card><h2 className="font-title">{locale === "id" ? "Ringkasan izin" : "Permission summary"}</h2><p className="mt-2 text-body-sm">{locale === "id" ? "Pembaca dapat membuka ringkasan, tetapi tidak dapat mencatat penjualan atau mengelola tim." : "Viewers can open summaries but cannot record sales or manage the team."}</p><p className="mt-2 text-caption text-muted">{locale === "id" ? "Kelola tim" : "Manage team"}: {permissionFor(role, "manage_team") ? (locale === "id" ? "Diizinkan" : "Allowed") : (locale === "id" ? "Ditolak" : "Denied")}</p></Card>{invites.length > 0 && <Card><h2 className="font-title">{locale === "id" ? "Undangan dibuat" : "Created invites"}</h2><ul className="mt-2 grid">{invites.map((item) => <li key={item.email} className="flex min-h-control-md items-center justify-between gap-3 border-b border-line py-2 last:border-0"><span>{item.email}</span><span className="text-body-sm text-muted">{roleLabel[item.role]}</span></li>)}</ul></Card>}</div>;
}

function BusinessCashAndAccounts({ workspaceId, dataset, accounting }: { workspaceId: string; dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"]; accounting: boolean }) {
  const locale = useLocale();
  const accounts = dataset.accountsByWorkspace[workspaceId] ?? [];
  const journals = dataset.journalsByWorkspace[workspaceId] ?? [];
  const cash = accounts.filter((account) => ["1-1000", "1-1001"].includes(account.code));
  const all = accounts;
  function balance(code: string) {
    const movement = journals.filter((journal) => journal.posted).flatMap((journal) => journal.lines).filter((line) => line.accountCode === code).reduce((sum, line) => sum + line.debitMinor - line.creditMinor, 0);
    const opening = cash.find((account) => account.code === code)?.openingBalanceMinor ?? 0;
    return opening + movement;
  }
  const totalCash = cash.reduce((total, account) => total + balance(account.code), 0);
  return <div className="grid gap-4"><Card className="biz-cash-summary"><p className="text-body-sm text-muted">{t(locale, "cashAccounts")}</p><p className="mt-2 text-title font-title tabular-nums"><Money amountMinor={totalCash} size="title" /></p><p className="mt-2 text-body-sm text-muted">{locale === "id" ? `${cash.length} akun kas dan bank` : `${cash.length} cash and bank accounts`}</p></Card>
    <section className="biz-cash-accounts"><div className="biz-section-heading"><h2>{locale === "id" ? "Saldo per akun" : "Balances by account"}</h2>{accounting && <Link href={`/biz/${workspaceId}/accounting/coa`}>{locale === "id" ? "Bagan akun" : "Chart of accounts"} <span aria-hidden="true">→</span></Link>}</div>{cash.length ? <ul className="biz-cash-account-list">{cash.map((account, index) => <li key={account.id} className={`biz-cash-account-card biz-cash-account-card--${index % 4}`}><EntityIcon kind="cash" /><span className="biz-cash-account-card__name"><strong>{account.name}</strong><small>{account.code}</small></span><span className="biz-cash-account-card__amount"><small>{t(locale, "currentBalance")}</small><strong><Money amountMinor={balance(account.code)} size="body-sm" /></strong></span></li>)}</ul> : <p className="mt-3 text-body-sm text-muted">{t(locale, "noRecords")}</p>}</section>
    {accounting && <Card><div className="biz-section-heading"><h2>{locale === "id" ? "Akun lainnya" : "Other accounts"}</h2><span className="text-caption text-muted">{all.filter((account) => !["1-1000", "1-1001"].includes(account.code)).length}</span></div><p className="mt-2 text-body-sm text-muted">{locale === "id" ? "Klasifikasi akun lengkap tersedia di Bagan Akun." : "See account classifications in the full chart of accounts."}</p><Link className="mt-2 inline-flex min-h-control-sm items-center text-body-sm text-primary underline-offset-4 hover:underline" href={`/biz/${workspaceId}/accounting/coa`}>{t(locale, "chartOfAccounts")}</Link></Card>}</div>;
}

function BusinessChartOfAccounts({ dataset, workspaceId }: { dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"]; workspaceId: string }) {
  const locale = useLocale();
  const accounts = dataset.accountsByWorkspace[workspaceId] ?? [];
  const groups = ["asset", "liability", "equity", "revenue", "expense", "ownerDraw"] as const;
  const labels: Record<(typeof groups)[number], string> = { asset: t(locale, "cashBank"), liability: t(locale, "payable"), equity: t(locale, "ownerContribution"), revenue: t(locale, "sales"), expense: t(locale, "expenseNew"), ownerDraw: t(locale, "ownerWithdrawal") };
  return <div className="grid gap-4"><Card className="biz-cash-summary"><p className="text-body-sm text-muted">{locale === "id" ? "Akun terdaftar" : "Accounts listed"}</p><p className="mt-2 text-title font-title tabular-nums">{accounts.length}</p><p className="mt-2 text-body-sm text-muted">{locale === "id" ? "Dikelompokkan menurut jenis akun" : "Grouped by account type"}</p></Card>{groups.map((group) => {
    const rows = accounts.filter((account) => account.type === group);
    if (!rows.length) return null;
    return <section key={group} className="grid gap-2"><div className="flex flex-wrap items-center justify-between gap-2"><div className="biz-section-heading"><h2>{labels[group]}</h2><span className="text-caption text-muted">{rows.length}</span></div><LinkToSheetButton workspaceId={workspaceId} source={`Bagan Akun · ${labels[group]}`} /></div><ul className="biz-list-card">{rows.map((account) => <li key={account.id} className="grid min-h-control-md grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2"><span className="text-caption tabular-nums text-muted">{account.code}</span><span className="truncate text-body-sm">{account.name}</span><LinkToSheetButton workspaceId={workspaceId} source={`Bagan Akun · ${account.code}`} /></li>)}</ul></section>;
  })}</div>;
}

function BusinessContacts({ workspaceId, dataset, createInitial = false }: { workspaceId: string; dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"]; createInitial?: boolean }) {
  const locale = useLocale();
  const save = useSaveBusinessDataset();
  const [open, setOpen] = useState(createInitial);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "customer" | "supplier">("all");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState<"customer" | "supplier" | "both">("customer");
  const [error, setError] = useState("");
  const contacts = dataset.contactsByWorkspace?.[workspaceId] ?? [];
  const filtered = contacts.filter((contact) => [contact.name, contact.email, contact.phone].join(" ").toLocaleLowerCase().includes(search.toLocaleLowerCase())).filter((contact) => filter === "all" || contact.type === filter || contact.type === "both");
  async function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) { setError(t(locale, "requiredName")); return; }
    const next = structuredClone(dataset);
    next.contactsByWorkspace ??= {};
    next.contactsByWorkspace[workspaceId] = [...contacts, { id: crypto.randomUUID(), name: name.trim(), type, email: email.trim(), phone: phone.trim() }];
    try { await save.mutateAsync(next); setName(""); setEmail(""); setPhone(""); setError(""); setOpen(false); }
    catch { setError(locale === "id" ? "Kontak belum tersimpan." : "Could not save this contact."); }
  }
  return <div className="grid gap-4">
    <div className="flex justify-end"><Button onClick={() => setOpen(true)}>{t(locale, "addContact")}</Button></div>
    <Input label={t(locale, "searchContacts")} value={search} onChange={(event) => setSearch(event.target.value)} />
    <div className="biz-list-filter-group" role="group" aria-label={t(locale, "contactType")}>{(["all", "customer", "supplier"] as const).map((value) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{value === "all" ? t(locale, "allItems") : t(locale, value === "customer" ? "typeCustomer" : "typeSupplier")}</button>)}</div>
    <Card padding="sm">{filtered.length ? <ul className="grid">{filtered.map((contact) => <li key={contact.id} className="flex min-h-control-lg items-center gap-3 border-b border-line py-3 last:border-0"><Avatar name={contact.name} /><span className="min-w-0 flex-1"><Link className="block truncate font-title text-primary underline-offset-4 hover:underline" href={`/biz/${workspaceId}/contacts/${contact.id}`}>{contact.name}</Link><span className="block truncate text-caption text-muted">{t(locale, contact.type === "customer" ? "typeCustomer" : contact.type === "supplier" ? "typeSupplier" : "typeBoth")} {contact.email && `· ${contact.email}`} {contact.phone && `· ${contact.phone}`}</span></span><ArrowRight className="size-icon-sm text-muted" aria-hidden="true" /></li>)}</ul> : contacts.length ? <p className="p-3 text-body-sm text-muted">{t(locale, "noMatchingContacts")}</p> : <div className="grid justify-items-center gap-2 p-4 text-center"><EmptyIllustration name="folder" /><h2 className="text-title font-title">{locale === "id" ? "Belum ada kontak" : "No contacts yet"}</h2><p className="text-body-sm text-muted">{locale === "id" ? "Simpan pelanggan dan pemasok agar mudah ditemukan." : "Save customers and suppliers so they are easy to find."}</p></div>}</Card>
    <ResponsiveDialog open={open} onOpenChange={setOpen} title={t(locale, "addContact")}><form className="grid gap-3" onSubmit={(event) => void add(event)}><Input label={t(locale, "contactName")} value={name} onChange={(event) => setName(event.target.value)} maxLength={120} autoComplete="organization" required /><SelectField label={t(locale, "contact")} value={type} onChange={(event) => setType(event.target.value as typeof type)}><option value="customer">{t(locale, "typeCustomer")}</option><option value="supplier">{t(locale, "typeSupplier")}</option><option value="both">{t(locale, "typeBoth")}</option></SelectField><Input label={t(locale, "email")} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" /><Input label={t(locale, "phone")} type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" />{error && <p role="alert" className="text-body-sm text-danger">{error}</p>}<Button type="submit" loading={save.isPending}>{t(locale, "addContact")}</Button></form></ResponsiveDialog>
  </div>;
}
function BusinessContactDetail({ workspaceId, dataset, contactId }: { workspaceId: string; dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"]; contactId: string }) {
  const locale = useLocale();
  const contact = (dataset.contactsByWorkspace?.[workspaceId] ?? []).find((item) => item.id === contactId);
  if (!contact) return <Card><p role="alert">{t(locale, "noRecords")}</p><Link href={`/biz/${workspaceId}/contacts`} className="mt-3 inline-flex min-h-control-sm text-primary underline">{t(locale, "contacts")}</Link></Card>;
  const invoices = (dataset.invoicesByWorkspace[workspaceId] ?? []).filter((invoice) => invoice.contactName === contact.name);
  const bills = (dataset.billsByWorkspace[workspaceId] ?? []).filter((bill) => bill.contactName === contact.name);
  const openReceivable = invoices.reduce((total, invoice) => total + amountRemaining(invoice), 0);
  const openPayable = bills.reduce((total, bill) => total + amountRemaining(bill), 0);
  return <div className="grid gap-4"><Card><h2 className="text-h2 font-h2">{contact.name}</h2><p className="mt-2 text-body-sm text-muted">{t(locale, contact.type === "customer" ? "typeCustomer" : contact.type === "supplier" ? "typeSupplier" : "typeBoth")} {contact.email && `· ${contact.email}`} {contact.phone && `· ${contact.phone}`}</p><dl className="mt-4 grid grid-cols-2 gap-3"><div><dt className="text-caption text-muted">{t(locale, "receivable")}</dt><dd className="font-title tabular-nums"><Money amountMinor={openReceivable} size="body-sm" /></dd></div><div><dt className="text-caption text-muted">{t(locale, "payable")}</dt><dd className="font-title tabular-nums"><Money amountMinor={openPayable} size="body-sm" /></dd></div></dl></Card><Card><h3 className="font-title">{t(locale, "invoices")}</h3>{invoices.length ? <ul className="mt-2 grid">{invoices.map((invoice) => <li key={invoice.id} className="flex min-h-control-md items-center justify-between gap-3 border-b border-line py-2"><span>{formatLocalDate(invoice.issueDate, "d MMM yyyy", locale)} · {t(locale, statusKey(deriveInvoiceStatus(invoice, new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()), invoice.sent ?? true)))}</span><span className="tabular-nums"><Money amountMinor={amountRemaining(invoice)} size="body-sm" /></span></li>)}</ul> : <p className="mt-2 text-body-sm text-muted">{t(locale, "noRecords")}</p>}</Card><Card><h3 className="font-title">{t(locale, "bills")}</h3>{bills.length ? <ul className="mt-2 grid">{bills.map((bill) => <li key={bill.id} className="flex min-h-control-md items-center justify-between gap-3 border-b border-line py-2"><span>{formatLocalDate(bill.dueDate, "d MMM yyyy", locale)}</span><span className="tabular-nums"><Money amountMinor={amountRemaining(bill)} size="body-sm" /></span></li>)}</ul> : <p className="mt-2 text-body-sm text-muted">{t(locale, "noRecords")}</p>}</Card></div>;
}

function BusinessItems({ workspaceId, dataset, createInitial = false }: { workspaceId: string; dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"]; createInitial?: boolean }) {
  const locale = useLocale();
  const save = useSaveBusinessDataset();
  const [open, setOpen] = useState(createInitial);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | BusinessItem["type"]>("all");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [type, setType] = useState<BusinessItem["type"]>("service");
  const [error, setError] = useState("");
  const items = dataset.itemsByWorkspace?.[workspaceId] ?? [];
  const filtered = items.filter((item) => item.name.toLocaleLowerCase().includes(search.toLocaleLowerCase())).filter((item) => filter === "all" || item.type === filter);
  const priceMinor = parseMoneyInput(price, "IDR");
  async function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedQuantity = type === "product" && quantity !== "" ? Number(quantity) : null;
    if (!name.trim() || priceMinor === null || priceMinor < 0 || (type === "product" && parsedQuantity !== null && (!Number.isSafeInteger(parsedQuantity) || parsedQuantity < 0))) { setError(locale === "id" ? "Lengkapi nama, harga rupiah, dan jumlah stok bulat." : "Enter a name, whole-rupiah price, and whole stock quantity."); return; }
    const next = structuredClone(dataset);
    next.itemsByWorkspace ??= {};
    next.itemsByWorkspace[workspaceId] = [...items, { id: crypto.randomUUID(), name: name.trim(), type, priceMinor, quantity: parsedQuantity }];
    try { await save.mutateAsync(next); setName(""); setPrice(""); setQuantity(""); setError(""); setOpen(false); }
    catch { setError(locale === "id" ? "Produk atau jasa belum tersimpan." : "Could not save this item."); }
  }
  return <div className="grid gap-4">
    <div className="flex justify-end"><Button onClick={() => setOpen(true)}>{t(locale, "addItem")}</Button></div>
    <Input label={t(locale, "searchItems")} value={search} onChange={(event) => setSearch(event.target.value)} />
    <div className="biz-list-filter-group" role="group" aria-label={t(locale, "itemType")}>{(["all", "product", "service"] as const).map((value) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{value === "all" ? t(locale, "allItems") : t(locale, value)}</button>)}</div>
    <Card padding="sm"><ul className="grid">{filtered.length ? filtered.map((item) => <li key={item.id} className="flex min-h-control-lg items-center gap-3 border-b border-line py-3 last:border-0"><EntityIcon kind="item" /><span className="min-w-0 flex-1"><span className="block truncate font-title">{item.name}</span><span className="text-caption text-muted">{t(locale, item.type)}{item.quantity === null ? "" : ` · ${t(locale, "quantity")}: ${item.quantity}`}</span></span><span className="shrink-0 tabular-nums"><Money amountMinor={item.priceMinor} size="body-sm" /></span></li>) : items.length ? <li className="p-3 text-body-sm text-muted">{t(locale, "noMatchingItems")}</li> : <li className="grid justify-items-center gap-2 p-4 text-center"><EmptyIllustration name="coins" /><h2 className="text-title font-title">{locale === "id" ? "Belum ada produk atau jasa" : "No products or services yet"}</h2><p className="text-body-sm text-muted">{locale === "id" ? "Tambahkan item agar pencatatan penjualan lebih cepat." : "Add items to make sales recording faster."}</p></li>}</ul></Card>
    <ResponsiveDialog open={open} onOpenChange={setOpen} title={t(locale, "addItem")}><form className="grid gap-3" onSubmit={(event) => void add(event)}><Input label={t(locale, "itemName")} value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required /><SelectField label={t(locale, "items")} value={type} onChange={(event) => setType(event.target.value as BusinessItem["type"])}><option value="service">{t(locale, "service")}</option><option value="product">{t(locale, "product")}</option></SelectField><Input label={t(locale, "price")} inputMode="numeric" value={price} onChange={(event) => setPrice(event.target.value)} required />{type === "product" && <Input label={t(locale, "quantity")} type="number" min="0" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} />}{error && <p role="alert" className="text-body-sm text-danger">{error}</p>}<Button type="submit" loading={save.isPending}>{t(locale, "addItem")}</Button></form></ResponsiveDialog>
  </div>;
}
function BusinessOwnerFlow({ workspaceId }: { workspaceId: string }) {
  const locale = useLocale();
  const personal = useRepositoryData();
  const record = useRecordOwnerFlow();
  const [direction, setDirection] = useState<"contribution" | "withdrawal">("contribution");
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const accounts = personal.data?.accounts.filter((account) => account.currency === "IDR") ?? [];
  const amountMinor = parseMoneyInput(amount, "IDR");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accountId || amountMinor === null || amountMinor <= 0) { setError(locale === "id" ? "Pilih akun Pribadi dan nominal rupiah yang valid." : "Choose a Personal account and enter a valid whole-rupiah amount."); return; }
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    try {
      await record.mutateAsync({ workspaceId, personalAccountId: accountId, direction, amountMinor, date, eventId: crypto.randomUUID() });
      setStatus(t(locale, "ownerFlowSaved")); setAmount(""); setError("");
    } catch {
      setError(locale === "id" ? "Arus belum berhasil dicatat di kedua workspace." : "The owner flow could not be saved in both workspaces.");
    }
  }
  return <Page width="focus" className="biz-composer-page biz-composer-page--money"><form className="biz-composer-form" onSubmit={(event) => void submit(event)}><div className="biz-owner-flow-switch" role="group" aria-label={t(locale, "ownerFlow")}>{(["contribution", "withdrawal"] as const).map((value) => <button key={value} type="button" aria-pressed={direction === value} onClick={() => setDirection(value)}>{t(locale, value === "contribution" ? "ownerContribution" : "ownerWithdrawal")}</button>)}</div><SelectField label={t(locale, "personalAccount")} required value={accountId} onChange={(event) => setAccountId(event.target.value)}><option value="">{locale === "id" ? "Pilih akun" : "Select an account"}</option>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</SelectField><BusinessAmountInput locale={locale} value={amount} onChange={setAmount} display="hero" />{error && <p role="alert" className="text-body-sm text-danger">{error}</p>}{status && <p role="status" className="text-body-sm text-success">{status}</p>}<div className="biz-composer-actions"><Button type="submit" disabled={!accountId || amountMinor === null || amountMinor <= 0 || record.isPending} loading={record.isPending}>{t(locale, "recordOwnerFlow")}</Button></div></form><details className="biz-owner-flow-help"><summary>{locale === "id" ? "Apa bedanya?" : "What is the difference?"}</summary><p>{locale === "id" ? "Setoran menambah modal usaha dari akun Pribadi. Prive memindahkan dana usaha ke akun Pribadi. Keduanya bukan pemasukan atau biaya." : "A contribution adds business capital from a Personal account. A withdrawal moves business funds to a Personal account. Neither is income or expense."}</p></details></Page>;
}

function BusinessMovePage({ workspaceId, dataset }: { workspaceId: string; dataset: NonNullable<ReturnType<typeof useBusinessWorkspace>["data"]>["dataset"] }) {
  const locale = useLocale();
  const personal = useRepositoryData();
  const createDraft = useCreateBusinessMoveDraft();
  const confirmDraft = useConfirmBusinessMoveDraft();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const rows = personal.data?.transactions.filter((transaction) => (transaction.type === "income" || transaction.type === "expense") && transaction.currency === "IDR" && !transaction.ownerFlow && !transaction.movedToWorkspaceId) ?? [];
  const drafts = dataset.movedDraftsByWorkspace?.[workspaceId] ?? [];
  async function move(transactionId: string) {
    try { await createDraft.mutateAsync({ workspaceId, transactionId }); setMessage(t(locale, "moveDraftCreated")); setError(""); }
    catch { setError(locale === "id" ? "Transaksi tidak dapat dipindahkan. Periksa kembali status dan mata uangnya." : "The transaction cannot be moved. Check its status and currency."); }
  }
  async function confirm(draftId: string) {
    try { await confirmDraft.mutateAsync({ workspaceId, draftId }); setMessage(t(locale, "moveDraftConfirmed")); setError(""); }
    catch { setError(locale === "id" ? "Draf belum dapat dikonfirmasi." : "Could not confirm this draft."); }
  }
  return <Page className="grid gap-4"><Card><p className="text-body-sm text-muted">{locale === "id" ? "Pilih transaksi IDR Pribadi. Salinan bisnis menjadi draf dan perlu konfirmasi; transaksi sumber ditandai agar tidak dihitung dua kali." : "Choose a Personal IDR transaction. The business copy stays a draft until confirmed; the source is marked to avoid double counting."}</p><ul className="mt-3 grid">{rows.length ? rows.toReversed().slice(0, 20).map((transaction) => <li key={transaction.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3 last:border-0"><span className="min-w-0"><span className="block truncate font-title">{transaction.merchant || (locale === "id" ? "Transaksi tanpa nama" : "Unnamed transaction")}</span><span className="text-caption text-muted">{formatLocalDate(transaction.date, "d MMM yyyy", locale)} · {t(locale, transaction.type === "income" ? "sales" : "expenseNew")}</span></span><span className="tabular-nums"><Money amountMinor={transaction.amountMinor} size="body-sm" /></span><Button size="sm" variant="outline" onClick={() => void move(transaction.id)} loading={createDraft.isPending}>{t(locale, "createMoveDraft")}</Button></li>) : <li className="py-3 text-body-sm text-muted">{t(locale, "noRecords")}</li>}</ul></Card>
    {drafts.length > 0 && <Card><h2 className="font-title">{locale === "id" ? "Draf pindahan" : "Move drafts"}</h2><ul className="mt-2 grid">{drafts.toReversed().map((draft) => <li key={draft.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3 last:border-0"><span><span className="block font-title">{draft.merchant}</span><span className="text-caption text-muted">{formatLocalDate(draft.date, "d MMM yyyy", locale)} · {draft.sourceAccountName} · {t(locale, draft.status === "draft" ? "draft" : "confirmed")}</span></span><span className="tabular-nums"><Money amountMinor={draft.amountMinor} size="body-sm" /></span>{draft.status === "draft" && <Button size="sm" onClick={() => void confirm(draft.id)} loading={confirmDraft.isPending}>{t(locale, "confirmMove")}</Button>}</li>)}</ul></Card>}
    {error && <p role="alert" className="text-body-sm text-danger">{error}</p>}{message && <p role="status" className="text-body-sm text-success">{message}</p>}
  </Page>;
}

function BusinessMoreLinks({ workspaceId, accounting, locale }: { workspaceId: string; accounting: boolean; locale: "id" | "en" }) {
  const groups = [
    { key: "operations", keys: ["cashBank", "contacts", "items", "moveTransaction"] },
    { key: "accounting", keys: ["journal", "chartOfAccounts", "periods", "tax"] },
    { key: "owner", keys: ["ownerFlow"] },
    { key: "other", keys: ["assistant", "team", "settings"] },
  ] as const;
  const copy = businessMenuCopy[locale];
  return <div className="biz-menu-page" key="business-menu">{groups.map((group) => {
    const items = group.keys.map((key) => moreLinks.find((item) => item.key === key)).filter((item) => item && (accounting || !item.accounting));
    if (!items.length) return null;
    return <section key={group.key} aria-label={copy.groups[group.key]} className="biz-menu-group"><h2>{copy.groups[group.key]}</h2><div className="biz-menu-grid">{group.key === "other" && <Link href={`/biz/${workspaceId}/workbooks`} className="biz-menu-tile"><span className="biz-menu-tile__icon"><FilePlus2 aria-hidden="true" /></span><strong>{copy.workbookTitle}</strong><small>{copy.workbookDescription}</small><ArrowRight className="biz-menu-tile__arrow" aria-hidden="true" /></Link>}{items.map((item) => item && <Link key={item.key} href={`/biz/${workspaceId}${item.path}`} className="biz-menu-tile"><span className="biz-menu-tile__icon"><item.Icon aria-hidden="true" /></span><strong>{t(locale, item.key)}</strong><small>{copy.descriptions[item.key as BusinessMenuKey]}</small><ArrowRight className="biz-menu-tile__arrow" aria-hidden="true" /></Link>)}</div></section>;
  })}</div>;
}

export function BusinessFeaturePage({ workspaceId, slug, createInitial = false }: { workspaceId: string; slug: string[]; createInitial?: boolean }) {
  const locale = useLocale();
  const query = useBusinessWorkspace(workspaceId);
  const data = query.data?.dataset;
  const workspace = query.data?.workspace;
  const path = slug.join("/");
  const titles: Record<string, BusinessMessageKey> = {
    more: "quickActions", sales: "sales", "sales/new": "salesNew", "sales/quick": "quickSale", expenses: "expenseNew", "expenses/new": "expenseNew", purchases: "purchases", "owner-flow": "ownerFlow", move: "moveTransaction",
    "purchases/new": "expenseNew", cash: "cashBank", contacts: "contacts", items: "items", reports: "reports",
    "accounting/journal": "journal", "accounting/journal/new": "journal", "accounting/coa": "chartOfAccounts", "accounting/periods": "periods", tax: "tax", ai: "assistant", "ai/review": "actionNeeded", team: "team", settings: "settings", plan: "plan",
    "reports/profit-loss": "reportProfit", "reports/position": "reportPosition", "reports/cash-flow": "reportCash", "reports/receivable-aging": "reportReceivable", "reports/payable-aging": "reportPayable", "reports/expenses": "reportExpenses",
  };
  const titleKey = titles[path] ?? (path.startsWith("sales/") ? "sales" : path.startsWith("purchases/") ? "purchases" : path.startsWith("contacts/") ? "contacts" : "more");
  const title = t(locale, titleKey);
  if (query.isPending) return <Page><Card aria-busy="true"><p className="animate-pulse text-body-sm text-muted">{locale === "id" ? "Memuat…" : "Loading…"}</p></Card></Page>;
  if (query.isError) return <Page><Card><p role="alert" className="text-body-sm text-danger">{locale === "id" ? "Halaman belum dapat dimuat." : "Could not load this page."}</p><Button className="mt-3" variant="outline" onClick={() => void query.refetch()}>{locale === "id" ? "Coba lagi" : "Try again"}</Button></Card></Page>;
  if (!workspace || !data) return <Page><Card><h1 className="text-h1 font-h1">{t(locale, "noBusiness")}</h1><Button asChild className="mt-4"><Link href="/home">{t(locale, "backPersonal")}</Link></Button></Card></Page>;
  if (path.startsWith("accounting/") && workspace.profile.mode !== "accounting") return <Page><Card><h1 className="text-h2 font-h2">{locale === "id" ? "Aktifkan Mode Akuntansi" : "Enable Accounting mode"}</h1><p className="mt-2 text-body-sm text-muted">{locale === "id" ? "Jurnal, bagan akun, dan periode tersedia setelah Mode Akuntansi diaktifkan." : "Journals, chart of accounts, and periods are available when Accounting mode is enabled."}</p><Button asChild className="mt-4"><Link href={`/biz/${workspaceId}/settings`}>{t(locale, "settings")}</Link></Button></Card></Page>;

  if (path === "sales/new") return <BusinessInvoiceForm workspaceId={workspaceId} />;
  if (path === "sales/quick") return <BusinessQuickForm workspaceId={workspaceId} kind="sale" />;
  if (path === "purchases/new") return <BusinessBillForm workspaceId={workspaceId} />;
  if (path === "expenses/new") return <BusinessQuickForm workspaceId={workspaceId} kind="expense" />;
  if (path === "sales") return <Page><Section title={title}><div className="mb-3 flex justify-end"><LinkToSheetButton workspaceId={workspaceId} source="Penjualan" /></div><InvoiceList workspaceId={workspaceId} /></Section></Page>;
  if (path === "sales/recurring") return <Page><Section title={title}><Card><p className="text-body-sm text-muted">{locale === "id" ? "Faktur berulang termasuk prioritas P2." : "Recurring invoices are a P2 feature."}</p></Card></Section></Page>;
  if (path.startsWith("sales/")) return <Page><Section title={title}><InvoiceDetail workspaceId={workspaceId} invoiceId={decodeURIComponent(path.slice("sales/".length))} /></Section></Page>;
  if (path === "purchases") return <Page><Section title={title}><div className="mb-3 flex justify-end"><LinkToSheetButton workspaceId={workspaceId} source="Pembelian" /></div><BillList workspaceId={workspaceId} /></Section></Page>;
  if (path === "settings") return <Page><Section><BusinessSettings workspaceId={workspaceId} /></Section></Page>;
  if (path === "cash") return <Page><Section><BusinessCashAndAccounts workspaceId={workspaceId} dataset={data} accounting={workspace.profile.mode === "accounting"} /></Section></Page>;
  if (path === "accounting/coa") return <Page><Section><div className="mb-3 flex justify-end"><LinkToSheetButton workspaceId={workspaceId} source="Bagan Akun" accountCount={data.accountsByWorkspace[workspaceId]?.length ?? 0} /></div><BusinessChartOfAccounts workspaceId={workspaceId} dataset={data} /></Section></Page>;
  if (path === "contacts") return <Page><Section><BusinessContacts workspaceId={workspaceId} dataset={data} createInitial={createInitial} /></Section></Page>;
  if (path.startsWith("contacts/")) return <Page><Section title={t(locale, "contacts")}><BusinessContactDetail workspaceId={workspaceId} dataset={data} contactId={decodeURIComponent(path.slice("contacts/".length))} /></Section></Page>;
  if (path === "items") return <Page><Section><BusinessItems workspaceId={workspaceId} dataset={data} createInitial={createInitial} /></Section></Page>;
  if (path === "more") return <Page><Section title={title}><BusinessMoreLinks workspaceId={workspaceId} accounting={workspace.profile.mode === "accounting"} locale={locale} /></Section></Page>;
  if (path === "reports") return <Page><Section title={title} description={locale === "id" ? "Ringkasan usaha dari catatan yang terposting." : "Business summary from posted records."}><div className="mb-3 flex justify-end"><LinkToSheetButton workspaceId={workspaceId} source="Laporan" /></div><BusinessReports workspaceId={workspaceId} dataset={data} /></Section></Page>;
  if (path.startsWith("reports/")) return <Page><Section title={title}><div className="mb-3 flex justify-end"><LinkToSheetButton workspaceId={workspaceId} source={`Laporan · ${path.slice("reports/".length)}`} /></div><BusinessReportDetail workspaceId={workspaceId} dataset={data} reportType={path.slice("reports/".length)} /></Section></Page>;
  if (path === "accounting/journal") return <Page><Section><BusinessJournal workspaceId={workspaceId} dataset={data} /></Section></Page>;
  if (path === "accounting/journal/new") return <Page><Section title={title} description={locale === "id" ? "Jurnal manual hanya dapat disimpan jika debit dan kredit sama." : "Manual journals can only be saved when debit and credit match."}><ManualJournalForm workspaceId={workspaceId} dataset={data} /></Section></Page>;
  if (path === "accounting/periods") return <Page><Section><BusinessPeriods workspaceId={workspaceId} dataset={data} lockedThrough={workspace.profile.lockedThrough ?? null} /></Section></Page>;
  if (path === "tax") return <Page><Section><BusinessTax workspaceName={workspace.name} /></Section></Page>;
  if (path === "ai") return <BusinessCopilotChat workspaceId={workspaceId} workspaceName={workspace.name} dataset={data} />;
  if (path === "ai/review") return <Page><Section><BusinessAssistant workspaceId={workspaceId} dataset={data} /></Section></Page>;
  if (path === "workbooks") return <Page><Section><WorkbookCenter workspaceId={workspaceId} workspaceName={workspace.name} /></Section></Page>;
  if (path.startsWith("workbooks/link/")) return <Page><Section><WorkbookLinkDetail workspaceId={workspaceId} linkId={path.slice("workbooks/link/".length)} /></Section></Page>;
  if (path.startsWith("workbooks/")) return <Page><Section><WorkbookDetailPage workspaceId={workspaceId} workbookId={path.slice("workbooks/".length)} /></Section></Page>;
  if (path === "team") return <Page><Section><BusinessTeam /></Section></Page>;
  if (path === "owner-flow") return <BusinessOwnerFlow workspaceId={workspaceId} />;
  if (path === "move") return <BusinessMovePage workspaceId={workspaceId} dataset={data} />;

  return <Page className="grid gap-5"><h1 className="text-h1 font-h1">{title}</h1><Card><p className="text-body-sm text-muted">{t(locale, "setupHint")}</p><p className="mt-3 text-caption text-muted">{workspace.name} · {workspace.profile.mode === "simple" ? t(locale, "simpleMode") : t(locale, "accountingMode")}</p></Card></Page>;
}
