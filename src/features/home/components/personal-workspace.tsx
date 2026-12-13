"use client";

import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { BusinessDataset } from "@/domain/business/types";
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
