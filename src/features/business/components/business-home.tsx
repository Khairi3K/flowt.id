"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { animate, MotionConfig, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Eye, EyeOff, FilePlus2, ReceiptText, Ellipsis, Wallet, CirclePlus, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { EmptyIllustration } from "@/components/illustrations/empty-illustration";
import { Robot } from "@/components/illustrations/robot";
import { useBusinessWorkspace, useSetActiveBusiness } from "@/data/repositories/business-hooks";
import { useBusinessWorkspaceStore } from "@/stores/business-workspace";
import { buildAging, buildIncomeStatement, deriveInvoiceStatus } from "@/domain/business/accounting";
import { buildCashBalanceHistory, type CashBalancePoint } from "@/domain/business/cash-balance-history";
import { formatLocalDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t } from "@/i18n/business";
import { businessHomeCopy } from "@/i18n/business-home";
import { AgingBar, EntityIcon, ListRow } from "./business-ui";
import { CopilotHomeStatus } from "@/features/business/copilot/copilot-ui";

const homeMotionContainer = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } } as const;
const homeMotionBlock = { hidden: { opacity: 0.92, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: "easeOut" } } } as const;

function TickerDigits({ amountMinor, hidden }: { amountMinor: number; hidden: boolean }) {
  const value = useMotionValue(0);
  const formatted = useTransform(value, (amount) => formatMoney(Math.round(amount), "IDR").replace(/^Rp/u, ""));
  const firstRun = useRef(true);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    const controls = animate(value, amountMinor, { duration: reduceMotion ? 0 : firstRun.current ? 0.7 : 0.12, ease: "easeOut" });
    firstRun.current = false;
    return controls.stop;
  }, [amountMinor, reduceMotion, value]);
  return <motion.span aria-hidden="true">{hidden ? "••••••" : formatted}</motion.span>;
}

function ScrubChart({ points, selected, onSelect, onRelease, locale }: { points: readonly CashBalancePoint[]; selected: number | null; onSelect: (index: number) => void; onRelease: () => void; locale: "id" | "en" }) {
  const values = points.map((point) => point.amountMinor);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = Math.max(high - low, Math.max(Math.abs(high) * 0.04, 1));
  const coordinates = values.map((value, index) => ({ x: points.length < 2 ? 195 : 8 + (index / (points.length - 1)) * 374, y: 88 - ((value - low) / span) * 68 }));
  const line = coordinates.map(({ x, y }, index) => `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${coordinates.at(-1)?.x ?? 382},104 L${coordinates[0]?.x ?? 8},104 Z`;
  const chooseAt = (clientX: number, rect: DOMRect) => onSelect(Math.max(0, Math.min(points.length - 1, Math.round(((clientX - rect.left) / rect.width) * (points.length - 1)))));
  const activeIndex = selected ?? Math.max(0, points.length - 1);
  const activePoint = points[activeIndex];
  const active = coordinates[activeIndex];
  return <div
    className="biz-scrub-chart"
    role="slider"
    tabIndex={0}
    aria-label={businessHomeCopy[locale].balanceChart}
    aria-valuemin={0}
    aria-valuemax={Math.max(0, points.length - 1)}
    aria-valuenow={activeIndex}
    aria-valuetext={activePoint ? `${formatLocalDate(activePoint.date, "d MMMM yyyy", locale)}, ${formatMoney(activePoint.amountMinor, "IDR")}` : ""}
    onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); chooseAt(event.clientX, event.currentTarget.getBoundingClientRect()); }}
    onPointerMove={(event) => { if (event.buttons === 1) chooseAt(event.clientX, event.currentTarget.getBoundingClientRect()); }}
    onPointerUp={onRelease}
    onPointerCancel={onRelease}
    onKeyDown={(event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      onSelect(Math.max(0, Math.min(points.length - 1, activeIndex + (event.key === "ArrowRight" ? 1 : -1))));
    }}
    onBlur={onRelease}
  >
    <svg viewBox="0 0 390 112" role="img" aria-hidden="true" preserveAspectRatio="none">
      <defs><linearGradient id="biz-cash-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--biz-mint)" stopOpacity=".22" /><stop offset="100%" stopColor="var(--biz-mint)" stopOpacity="0" /></linearGradient></defs>
      {values.length <= 1 && <path d="M8 56 C76 48 104 62 170 54 S278 46 382 56" className="biz-scrub-chart__ghost" />}
      {values.length > 1 && <><path d={area} fill="url(#biz-cash-area)" /><path d={line} className="biz-scrub-chart__line" /></>}
      {active && <><line x1={active.x} x2={active.x} y1="8" y2="104" className="biz-scrub-chart__cursor" /><circle cx={active.x} cy={active.y} r="5" className="biz-scrub-chart__point" /></>}
    </svg>
    {selected !== null && activePoint && <span className="biz-scrub-chart__tooltip" style={{ left: `${((active?.x ?? 8) / 390) * 100}%` }}>{formatLocalDate(activePoint.date, "d MMM", locale)} · {formatMoney(activePoint.amountMinor, "IDR")}</span>}
  </div>;
}

