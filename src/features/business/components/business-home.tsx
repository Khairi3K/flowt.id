"use client";

import Link from "next/link";
import { ArrowRight, CircleAlert, Plus, ReceiptText } from "lucide-react";
import { Page, Section } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useBusinessWorkspace } from "@/data/repositories/business-hooks";
import { buildIncomeStatement, deriveInvoiceStatus } from "@/domain/business/accounting";
import { formatMoney } from "@/lib/money";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t } from "@/i18n/business";

function jakartaToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export function BusinessHome({ workspaceId }: { workspaceId: string }) {
  const locale = useLocale();
  const query = useBusinessWorkspace(workspaceId);
  const today = jakartaToday();
  if (query.isPending) return <Page><Card aria-busy="true"><p className="animate-pulse text-body-sm text-muted">{locale === "id" ? "Memuat ruang kerja…" : "Loading workspace…"}</p></Card></Page>;
  if (query.isError) return <Page><Card><p role="alert" className="text-body text-danger">{locale === "id" ? "Ruang kerja belum dapat dimuat." : "Could not load this workspace."}</p><Button className="mt-4" onClick={() => void query.refetch()}>{locale === "id" ? "Coba lagi" : "Try again"}</Button></Card></Page>;
  if (!query.data) return <Page><Card><h1 className="text-h1 font-h1">{t(locale, "noBusiness")}</h1><Button asChild className="mt-4"><Link href="/home">{t(locale, "backPersonal")}</Link></Button></Card></Page>;

  const { workspace, dataset } = query.data;
  const journals = dataset.journalsByWorkspace[workspaceId] ?? [];
  const accounts = dataset.accountsByWorkspace[workspaceId] ?? [];
  const currentMonth = today.slice(0, 7);
  const monthJournals = journals.filter((journal) => journal.date.startsWith(currentMonth));
  const profit = buildIncomeStatement(monthJournals).profitMinor;
  const cashCodes = new Set(accounts.filter((account) => ["1-1000", "1-1001"].includes(account.code)).map((account) => account.code));
  const cashTotal = accounts.filter((account) => cashCodes.has(account.code)).reduce((total, account) => {
    const delta = journals.flatMap((journal) => journal.posted ? journal.lines : []).filter((line) => line.accountCode === account.code).reduce((sum, line) => sum + line.debitMinor - line.creditMinor, 0);
    return total + account.openingBalanceMinor + delta;
  }, 0);
  const overdueInvoices = (dataset.invoicesByWorkspace[workspaceId] ?? []).filter((invoice) => deriveInvoiceStatus(invoice, today) === "terlambat");
  const overdueBills = (dataset.billsByWorkspace[workspaceId] ?? []).filter((bill) => bill.dueDate < today && bill.paidMinor < bill.totalMinor);
  const setupNeeded = journals.length <= 1;
  const metrics = [
    [t(locale, "cashTotal"), cashTotal],
    [t(locale, "monthlyProfit"), profit],
    [t(locale, "overdueReceivables"), overdueInvoices.reduce((sum, invoice) => sum + invoice.totalMinor - invoice.paidMinor, 0)],
    [t(locale, "overdueBills"), overdueBills.reduce((sum, bill) => sum + bill.totalMinor - bill.paidMinor, 0)],
  ] as const;

  return <Page className="grid gap-6">
    <header className="rounded-card bg-primary px-5 py-5 text-on-primary">
      <p className="text-body-sm">{t(locale, "brand")} · {workspace.name}</p>
      <h1 className="mt-2 text-h1 font-h1">{t(locale, "dashboard")}</h1>
      <p className="mt-2 text-body-sm">{workspace.profile.mode === "simple" ? t(locale, "simpleMode") : t(locale, "accountingMode")}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild variant="outline" leftIcon={<Plus className="size-icon-sm" aria-hidden="true" />}><Link href={`/biz/${workspaceId}/sales/quick`}>{t(locale, "quickSale")}</Link></Button>
        <Button asChild variant="outline" leftIcon={<ReceiptText className="size-icon-sm" aria-hidden="true" />}><Link href={`/biz/${workspaceId}/sales/new`}>{t(locale, "salesNew")}</Link></Button>
      </div>
    </header>

    <section aria-label={locale === "id" ? "Ringkasan usaha" : "Business summary"} className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {metrics.map(([label, amount]) => <Card key={label} padding="sm"><p className="text-caption text-muted">{label}</p><p className="mt-2 break-words text-title font-title tabular-nums text-ink">{formatMoney(amount)}</p></Card>)}
    </section>

    <Section title={t(locale, "cashflow")} description={locale === "id" ? "Ringkasan dari catatan kas dan bank usaha." : "Summary from business cash and bank entries."}>
      <Card><div className="flex items-center justify-between gap-4"><div><p className="text-body-sm text-muted">{locale === "id" ? "Saldo yang tercatat" : "Recorded balance"}</p><p className="mt-1 text-h2 font-h2 tabular-nums">{formatMoney(cashTotal)}</p></div><Link href={`/biz/${workspaceId}/cash`} className="grid size-control place-items-center rounded-control text-primary" aria-label={t(locale, "cashBank")}><ArrowRight className="size-icon-md" aria-hidden="true" /></Link></div></Card>
    </Section>

    {(overdueInvoices.length > 0 || overdueBills.length > 0 || setupNeeded) && <Section title={t(locale, "actionNeeded")}>
      <div className="grid gap-3 md:grid-cols-2">
        {overdueInvoices.length > 0 && <Card className="flex items-start gap-3"><CircleAlert className="mt-1 size-icon-md text-danger" aria-hidden="true" /><div><p className="font-title">{overdueInvoices.length} {t(locale, "overdueReceivables")}</p><Link className="text-body-sm text-primary underline-offset-4 hover:underline" href={`/biz/${workspaceId}/sales?status=overdue`}>{t(locale, "viewAll")}</Link></div></Card>}
        {overdueBills.length > 0 && <Card className="flex items-start gap-3"><CircleAlert className="mt-1 size-icon-md text-danger" aria-hidden="true" /><div><p className="font-title">{overdueBills.length} {t(locale, "overdueBills")}</p><Link className="text-body-sm text-primary underline-offset-4 hover:underline" href={`/biz/${workspaceId}/purchases?status=overdue`}>{t(locale, "viewAll")}</Link></div></Card>}
        {setupNeeded && <Card className="md:col-span-2"><h2 className="text-h2 font-h2">{t(locale, "setup")}</h2><p className="mt-1 text-body-sm text-muted">{t(locale, "setupHint")}</p><div className="mt-3"><Button asChild variant="outline"><Link href={`/biz/${workspaceId}/more`}>{t(locale, "quickActions")}</Link></Button></div></Card>}
      </div>
    </Section>}

    <Section title={t(locale, "recent")}>
      {journals.length === 0 ? <Card><p className="text-body text-muted">{t(locale, "setupHint")}</p></Card> : <Card padding="sm"><ul className="grid divide-y divide-line">{journals.toReversed().slice(0, 5).map((journal) => <li key={journal.id} className="flex min-h-control-lg items-center justify-between gap-3 py-3"><span className="min-w-0"><span className="block truncate font-title">{journal.memo}</span><span className="text-caption text-muted">{journal.date}</span></span><span className="shrink-0 text-body-sm tabular-nums">{formatMoney(journal.lines.reduce((sum, row) => sum + row.debitMinor, 0))}</span></li>)}</ul></Card>}
    </Section>
  </Page>;
}
