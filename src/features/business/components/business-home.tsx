"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownLeft, ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { FlowPattern } from "@/components/illustrations/flow-pattern";
import { useBusinessWorkspace, useSetActiveBusiness } from "@/data/repositories/business-hooks";
import { useBusinessWorkspaceStore } from "@/stores/business-workspace";
import { buildAging, buildIncomeStatement, deriveInvoiceStatus } from "@/domain/business/accounting";
import { formatLocalDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t } from "@/i18n/business";
import { AgingBar, CashFlowChart, EntityIcon, KpiCard, ListRow, SectionHeader, StatusChip } from "./business-ui";
import { AskFlowtCard } from "@/components/patterns/ask-flowt-card";
import { CopilotHomeStatus } from "@/features/business/copilot/copilot-ui";

const sourceLabels: Record<string, { id: string; en: string; kind: string }> = {
  sales_invoice: { id: "Penjualan dengan faktur", en: "Invoice sale", kind: "invoice" },
  invoice_payment: { id: "Pembayaran faktur", en: "Invoice payment", kind: "sale" },
  cash_sale: { id: "Penjualan tunai", en: "Cash sale", kind: "sale" },
  purchase_bill: { id: "Tagihan pembelian", en: "Purchase bill", kind: "bill" },
  bill_payment: { id: "Pembayaran tagihan", en: "Bill payment", kind: "bill" },
  cash_expense: { id: "Biaya usaha", en: "Business expense", kind: "expense" },
  owner_contribution: { id: "Setoran modal", en: "Owner contribution", kind: "owner" },
  owner_withdrawal: { id: "Prive", en: "Owner withdrawal", kind: "owner" },
  cash_transfer: { id: "Pindah dana", en: "Cash transfer", kind: "transfer" },
  bank_fee: { id: "Biaya bank", en: "Bank fee", kind: "expense" },
  reversal: { id: "Jurnal pembalik", en: "Reversal journal", kind: "journal" },
  moved_personal_transaction: { id: "Transaksi dari Pribadi", en: "Moved from Personal", kind: "transfer" },
};

function jakartaToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function monthKey(value: Date): string {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}`;
}

function localDay(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function daysLate(dueDate: string, today: string): number {
  return Math.max(0, Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${dueDate}T00:00:00Z`)) / 86_400_000));
}

