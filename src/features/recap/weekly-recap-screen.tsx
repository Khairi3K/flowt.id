"use client";

import { useMemo, useState } from "react";
import { addDays, subDays } from "date-fns";
import { useRepositoryData } from "@/data/repositories/hooks";
import { weeklyRecap, weekBounds } from "@/domain/weekly-recap";
import { formatMoney } from "@/lib/money";
import { formatLocalDate } from "@/lib/dates";
import { translate } from "@/i18n/use-t";
import { useLocale } from "@/i18n/use-locale";
import { categoryName } from "@/i18n/category-names";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { planLimit } from "@/domain/plan";

function todayJakarta() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export function WeeklyRecapScreen() {
  const query = useRepositoryData();
  const locale = useLocale();
  const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate(locale, key, values);
  const today = todayJakarta();
  const currentStart = weekBounds(today).start;
  const [start, setStart] = useState(() => weekBounds(subDays(new Date(`${today}T12:00:00+07:00`), 7).toISOString().slice(0, 10)).start);
  const report = useMemo(() => query.data ? weeklyRecap(query.data, start) : null, [query.data, start]);
  const freeArchiveWeeks = planLimit(query.data?.profile.plan, "recapWeeks") ?? Number.POSITIVE_INFINITY;
  const weeksBack = Math.floor((new Date(`${currentStart}T12:00:00+07:00`).getTime() - new Date(`${start}T12:00:00+07:00`).getTime()) / (7 * 24 * 60 * 60 * 1000));
  const label = report ? `${formatLocalDate(report.start, "d MMM")}–${formatLocalDate(report.end, "d MMM yyyy")}` : "";
  if (!report) return <main className="flowt-page"><h1 className="text-h1 font-h1">{t("recapTitle")}</h1><Card>{t("recapLoading")}</Card></main>;
  const empty = report.transactionCount === 0;
  const plural = new Intl.PluralRules(locale).select(report.transactionCount);
  const countLabel = plural === "one" ? t("recapTransactionOne") : t("recapTransactionMany", { count: report.transactionCount });
  const change = report.expenseChangePercent === null ? t("recapNoComparison") : report.expenseChangePercent === 0 ? t("recapNoChange") : t(report.expenseChangePercent > 0 ? "recapIncreased" : "recapDecreased", { percent: Math.abs(Math.round(report.expenseChangePercent)) });
  return <main className="flowt-page flowt-page--wide grid gap-5">
    <header className="grid gap-1"><p className="text-caption text-muted">{t("recapEyebrow")}</p><h1 className="text-h1 font-h1">{t("recapTitle")}</h1><p className="text-body-sm text-muted">{t("recapWeek", { label })}{start === currentStart ? ` ${t("recapCurrentWeek")}` : ""}</p></header>
    <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setStart((value) => weekBounds(subDays(new Date(`${value}T12:00:00+07:00`), 7).toISOString().slice(0, 10)).start)}>{t("recapPreviousWeek")}</Button><Button variant="outline" disabled={start >= currentStart} onClick={() => setStart((value) => weekBounds(addDays(new Date(`${value}T12:00:00+07:00`), 7).toISOString().slice(0, 10)).start)}>{t("recapNextWeek")}</Button></div>
    {weeksBack > freeArchiveWeeks ? <Card className="grid gap-3"><h2 className="text-title font-title">{t("recapPremiumTitle")}</h2><p className="text-body-sm text-muted">{t("recapPremiumBody")}</p><Link href="/premium?from=recap" className="min-h-11 text-primary underline">{t("recapPremiumLink")}</Link></Card> : <>
    {empty ? <Card className="grid gap-2"><h2 className="text-title font-title">{t("recapEmptyTitle")}</h2><p className="text-body-sm text-muted">{t("recapEmptyBody")}</p></Card> : <>
      <section aria-label={t("recapEyebrow")} className="grid gap-3 sm:grid-cols-3"><Card><p className="text-caption text-muted">{t("homeIncome")}</p><p className="text-title font-title tabular-nums">{formatMoney(report.incomeMinor, "IDR")}</p></Card><Card><p className="text-caption text-muted">{t("homeExpense")}</p><p className="text-title font-title tabular-nums">{formatMoney(report.expenseMinor, "IDR")}</p></Card><Card><p className="text-caption text-muted">{t("recapNet")}</p><p className="text-title font-title tabular-nums">{formatMoney(report.netMinor, "IDR")}</p></Card></section>
      <Card className="grid gap-3"><h2 className="text-h2 font-h2">{t("recapHighlights")}</h2><p className="text-body-sm">{t("recapSummary", { count: countLabel, comparison: change })}</p>{report.topCategory && <p className="text-body-sm">{t("recapTopCategory", { name: categoryName(report.topCategory.id, report.topCategory.name), amount: formatMoney(report.topCategory.amountMinor, "IDR") })}</p>}{report.topMerchant && <p className="text-body-sm">{t("recapTopMerchant", { name: report.topMerchant.name, amount: formatMoney(report.topMerchant.amountMinor, "IDR") })}</p>}</Card>
    </>}
    </>}
    {report.dueBills.length > 0 && <Card><h2 className="text-h2 font-h2">{t("recapBills")}</h2><p className="mt-2 text-body-sm">{report.dueBills.map((bill) => bill.name).join(", ")}</p></Card>}
    {report.goalContributionsMinor > 0 && <Card><h2 className="text-h2 font-h2">{t("recapGoalContributions")}</h2><p className="mt-2 text-body-sm tabular-nums">{formatMoney(report.goalContributionsMinor, "IDR")}</p></Card>}
  </main>;
}
