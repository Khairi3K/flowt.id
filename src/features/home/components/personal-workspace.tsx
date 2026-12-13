"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BriefcaseBusiness, ChevronDown, UserRound } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { useSetActiveBusiness } from "@/data/repositories/business-hooks";
import type { BusinessDataset, BusinessWorkspace } from "@/domain/business/types";
import { buildIncomeStatement } from "@/domain/business/accounting";
import { formatMoney } from "@/lib/money";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t } from "@/i18n/business";

function cashBalance(data: BusinessDataset, workspaceId: string): number {
  const codes = new Set((data.accountsByWorkspace[workspaceId] ?? []).filter((item) => ["1-1000", "1-1001"].includes(item.code)).map((item) => item.code));
  const opening = (data.accountsByWorkspace[workspaceId] ?? []).filter((item) => codes.has(item.code)).reduce((sum, item) => sum + item.openingBalanceMinor, 0);
  const movements = (data.journalsByWorkspace[workspaceId] ?? []).filter((journal) => journal.posted).flatMap((journal) => journal.lines).filter((line) => codes.has(line.accountCode)).reduce((sum, line) => sum + line.debitMinor - line.creditMinor, 0);
  return opening + movements;
}

export function PersonalWorkspaceChip({ businessData }: { businessData?: BusinessDataset }) {
  const locale = useLocale();
  const router = useRouter();
  const setActive = useSetActiveBusiness();
  const [open, setOpen] = useState(false);
  const workspaces = businessData?.workspaces ?? [];
  function choose(workspace: BusinessWorkspace | null) {
    setOpen(false);
    setActive.mutate(workspace?.id ?? null);
    router.push(workspace ? `/biz/${workspace.id}` : "/home");
  }
  return <>
    <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-on-primary-soft px-3 text-body-sm font-title text-on-primary hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary">
      <UserRound className="size-icon-sm" aria-hidden="true" /><span>{t(locale, "personal")}</span><ChevronDown className="size-icon-sm" aria-hidden="true" />
    </button>
    <ResponsiveDialog open={open} onOpenChange={setOpen} title={t(locale, "workspaceSwitch")} description={t(locale, "personal")}>
      <div className="grid gap-2">
        <button type="button" onClick={() => choose(null)} className="flex min-h-control-md items-center gap-3 rounded-control border border-line px-3 text-left"><UserRound className="size-icon-sm" aria-hidden="true" />{t(locale, "personal")}</button>
        {workspaces.map((workspace) => <button key={workspace.id} type="button" onClick={() => choose(workspace)} className="flex min-h-control-md items-center gap-3 rounded-control border border-line px-3 text-left"><BriefcaseBusiness className="size-icon-sm text-primary" aria-hidden="true" />{workspace.name}</button>)}
        <Button asChild variant="outline" onClick={() => setOpen(false)}><Link href="/biz/new">{t(locale, "addBusiness")}</Link></Button>
      </div>
    </ResponsiveDialog>
  </>;
}

export function PersonalBusinessCard({ data }: { data: BusinessDataset }) {
  const locale = useLocale();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const month = today.slice(0, 7);
  if (!data.workspaces.length) return null;
  return <section aria-labelledby="my-business-heading" className="grid gap-3">
    <header><h2 id="my-business-heading" className="text-h2 font-h2 text-ink">{t(locale, "myBusinesses")}</h2><p className="text-body-sm text-muted">{locale === "id" ? "Saldo usaha tidak termasuk dalam saldo Pribadi." : "Business balances are not included in your Personal balance."}</p></header>
    <div className="grid gap-3 sm:grid-cols-2">
      {data.workspaces.map((workspace) => {
        const journals = (data.journalsByWorkspace[workspace.id] ?? []).filter((journal) => journal.date.startsWith(month));
        const profit = buildIncomeStatement(journals).profitMinor;
        return <Card key={workspace.id}><Link href={`/biz/${workspace.id}`} className="block rounded-control focus-visible:outline-2 focus-visible:outline-focus"><span className="flex items-center gap-2 font-title"><BriefcaseBusiness className="size-icon-sm text-primary" aria-hidden="true" />{workspace.name}</span><span className="mt-3 grid grid-cols-2 gap-3 text-body-sm"><span><span className="block text-caption text-muted">{t(locale, "monthlyProfit")}</span><strong className="mt-1 block tabular-nums">{formatMoney(profit)}</strong></span><span><span className="block text-caption text-muted">{t(locale, "cashTotal")}</span><strong className="mt-1 block tabular-nums">{formatMoney(cashBalance(data, workspace.id))}</strong></span></span></Link></Card>;
      })}
    </div>
  </section>;
}