export function BusinessHome({ workspaceId }: { workspaceId: string }) {
  const locale = useLocale();
  const router = useRouter();
  const setActiveBusiness = useSetActiveBusiness();
  const setStoreId = useBusinessWorkspaceStore((state) => state.setActiveWorkspaceId);
  const query = useBusinessWorkspace(workspaceId);
  const [cashRange, setCashRange] = useState<7 | 30 | 90>(30);
  const [workspacePickerOpen, setWorkspacePickerOpen] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{ message: string; journalId: string } | null>(null);
  useEffect(() => {
    let timer = 0;
    const frame = window.requestAnimationFrame(() => {
      const raw = window.sessionStorage.getItem("flowt:biz:save-notice");
      if (!raw) return;
      window.sessionStorage.removeItem("flowt:biz:save-notice");
      try {
        const notice = JSON.parse(raw) as { message?: unknown; journalId?: unknown };
        if (typeof notice.message === "string" && typeof notice.journalId === "string") {
          setSaveNotice({ message: notice.message, journalId: notice.journalId });
          timer = window.setTimeout(() => setSaveNotice(null), 4000);
        }
      } catch {
        window.sessionStorage.removeItem("flowt:biz:save-notice");
      }
    });
    return () => { window.cancelAnimationFrame(frame); window.clearTimeout(timer); };
  }, []);
  const today = jakartaToday();
  if (query.isPending) return <main className="biz-home-content"><section aria-busy="true" className="biz-setup"><p className="animate-pulse text-body-sm text-muted">{locale === "id" ? "Memuat ringkasan usaha…" : "Loading business summary…"}</p></section></main>;
  if (query.isError) return <main className="biz-home-content"><section role="alert" className="biz-setup"><p>{locale === "id" ? "Ringkasan usaha belum dapat dimuat." : "Could not load the business overview."}</p><Button variant="outline" onClick={() => void query.refetch()}>{locale === "id" ? "Coba lagi" : "Try again"}</Button></section></main>;
  if (!query.data) return <main className="biz-home-content"><section className="biz-setup"><h1>{t(locale, "noBusiness")}</h1><Link className="text-primary" href="/home">{t(locale, "backPersonal")}</Link></section></main>;

  const { workspace, dataset } = query.data;
  const journals = (dataset.journalsByWorkspace[workspaceId] ?? []).filter((journal) => journal.posted);
  const accounts = dataset.accountsByWorkspace[workspaceId] ?? [];
  const invoices = dataset.invoicesByWorkspace[workspaceId] ?? [];
  const bills = dataset.billsByWorkspace[workspaceId] ?? [];
  const currentMonth = today.slice(0, 7);
  const monthJournals = journals.filter((journal) => journal.date.startsWith(currentMonth));
  const profit = buildIncomeStatement(monthJournals).profitMinor;
  const cashCodes = new Set(accounts.filter((account) => account.code === "1-1000" || account.code === "1-1001").map((account) => account.code));
  const cashTotal = accounts.filter((account) => cashCodes.has(account.code)).reduce((total, account) => {
    const delta = journals.flatMap((journal) => journal.lines).filter((line) => line.accountCode === account.code).reduce((sum, line) => sum + line.debitMinor - line.creditMinor, 0);
    return total + account.openingBalanceMinor + delta;
  }, 0);
  const invoiceOpen = invoices.filter((invoice) => invoice.totalMinor > invoice.paidMinor);
  const billOpen = bills.filter((bill) => bill.totalMinor > bill.paidMinor);
  const receivableTotal = invoiceOpen.reduce((sum, invoice) => sum + invoice.totalMinor - invoice.paidMinor, 0);
  const payableTotal = billOpen.reduce((sum, bill) => sum + bill.totalMinor - bill.paidMinor, 0);
  const receivableAging = buildAging(invoiceOpen.map((invoice) => ({ dueDate: invoice.dueDate, openMinor: invoice.totalMinor - invoice.paidMinor })), today);
  const payableAging = buildAging(billOpen.map((bill) => ({ dueDate: bill.dueDate, openMinor: bill.totalMinor - bill.paidMinor })), today);
  const overdueInvoices = invoiceOpen.filter((invoice) => deriveInvoiceStatus(invoice, today, invoice.sent ?? true) === "terlambat");
  const overdueBills = billOpen.filter((bill) => bill.dueDate < today);
  const setupNeeded = journals.length <= 1;
  const cashMonths = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(`${today.slice(0, 7)}-01T00:00:00`);
    date.setMonth(date.getMonth() - (5 - index));
    const key = monthKey(date);
    const items = journals.filter((journal) => journal.date.startsWith(key) && journal.sourceEvent !== "owner_flow");
    const month = items.reduce((totals, journal) => {
      for (const line of journal.lines) {
        if (!cashCodes.has(line.accountCode)) continue;
        totals.inMinor += line.debitMinor;
        totals.outMinor += line.creditMinor;
      }
      return totals;
    }, { inMinor: 0, outMinor: 0 });
    return { label: formatLocalDate(`${key}-01`, "MMM", locale), ...month };
  });
  const todayDate = new Date(`${today}T00:00:00.000Z`);
  const cashBuckets = cashRange === 7 ? Array.from({ length: 7 }, (_, index) => {
    const start = new Date(todayDate);
    start.setUTCDate(start.getUTCDate() - (6 - index));
    return { start: localDay(start), end: localDay(start), label: formatLocalDate(localDay(start), "d MMM", locale) };
  }) : cashRange === 30 ? Array.from({ length: 5 }, (_, index) => {
    const start = new Date(todayDate);
    start.setUTCDate(start.getUTCDate() - 29 + index * 7);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 6);
    if (index === 4) end.setTime(todayDate.getTime());
    return { start: localDay(start), end: localDay(end), label: formatLocalDate(localDay(start), "d MMM", locale) };
  }) : Array.from({ length: 3 }, (_, index) => {
    const start = new Date(todayDate);
    start.setUTCDate(start.getUTCDate() - 89 + index * 30);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 29);
    if (index === 2) end.setTime(todayDate.getTime());
    return { start: localDay(start), end: localDay(end), label: formatLocalDate(localDay(start), "d MMM", locale) };
  });
  const cashFlow = cashBuckets.map((bucket) => {
    const entries = journals.filter((journal) => journal.sourceEvent !== "owner_flow" && journal.date >= bucket.start && journal.date <= bucket.end);
    return entries.reduce((total, journal) => {
      for (const line of journal.lines) {
        if (!cashCodes.has(line.accountCode)) continue;
        total.inMinor += line.debitMinor;
        total.outMinor += line.creditMinor;
      }
      return total;
    }, { label: bucket.label, inMinor: 0, outMinor: 0 });
  });
  const rangeIn = cashFlow.reduce((sum, row) => sum + row.inMinor, 0);
  const rangeOut = cashFlow.reduce((sum, row) => sum + row.outMinor, 0);
  const cashSummary = locale === "id" ? `Masuk ${formatMoney(rangeIn, "IDR")}, keluar ${formatMoney(rangeOut, "IDR")}.` : `In ${formatMoney(rangeIn, "IDR")}, out ${formatMoney(rangeOut, "IDR")}.`;
  const showAmount = (amount: number) => amount === 0 ? "—" : formatMoney(amount, "IDR");
  const tasks = [
    ...overdueInvoices.slice(0, 2).map((invoice) => ({ key: invoice.id, label: invoice.contactName, detail: locale === "id" ? `Terlambat ${daysLate(invoice.dueDate, today)} hari` : `${daysLate(invoice.dueDate, today)} days overdue`, amount: invoice.totalMinor - invoice.paidMinor, href: `/biz/${workspaceId}/sales/${invoice.id}`, icon: "invoice" })),
    ...overdueBills.slice(0, 2).map((bill) => ({ key: bill.id, label: bill.contactName, detail: locale === "id" ? `Tagihan terlambat ${daysLate(bill.dueDate, today)} hari` : `Bill overdue ${daysLate(bill.dueDate, today)} days`, amount: bill.totalMinor - bill.paidMinor, href: `/biz/${workspaceId}/purchases`, icon: "bill" })),
  ].slice(0, 3);
  const recent = journals.toSorted((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const periodLabel = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", { month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date());

  return <main data-template="T1" className="biz-home-content">
    <section className="biz-home-hero" aria-label={locale === "id" ? "Ringkasan usaha" : "Business overview"}>
      <FlowPattern className="biz-home-hero__pattern" />
      <div className="biz-home-hero__content"><h1>{dataset.workspaces.length > 1 ? <button type="button" className="biz-home-workspace-trigger" aria-haspopup="dialog" aria-expanded={workspacePickerOpen} onClick={() => setWorkspacePickerOpen(true)}>{workspace.name}<ChevronDown aria-hidden="true" /></button> : workspace.name}</h1><p>{periodLabel}</p></div>
    </section>
    <div className="biz-home-overlap">
      <section className="biz-home-balance" data-headline="business-cash-balance">
        <p className="biz-home-balance__label">{locale === "id" ? "Saldo kas & bank" : "Cash & bank balance"}</p>
        <p className="biz-home-balance__amount">{formatMoney(cashTotal, "IDR")}</p>
        <p className="biz-home-balance__change">{locale === "id" ? "Saldo tercatat dari jurnal usaha" : "Recorded balance from business journals"}</p>
        <div className="biz-home-balance__split"><div><span>{locale === "id" ? "Masuk bulan ini" : "In this month"}</span><strong>{showAmount(cashMonths[5]?.inMinor ?? 0)}</strong></div><div><span>{locale === "id" ? "Keluar bulan ini" : "Out this month"}</span><strong>{showAmount(cashMonths[5]?.outMinor ?? 0)}</strong></div></div>
        <Link className="biz-home-balance__link" href={`/biz/${workspaceId}/cash`}>{locale === "id" ? "Aktivitas kas" : "Cash activity"}<ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
    </div>
    <div className="biz-home-content">
      {saveNotice && <p role="status" className="biz-save-notice">{saveNotice.message}</p>}
      <section className="biz-home-section">
        <SectionHeader title={locale === "id" ? "Perlu tindakan" : "Needs attention"} href={`/biz/${workspaceId}/sales`} actionLabel={t(locale, "viewAll")} />
        {tasks.length ? <div className="biz-task-list">{tasks.map((task) => <Link className="biz-task-row" key={task.key} href={task.href}><EntityIcon kind={task.icon} /><span className="biz-task-row__text"><strong>{task.label}</strong><small>{task.detail}</small></span><span className="biz-task-row__amount">{formatMoney(task.amount, "IDR")}</span><StatusChip status="overdue" /></Link>)}</div> : setupNeeded ? <div className="biz-setup"><div className="flex items-center justify-between gap-3"><strong>{locale === "id" ? "Selesaikan penyiapan" : "Complete setup"}</strong><span className="text-caption text-muted">{journals.length > 0 ? "2/4" : "1/4"}</span></div><div className="biz-setup__progress"><span style={{ width: journals.length > 0 ? "50%" : "25%" }} /></div><div className="biz-setup__item biz-setup__item--done"><span className="biz-setup__check"><ArrowDownLeft size={14} aria-hidden="true" /></span>{locale === "id" ? "Buat ruang kerja" : "Create a workspace"}</div><Link href={`/biz/${workspaceId}/sales/quick`} className="biz-setup__item"><span className="biz-setup__check" />{locale === "id" ? "Catat penjualan pertama" : "Record the first sale"}<ArrowRight className="ml-auto" size={16} aria-hidden="true" /></Link></div> : <div className="biz-setup biz-setup--ready">{locale === "id" ? "Semua beres. Tidak ada yang perlu ditindak." : "All clear. Nothing needs your attention."}</div>}
      </section>
      <div className="grid gap-2"><AskFlowtCard href={`/biz/${workspaceId}/ai`} business /><CopilotHomeStatus workspaceId={workspaceId} /></div>

      <section className="biz-home-section">
        <SectionHeader title={locale === "id" ? "Piutang & tagihan" : "Receivables & bills"} />
        <div className="biz-home-kpis">
          <KpiCard label={locale === "id" ? "Belum dibayar pelanggan" : "Unpaid by customers"} amountMinor={receivableTotal} quietZero><AgingBar labels={locale === "id" ? ["Belum jatuh tempo / 1–30 hari", "31–60 hari", "61–90 hari", ">90 hari"] : ["Not yet due / 1–30 days", "31–60 days", "61–90 days", ">90 days"]} values={[receivableAging.current, receivableAging.days31to60, receivableAging.days61to90, receivableAging.over90]} /></KpiCard>
          <KpiCard label={locale === "id" ? "Tagihan belum dibayar" : "Unpaid bills"} amountMinor={payableTotal} quietZero><AgingBar labels={locale === "id" ? ["Belum jatuh tempo / 1–30 hari", "31–60 hari", "61–90 hari", ">90 hari"] : ["Not yet due / 1–30 days", "31–60 days", "61–90 days", ">90 days"]} values={[payableAging.current, payableAging.days31to60, payableAging.days61to90, payableAging.over90]} /></KpiCard>
        </div>
        <p className="biz-home-profit">{locale === "id" ? "Laba bersih bulan ini" : "Net profit this month"}<strong>{showAmount(profit)}</strong></p>
      </section>

      <section className="biz-home-section">
        <div className="biz-section-heading"><h2>{locale === "id" ? "Arus kas" : "Cash flow"}</h2><div className="biz-range-switch" role="group" aria-label={locale === "id" ? "Rentang arus kas" : "Cash flow range"}>{([7, 30, 90] as const).map((days) => <button key={days} type="button" aria-pressed={cashRange === days} onClick={() => setCashRange(days)}>{days} {locale === "id" ? "hari" : "days"}</button>)}</div></div>
        <div className="biz-chart-card"><div className="biz-chart-summary"><span>{locale === "id" ? "Bersih" : "Net"}</span><strong>{showAmount(rangeIn - rangeOut)}</strong></div><CashFlowChart data={cashFlow} summary={cashSummary} locale={locale} /></div>
      </section>

      <section className="biz-home-section">
        <SectionHeader title={locale === "id" ? "Aktivitas terbaru" : "Recent activity"} href={`/biz/${workspaceId}/accounting/journal`} actionLabel={t(locale, "viewAll")} />
        <div className="biz-activity-list">{recent.length ? recent.map((journal, index) => {
          const meta = sourceLabels[journal.sourceEvent] ?? { id: journal.memo, en: journal.memo, kind: "journal" };
          const cashIn = journal.lines.reduce((sum, line) => sum + (cashCodes.has(line.accountCode) ? line.debitMinor : 0), 0);
          const cashOut = journal.lines.reduce((sum, line) => sum + (cashCodes.has(line.accountCode) ? line.creditMinor : 0), 0);
          const amount = cashIn > 0 ? cashIn : -cashOut;
          const previous = recent[index - 1];
          const showDay = index === 0 || previous?.date !== journal.date;
          return <div key={journal.id} className={saveNotice?.journalId === journal.id ? "biz-activity-highlight" : undefined}>{showDay && <p className="biz-activity-day">{formatLocalDate(journal.date, "d MMM yyyy", locale)}</p>}<ListRow name={meta[locale]} detail={`${locale === "id" ? "Kas usaha" : "Business cash"} · ${formatLocalDate(journal.date, "d MMM", locale)}`} amount={amount || undefined} icon={meta.kind} href={`/biz/${workspaceId}/accounting/journal`} /></div>;
        }) : <div className="biz-setup">{locale === "id" ? "Aktivitas usaha akan muncul di sini." : "Business activity will appear here."}</div>}</div>
      </section>
    </div>
    <ResponsiveDialog open={workspacePickerOpen} onOpenChange={setWorkspacePickerOpen} title={t(locale, "selectBusiness")}>
      <ul className="grid gap-2">{dataset.workspaces.map((item) => <li key={item.id}><button type="button" aria-current={item.id === workspaceId ? "page" : undefined} className="flex min-h-control-lg w-full items-center justify-between rounded-control border border-line px-3 text-left" onClick={async () => { if (item.id === workspaceId) { setWorkspacePickerOpen(false); return; } await setActiveBusiness.mutateAsync(item.id); setStoreId(item.id); setWorkspacePickerOpen(false); router.push(`/biz/${item.id}`); }}><span className="truncate">{item.name}</span>{item.id === workspaceId && <span className="text-caption text-muted">{t(locale, "activeBusiness")}</span>}</button></li>)}</ul>
    </ResponsiveDialog>
  </main>;
}