function MarginRing({ value, label }: { value: number; label: string }) {
  const percent = Math.max(0, Math.min(100, value));
  return <div className="biz-margin-ring" role="img" aria-label={`${label}: ${value}%`} style={{ "--ring-progress": `${percent * 3.6}deg` } as CSSProperties}><span>{value}%</span></div>;
}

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

function localDay(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function daysLate(dueDate: string, today: string): number {
  return Math.max(0, Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${dueDate}T00:00:00Z`)) / 86_400_000));
}

export function BusinessHome({ workspaceId }: { workspaceId: string }) {
  const locale = useLocale();
  const homeText = businessHomeCopy[locale];
  const router = useRouter();
  const setActiveBusiness = useSetActiveBusiness();
  const setStoreId = useBusinessWorkspaceStore((state) => state.setActiveWorkspaceId);
  const query = useBusinessWorkspace(workspaceId);
  const [cashRange, setCashRange] = useState<7 | 30 | 90>(30);
  const [scrubbedIndex, setScrubbedIndex] = useState<number | null>(null);
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [compactHero, setCompactHero] = useState(false);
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
  useEffect(() => {
    const container = document.querySelector<HTMLElement>(".business-main");
    const updateCompactHero = () => {
      const scrollTop = window.matchMedia("(min-width: 640px)").matches ? container?.scrollTop ?? 0 : window.scrollY;
      setCompactHero(scrollTop > 180);
    };
    updateCompactHero();
    container?.addEventListener("scroll", updateCompactHero, { passive: true });
    window.addEventListener("scroll", updateCompactHero, { passive: true });
    return () => { container?.removeEventListener("scroll", updateCompactHero); window.removeEventListener("scroll", updateCompactHero); };
  }, []);
  useEffect(() => {
    if (!query.data) return;
    const { dataset } = query.data;
    const accounts = dataset.accountsByWorkspace[workspaceId] ?? [];
    const journals = (dataset.journalsByWorkspace[workspaceId] ?? []).filter((journal) => journal.posted);
    const today = jakartaToday();
    const points = buildCashBalanceHistory(accounts, journals, today, cashRange);
    const currentBalance = points.at(-1)?.amountMinor ?? 0;
    const amount = scrubbedIndex === null ? currentBalance : points[scrubbedIndex]?.amountMinor ?? currentBalance;
    const display = balanceHidden ? "••••••" : formatMoney(amount, "IDR");
    const frame = window.requestAnimationFrame(() => window.dispatchEvent(new CustomEvent("flowt:business-balance", { detail: { display, ariaLabel: balanceHidden ? businessHomeCopy[locale].hiddenBalance : formatMoney(amount, "IDR") } })));
    return () => window.cancelAnimationFrame(frame);
  }, [balanceHidden, cashRange, locale, query.data, scrubbedIndex, workspaceId]);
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
  const cashAccounts = accounts.filter((account) => account.code === "1-1000" || account.code === "1-1001");
  const cashCodes = new Set(cashAccounts.map((account) => account.code));
  const cashTotal = buildCashBalanceHistory(cashAccounts, journals, today, 1)[0]?.amountMinor ?? 0;
  const invoiceOpen = invoices.filter((invoice) => invoice.totalMinor > invoice.paidMinor);
  const billOpen = bills.filter((bill) => bill.totalMinor > bill.paidMinor);
  const receivableTotal = invoiceOpen.reduce((sum, invoice) => sum + invoice.totalMinor - invoice.paidMinor, 0);
  const payableTotal = billOpen.reduce((sum, bill) => sum + bill.totalMinor - bill.paidMinor, 0);
  const receivableAging = buildAging(invoiceOpen.map((invoice) => ({ dueDate: invoice.dueDate, openMinor: invoice.totalMinor - invoice.paidMinor })), today);
  const payableAging = buildAging(billOpen.map((bill) => ({ dueDate: bill.dueDate, openMinor: bill.totalMinor - bill.paidMinor })), today);
  const overdueInvoices = invoiceOpen.filter((invoice) => deriveInvoiceStatus(invoice, today, invoice.sent ?? true) === "terlambat");
  const overdueBills = billOpen.filter((bill) => bill.dueDate < today);
  const postedEvents = new Set(journals.map((journal) => journal.sourceEvent));
  const setupSteps = [
    { key: "sale", label: locale === "id" ? "Catat penjualan pertama" : "Record your first sale", done: postedEvents.has("cash_sale") || postedEvents.has("sales_invoice"), href: `/biz/${workspaceId}/sales/quick`, icon: "sale" },
    { key: "contact", label: locale === "id" ? "Tambahkan pelanggan" : "Add a customer", done: (dataset.contactsByWorkspace?.[workspaceId]?.length ?? 0) > 0, href: `/biz/${workspaceId}/contacts?create=1`, icon: "contact" },
    { key: "expense", label: locale === "id" ? "Catat biaya usaha" : "Record a business expense", done: postedEvents.has("cash_expense"), href: `/biz/${workspaceId}/expenses/new`, icon: "expense" },
  ];
  const completedSetup = setupSteps.filter((step) => step.done).length;
  const hasHistoricalCashActivity = journals.some((journal) => !["owner_flow", "owner_contribution", "owner_withdrawal", "opening_balance"].includes(journal.sourceEvent) && journal.lines.some((line) => cashCodes.has(line.accountCode)));
  const cashHistory = hasHistoricalCashActivity ? buildCashBalanceHistory(cashAccounts, journals, today, cashRange) : [];
  const displayedBalance = scrubbedIndex === null ? cashTotal : cashHistory[scrubbedIndex]?.amountMinor ?? cashTotal;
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
  const monthCashTotals = monthJournals.filter((journal) => journal.sourceEvent !== "owner_flow").reduce((totals, journal) => {
    for (const line of journal.lines) {
      if (!cashCodes.has(line.accountCode)) continue;
      totals.inMinor += line.debitMinor;
      totals.outMinor += line.creditMinor;
    }
    return totals;
  }, { inMinor: 0, outMinor: 0 });
  const revenue = monthJournals.flatMap((journal) => journal.lines).filter((line) => line.accountType === "revenue").reduce((total, line) => total + line.creditMinor - line.debitMinor, 0);
  const margin = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;
  const cashSummary = locale === "id" ? `Masuk ${formatMoney(rangeIn, "IDR")}, keluar ${formatMoney(rangeOut, "IDR")}.` : `In ${formatMoney(rangeIn, "IDR")}, out ${formatMoney(rangeOut, "IDR")}.`;
  const showAmount = (amount: number) => amount === 0 ? "—" : formatMoney(amount, "IDR");
  const tasks = [
    ...overdueInvoices.slice(0, 2).map((invoice) => ({ key: invoice.id, label: invoice.contactName, detail: locale === "id" ? `Terlambat ${daysLate(invoice.dueDate, today)} hari` : `${daysLate(invoice.dueDate, today)} days overdue`, amount: invoice.totalMinor - invoice.paidMinor, href: `/biz/${workspaceId}/sales/${invoice.id}`, icon: "invoice" })),
    ...overdueBills.slice(0, 2).map((bill) => ({ key: bill.id, label: bill.contactName, detail: locale === "id" ? `Tagihan terlambat ${daysLate(bill.dueDate, today)} hari` : `Bill overdue ${daysLate(bill.dueDate, today)} days`, amount: bill.totalMinor - bill.paidMinor, href: `/biz/${workspaceId}/purchases`, icon: "bill" })),
  ].slice(0, 3);
  const recent = journals.toSorted((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const periodLabel = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", { month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date());

  return <MotionConfig reducedMotion="user"><motion.main initial="hidden" animate="show" variants={homeMotionContainer} data-template="T1" className={`biz-home-page${compactHero ? " is-compact" : ""}`}>
    <motion.section variants={homeMotionBlock} className="biz-home-hero" aria-label={homeText.overview}>
      <div className="biz-home-hero__content"><p className="biz-home-hero__eyebrow">{homeText.businessBalance}<span aria-hidden="true"> · </span>{periodLabel}</p><h1>{dataset.workspaces.length > 1 ? <button type="button" className="biz-home-workspace-trigger" aria-haspopup="dialog" aria-expanded={workspacePickerOpen} onClick={() => setWorkspacePickerOpen(true)}><span>{workspace.name}</span><ChevronDown aria-hidden="true" /></button> : <span className="biz-home-name">{workspace.name}</span>}</h1></div>
      <div className="biz-home-balance" data-headline="business-cash-balance"><div className="biz-home-balance__label"><span>{homeText.cashBank}</span><button type="button" aria-label={balanceHidden ? homeText.showBalance : homeText.hideBalance} onClick={() => setBalanceHidden((hidden) => !hidden)}>{balanceHidden ? <Eye /> : <EyeOff />}</button></div><p className="biz-home-balance__amount" data-star="business-cash-balance"><span className="biz-home-balance__currency" aria-hidden="true">Rp</span><TickerDigits amountMinor={displayedBalance} hidden={balanceHidden} /></p>
        <ScrubChart points={cashHistory} selected={scrubbedIndex} onSelect={setScrubbedIndex} onRelease={() => { if (scrubbedIndex !== null) navigator.vibrate?.(6); setScrubbedIndex(null); }} locale={locale} />
        {!hasHistoricalCashActivity && <p className="biz-home-graph-hint">{homeText.emptyGraphHint}</p>}
        <div className="biz-home-range" role="group" aria-label={homeText.balanceRange}>{([7, 30, 90] as const).map((days) => <button key={days} type="button" aria-pressed={cashRange === days} onClick={() => { setCashRange(days); setScrubbedIndex(null); }}>{days === 7 ? homeText.sevenDays : days === 30 ? homeText.thirtyDays : homeText.ninetyDays}</button>)}</div>
      </div>
    </motion.section>
    <motion.section variants={homeMotionBlock} className="biz-home-movement" aria-label={`${homeText.cashIn} · ${homeText.cashOut}`}>
      <div><ArrowDownLeft aria-hidden="true" /><span><small>{homeText.cashIn}</small><strong>{showAmount(monthCashTotals.inMinor)}</strong></span></div>
      <div><ArrowUpRight aria-hidden="true" /><span><small>{homeText.cashOut}</small><strong>{showAmount(monthCashTotals.outMinor)}</strong></span></div>
    </motion.section>
    <motion.div variants={homeMotionBlock} className="biz-home-content">
      {saveNotice && <p role="status" className="biz-save-notice">{saveNotice.message}</p>}
      <section className="biz-home-actions" aria-label={homeText.actions}>
        <Link href={`/biz/${workspaceId}/sales/quick`}><span><ArrowDownLeft /></span><strong>{homeText.recordSale}</strong></Link>
        <Link href={`/biz/${workspaceId}/sales/new`}><span><FilePlus2 /></span><strong>{homeText.newInvoice}</strong></Link>
        <Link href={`/biz/${workspaceId}/expenses/new`}><span><ArrowUpRight /></span><strong>{homeText.recordExpense}</strong></Link>
        <Link href={`/biz/${workspaceId}/more`}><span><Ellipsis /></span><strong>{homeText.more}</strong></Link>
      </section>
      <section className="biz-home-section biz-home-attention"><div className="biz-section-heading"><h2>{tasks.length ? homeText.needsAttention : completedSetup === setupSteps.length ? homeText.allSet : homeText.gettingStarted}</h2><span>{tasks.length ? tasks.length : `${completedSetup}/${setupSteps.length}`}</span></div>
        {tasks.length ? <div className="biz-home-task-strip">{tasks.map((task) => <Link className="biz-home-task" key={task.key} href={task.href}><span className="biz-home-task__icon"><EntityIcon kind={task.icon} /></span><span><strong>{task.label}</strong><small>{task.detail}</small></span><b>{formatMoney(task.amount, "IDR")}</b><ChevronRight aria-hidden="true" /></Link>)}</div> : <div className="biz-home-setup-strip">{setupSteps.map((step) => <Link key={step.key} href={step.done ? `/biz/${workspaceId}/sales` : step.href} className={`biz-home-setup-step${step.done ? " is-done" : ""}`}><span className="biz-home-setup-step__icon">{step.done ? <Check /> : step.icon === "sale" ? <ReceiptText /> : step.icon === "contact" ? <CirclePlus /> : <Wallet />}</span><span><small>{step.done ? homeText.done : homeText.next}</small><strong>{step.label}</strong></span><ChevronRight aria-hidden="true" /></Link>)}</div>}
      </section>
      <section className="biz-home-ai"><span className="biz-home-ai__copy"><Link href={`/biz/${workspaceId}/ai`}><strong>{homeText.askAi}</strong></Link><span>{homeText.askAiHint}</span><CopilotHomeStatus workspaceId={workspaceId} /></span><Robot variant="bust" size={120} /><Link href={`/biz/${workspaceId}/ai`} aria-label={homeText.openAi}><ChevronRight aria-hidden="true" /></Link></section>
      <section className="biz-home-section biz-home-bento"><div className="biz-section-heading"><h2>{homeText.businessOverview}</h2><Link href={`/biz/${workspaceId}/reports`}>{homeText.reports}<ArrowRight aria-hidden="true" /></Link></div>
        <div className="biz-home-bento__grid"><Link href={`/biz/${workspaceId}/cash`} className="biz-home-cashflow"><span>{homeText.cashFlow}</span><strong>{showAmount(rangeIn - rangeOut)}</strong><small>{homeText.netLast30}</small><div className="biz-home-bars" aria-label={cashSummary}>{cashFlow.map((row) => { const max = Math.max(...cashFlow.map((item) => Math.max(item.inMinor, item.outMinor)), 1); return <span key={row.label} title={`${row.label}: ${formatMoney(row.inMinor - row.outMinor, "IDR")}`}><i style={{ height: `${Math.max(8, (row.inMinor / max) * 100)}%` }} /><i style={{ height: `${Math.max(5, (row.outMinor / max) * 100)}%` }} /></span>; })}</div></Link>
          <Link href={`/biz/${workspaceId}/sales`} className="biz-home-metric"><span>{homeText.receivables}</span><strong>{showAmount(receivableTotal)}</strong><AgingBar labels={[homeText.notDue, homeText.aging31, homeText.aging61, homeText.aging90]} values={[receivableAging.current, receivableAging.days31to60, receivableAging.days61to90, receivableAging.over90]} /></Link>
          <Link href={`/biz/${workspaceId}/purchases`} className="biz-home-metric"><span>{homeText.supplierBills}</span><strong>{showAmount(payableTotal)}</strong><AgingBar labels={[homeText.notDue, homeText.aging31, homeText.aging61, homeText.aging90]} values={[payableAging.current, payableAging.days31to60, payableAging.days61to90, payableAging.over90]} /></Link>
          <Link href={`/biz/${workspaceId}/reports/profit-loss`} className="biz-home-profit"><span>{homeText.netProfit}</span><strong>{showAmount(profit)}</strong><MarginRing value={margin} label={homeText.margin} /></Link></div>
      </section>
      <section className="biz-home-section biz-home-activity"><div className="biz-section-heading"><h2>{homeText.recentActivity}</h2><Link href={`/biz/${workspaceId}/accounting/journal`}>{homeText.seeAll}<ArrowRight aria-hidden="true" /></Link></div>
        <div className="biz-activity-list">{recent.length ? recent.map((journal, index) => { const meta = sourceLabels[journal.sourceEvent] ?? { id: journal.memo, en: journal.memo, kind: "journal" }; const cashIn = journal.lines.reduce((sum, line) => sum + (cashCodes.has(line.accountCode) ? line.debitMinor : 0), 0); const cashOut = journal.lines.reduce((sum, line) => sum + (cashCodes.has(line.accountCode) ? line.creditMinor : 0), 0); const amount = cashIn > 0 ? cashIn : -cashOut; const previous = recent[index - 1]; const showDay = index === 0 || previous?.date !== journal.date; return <div key={journal.id} className={saveNotice?.journalId === journal.id ? "biz-activity-highlight" : undefined}>{showDay && <p className="biz-activity-day">{formatLocalDate(journal.date, "d MMM yyyy", locale)}</p>}<ListRow name={meta[locale]} detail={`${homeText.businessCash} · ${formatLocalDate(journal.date, "d MMM", locale)}`} amount={amount || undefined} icon={meta.kind} href={`/biz/${workspaceId}/accounting/journal`} /></div>; }) : <div className="biz-home-empty"><EmptyIllustration name="receipt" /><span>{homeText.activityEmpty}</span></div>}</div>
      </section>
    </motion.div>
    <ResponsiveDialog open={workspacePickerOpen} onOpenChange={setWorkspacePickerOpen} title={t(locale, "selectBusiness")}><ul className="grid gap-2">{dataset.workspaces.map((item) => <li key={item.id}><button type="button" aria-current={item.id === workspaceId ? "page" : undefined} className="biz-workspace-option" onClick={async () => { if (item.id === workspaceId) { setWorkspacePickerOpen(false); return; } await setActiveBusiness.mutateAsync(item.id); setStoreId(item.id); setWorkspacePickerOpen(false); router.push(`/biz/${item.id}`); }}><span className="truncate">{item.name}</span>{item.id === workspaceId && <span className="text-caption text-muted">{t(locale, "activeBusiness")}</span>}</button></li>)}</ul></ResponsiveDialog>
  </motion.main></MotionConfig>;
}
