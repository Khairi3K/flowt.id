"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { financialReport } from "@/domain/financial-report";
import { useRepositoryData } from "@/data/repositories/hooks";
import { Card } from "@/components/ui/card";
import { SelectField } from "@/components/ui/select-field";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/money";
import { jakartaDate } from "@/lib/dates";
import { translate } from "@/i18n/use-t";

const Chart = dynamic(() => import("@/components/charts/financial-report-chart").then((module) => module.FinancialReportChart), { ssr: false, loading: () => <Skeleton className="h-56 w-full" /> });
const money = (amount: number, currency: "IDR" | "USD" | "SGD" | "MYR") => formatMoney(amount, currency);
const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate("id", key, values);

export function ReportsDashboard() {
  const query = useRepositoryData(); const router = useRouter(); const params = useSearchParams();
  const today = jakartaDate(); const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(params.get("month") ?? "") ? params.get("month")! : today.slice(0, 7);
  const accountId = params.get("account") || undefined; const data = query.data;
  const report = useMemo(() => data ? financialReport(data, { month, accountId, ...(params.get("start") && params.get("end") ? { startDate: params.get("start")!, endDate: params.get("end")! } : {}) }) : null, [data, month, accountId, params]);
  function update(name: string, value: string) { updateMany([[name, value]]); }
  function updateMany(entries: [string, string][]) { const next = new URLSearchParams(params.toString()); for (const [name, value] of entries) { if (value) next.set(name, value); else next.delete(name); } router.replace(`/reports?${next.toString()}`, { scroll: false }); }
  if (query.isPending) return <main className="mx-auto grid max-w-5xl gap-4 p-4"><Skeleton className="h-14" /><Skeleton className="h-48" /></main>;
  if (!data || !report) return <main className="mx-auto max-w-5xl p-4"><p role="alert">Laporan belum bisa dimuat.</p></main>;
  const periodKey = params.get("start") && params.get("end") ? "custom" : "month";
  return <main className="mx-auto grid max-w-5xl gap-4 p-4 pb-24 lg:pb-8">
    <header className="-mx-4 -mt-4 bg-primary px-4 pb-6 pt-4 text-on-primary"><p className="text-caption">{t("reportSummary")}</p><h1 className="text-h1 font-title">{t("reportTitle")}</h1></header>
    <Card className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <div className="col-span-2 sm:col-span-1"><SelectField label={t("reportPeriod")} value={periodKey} onChange={(e) => { if (e.target.value === "month") updateMany([["start", ""], ["end", ""]]); else updateMany([["start", `${month}-01`], ["end", today]]); }}><option value="month">{t("reportCalendarMonth")}</option><option value="custom">{t("reportCustomRange")}</option></SelectField></div>
      {periodKey === "month" ? <label className="grid min-w-0 gap-2 text-body-sm font-title">{t("reportMonth")}<input aria-label="Bulan laporan" type="month" value={month} onChange={(e) => update("month", e.target.value)} className="min-h-control-md w-full min-w-0 rounded-control border border-border-input bg-surface px-2 sm:px-3" /></label> : <div className="col-span-2 grid grid-cols-2 gap-2 sm:col-span-1 sm:grid-cols-1"><label className="grid min-w-0 gap-2 text-body-sm font-title">{t("reportStartDate")}<input aria-label={t("reportStartDate")} type="date" value={params.get("start") ?? ""} onChange={(e) => update("start", e.target.value)} className="min-h-control-md min-w-0 rounded-control border border-border-input px-2" /></label><label className="grid min-w-0 gap-2 text-body-sm font-title">{t("reportEndDate")}<input aria-label={t("reportEndDate")} type="date" value={params.get("end") ?? ""} onChange={(e) => update("end", e.target.value)} className="min-h-control-md min-w-0 rounded-control border border-border-input px-2" /></label></div>}
      <div className="min-w-0"><SelectField label={t("reportAccount")} value={accountId ?? "all"} onChange={(e) => update("account", e.target.value === "all" ? "" : e.target.value)}><option value="all">{t("reportAllAccounts")}</option>{data.accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</SelectField></div>
    </Card>
    <section aria-label={t("reportNet")}><Card><p className="text-body-sm text-muted">{t("reportNet")}</p><p className="mt-1 text-h1 font-title tabular-nums">{money(report.netMinor, report.currency)}</p><div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3"><div><p className="text-caption text-muted">{t("reportIncome")}</p><p className="mt-1 font-title tabular-nums text-success">{money(report.incomeMinor, report.currency)}</p></div><div><p className="text-caption text-muted">{t("reportExpense")}</p><p className="mt-1 font-title tabular-nums text-danger">{money(report.expenseMinor, report.currency)}</p></div></div></Card></section>
    {report.incomeMinor === 0 && report.expenseMinor === 0 ? <Card><h2 className="text-h2 font-title">{t("reportNoTransactions")}</h2><p className="mt-2 text-body-sm text-muted">{t("reportNoTransactionHint")}</p><Link href="/add" className="mt-4 inline-flex min-h-control-md items-center text-primary underline">{t("reportAddTransaction")}</Link></Card> : <>
      <Card><h2 className="text-h2 font-title">{t("reportTrend")}</h2><div className="mt-4"><Chart data={report.trend} currency={report.currency} /></div></Card>
      <div className="grid gap-4 lg:grid-cols-2">{[{ title: t("reportIncomeBreakdown"), rows: report.incomeByCategory }, { title: t("reportExpenseBreakdown"), rows: report.expenseByCategory }].map(({ title, rows }) => <Card key={title}><h2 className="text-h2 font-title">{title}</h2>{rows.length ? <ul className="mt-3 divide-y divide-line">{rows.map((row) => <li key={row.categoryId ?? "none"} className="flex min-h-control-md items-center justify-between gap-3 py-2"><span>{row.name}</span><strong className="tabular-nums">{money(row.amountMinor, report.currency)}</strong></li>)}</ul> : <p className="mt-3 text-body-sm text-muted">{t("reportNoBreakdown")}</p>}</Card>)}</div>
    </>}
    <nav aria-label={t("reportMenu")} className="flex gap-2 overflow-x-auto border-b border-line pb-2 text-body-sm">{[[t("reportLabel"), "/reports"], [t("reportBudget"), "/budget"], [t("reportBills"), "/bills"], [t("reportGoals"), "/targets"]].map(([label, href]) => <Link key={href} href={href!} className={`min-h-control-sm rounded-pill px-4 py-2 ${href === "/reports" ? "bg-primary text-on-primary" : "bg-surface text-ink"}`}>{label}</Link>)}</nav>
    <Card><h2 className="text-h2 font-title">{t("reportPosition")}</h2><dl className="mt-3 grid gap-3 sm:grid-cols-3"><div><dt className="text-body-sm text-muted">{t("reportAssets")}</dt><dd className="font-title tabular-nums">{money(report.assetsIdr, "IDR")}</dd></div><div><dt className="text-body-sm text-muted">{t("reportLiabilities")}</dt><dd className="font-title tabular-nums">{money(report.liabilitiesIdr, "IDR")}</dd></div><div><dt className="text-body-sm text-muted">{t("reportNetWorth")}</dt><dd className="font-title tabular-nums">{money(report.netWorthIdr, "IDR")}</dd></div></dl><p className="mt-3 text-caption text-muted">{t("reportRateDate", { date: report.rateDate })}</p></Card>
  </main>;
}
