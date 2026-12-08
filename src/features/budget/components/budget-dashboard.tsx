"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lightbulb, Sparkles, WalletCards } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useCopyBudgets, useRepositoryData, useSaveBudget, useSaveBudgets } from "@/data/repositories/hooks";
import { dailyAllowance, getMonthBudget, suggestBudget } from "@/domain/budget";
import type { Budget, Category, Currency } from "@/domain/types";
import type { BudgetLine } from "@/domain/budget";
import { AmountInput } from "@/components/patterns/amount-input";
import { CategoryIcon } from "@/components/patterns/category-icon";
import { EmptyState } from "@/components/patterns/empty-state";
import { InsightCard } from "@/components/patterns/insight-card";
import { MonthSwitcher } from "@/components/patterns/month-switcher";
import { Money } from "@/components/patterns/money";
import { SectionHeader } from "@/components/patterns/section-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { toast } from "@/components/ui/toast";
import { translate } from "@/i18n/use-t";
import { jakartaDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";

const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate("id", key, values);

function previousMonth(month: string) {
  const [year, number] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year!, number! - 2, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function lineLabel(line: BudgetLine, currency: Currency) {
  return t("budgetCategorySpent", { spent: formatMoney(line.spentMinor, currency), limit: formatMoney(line.limitMinor, currency) });
}

function BudgetLineCard({ line, href, label, currency, category }: { line: BudgetLine; href: string; label: string; currency: Currency; category?: Category }) {
  return (
    <Link href={href} className="focus-visible:ring-focus block min-h-36 rounded-card bg-surface p-4 shadow-card focus-visible:ring-2">
      <div className="flex items-start gap-3">
        {category ? <CategoryIcon category={category} /> : <span className="bg-category-other text-category-other-ink grid size-control-md shrink-0 place-items-center rounded-full"><WalletCards size={18} aria-hidden="true" /></span>}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-body font-title text-ink">{label}</h3>
          <p className="mt-1 text-caption text-muted">{lineLabel(line, currency)}</p>
        </div>
        {line.status === "over" && <Badge tone="danger">{t("budgetStatusOver")}</Badge>}
      </div>
      <ProgressBar value={line.percentage} label={`${label}, ${Math.round(line.percentage)}%`} className="mt-4" />
      <div className={`mt-2 text-right text-body-sm tabular-nums ${line.remainingMinor < 0 ? "text-danger" : "text-muted"}`}>
        {line.remainingMinor < 0 ? t("budgetOverAmount", { amount: formatMoney(Math.abs(line.remainingMinor), currency) }) : t("budgetRemainingAmount", { amount: formatMoney(line.remainingMinor, currency) })}
      </div>
    </Link>
  );
}

function MoneyDialog({ open, onOpenChange, title, initial, label, onSave, loading }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; initial: number; label: string; onSave: (amount: number) => void; loading: boolean }) {
  const [amount, setAmount] = useState(initial);
  return <ResponsiveDialog open={open} onOpenChange={onOpenChange} title={title}>
    <div className="grid gap-4">
      <AmountInput valueMinor={amount} onValueChange={setAmount} label={label} />
      <div className="grid grid-cols-2 gap-3"><Button variant="outline" onClick={() => onOpenChange(false)}>{t("budgetCancel")}</Button><Button loading={loading} disabled={amount <= 0} onClick={() => onSave(amount)}>{t("budgetSave")}</Button></div>
    </div>
  </ResponsiveDialog>;
}

export function BudgetDashboard() {
  const query = useRepositoryData();
  const saveBudget = useSaveBudget();
  const saveBudgets = useSaveBudgets();
  const copyBudgets = useCopyBudgets();
  const router = useRouter();
  const searchParams = useSearchParams();
  const today = jakartaDate();
  const currentMonth = today.slice(0, 7);
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(searchParams.get("month") ?? "") ? searchParams.get("month")! : currentMonth;
  const [totalDialog, setTotalDialog] = useState(false);
  const [allocationDialog, setAllocationDialog] = useState(false);
  const [suggestionDialog, setSuggestionDialog] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [limit, setLimit] = useState(0);
  const [pendingBudget, setPendingBudget] = useState<Budget | null>(null);
  const [suggested, setSuggested] = useState<{ total: number; rows: { categoryId: string; limit: number }[] } | null>(null);
  const data = query.data;
  const summary = useMemo(() => data ? getMonthBudget({ month, budgets: data.budgets, transactions: data.transactions, categories: data.categories, rates: data.rates, baseCurrency: "IDR", today }) : null, [data, month, today]);
  const priorMonth = previousMonth(month);
  const hasPriorBudget = Boolean(data?.budgets.some((item) => item.month === priorMonth && item.categoryId === null));
  const current = month === currentMonth;
  const allowance = summary ? dailyAllowance({ remainingMinor: summary.remainingMinor, today, month }) : null;
  const allocationIds = new Set(summary?.allocations.map((line) => line.categoryId) ?? []);
  const categories = data?.categories.filter((item) => item.kind === "expense" && !allocationIds.has(item.id) && item.name.toLocaleLowerCase("id").includes(categorySearch.toLocaleLowerCase("id"))) ?? [];
  const orderedAllocations = [...(summary?.allocations ?? [])].sort((a, b) => Number(b.status === "over") - Number(a.status === "over") || b.percentage - a.percentage);
  const emptyMonth = !summary?.total;

  useEffect(() => {
    const raw = sessionStorage.getItem("flowt:budget-warning");
    if (!raw) return;
    sessionStorage.removeItem("flowt:budget-warning");
    try {
      const notice = JSON.parse(raw) as { message: string; month: string };
      toast(notice.message, { action: { label: t("budgetView"), onClick: () => router.push(`/budget?month=${notice.month}`) }, duration: 9_000 });
    } catch {
      // Ignore malformed transient notifications.
    }
  }, [router]);

  function setMonth(next: string) {
    router.replace(`/budget?month=${next}`, { scroll: false });
  }
  function persist(budget: Budget, raiseTotal = false) {
    saveBudget.mutate({ budget, raiseTotal }, {
      onSuccess: () => { setTotalDialog(false); setAllocationDialog(false); setPendingBudget(null); toast.success(t("budgetSavedToast")); },
      onError: (error) => {
        const required = "requiredTotal" in error && typeof error.requiredTotal === "number" ? error.requiredTotal : null;
        if (required !== null) setPendingBudget({ ...budget, limitMinor: required });
        else toast.error(error.message);
      },
    });
  }
  function beginSuggestions() {
    if (!data) return;
    const result = suggestBudget({ transactions: data.transactions, months: 3, today, rates: data.rates });
    setSuggested({ total: result.totalMinor, rows: result.allocations.map((row) => ({ categoryId: row.categoryId, limit: row.limitMinor })) });
    setSuggestionDialog(true);
  }
  function saveSuggestions() {
    if (!data || !suggested) return;
    const total: Budget = { id: `budget-${month}-total`, categoryId: null, month, limitMinor: Math.max(suggested.total, suggested.rows.reduce((sum, row) => sum + row.limit, 0)), currency: "IDR" };
    const rows: Budget[] = suggested.rows.map((row) => ({ id: `budget-${month}-${row.categoryId}`, categoryId: row.categoryId, month, limitMinor: row.limit, currency: "IDR" }));
    saveBudgets.mutate([total, ...rows], { onSuccess: () => { setSuggestionDialog(false); toast.success(t("budgetSavedToast")); }, onError: (error) => toast.error(error.message) });
  }

  if (query.isPending) return <main className="mx-auto grid min-h-80 w-full max-w-6xl gap-4 p-4" role="status"><Card className="h-56"><span className="block h-full animate-pulse rounded-control bg-surface-muted" /></Card><Card className="h-40"><span className="block h-full animate-pulse rounded-control bg-surface-muted" /></Card></main>;
  if (query.isError || !data || !summary) return <main className="mx-auto max-w-xl p-4"><Card role="alert" className="grid justify-items-center gap-3"><p>{t("budgetLoadError")}</p><Button onClick={() => void query.refetch()}>{t("budgetRetry")}</Button></Card></main>;

  const insight = !current
    ? month === previousMonth(currentMonth)
      ? summary.remainingMinor >= 0 ? t("budgetPastSaved", { amount: formatMoney(summary.remainingMinor) }) : t("budgetPastOver", { amount: formatMoney(Math.abs(summary.remainingMinor)) })
      : summary.remainingMinor >= 0 ? t("budgetPeriodSaved", { amount: formatMoney(summary.remainingMinor) }) : t("budgetPeriodOver", { amount: formatMoney(Math.abs(summary.remainingMinor)) })
    : summary.status === "over" ? t("budgetOver", { amount: formatMoney(Math.abs(summary.remainingMinor)) })
    : summary.status === "watch" ? t("budgetWatch")
    : t("budgetOnTrack");
  const insightWithAllowance = current && allowance !== null && summary.status !== "over" ? `${insight} ${t("budgetDailyAllowance", { amount: formatMoney(allowance) })}` : insight;

  return <main className="mx-auto grid w-full max-w-[1200px] gap-5 p-4 pb-48 sm:p-6 sm:pb-48 lg:grid-cols-2 lg:items-start lg:p-8">
    <header className="flex items-center gap-2 lg:col-span-2"><h1 className="sr-only">{t("budgetTitle")}</h1><div className="mx-auto w-full max-w-sm"><MonthSwitcher month={month} currentMonth={currentMonth} compact previousLabel={t("monthPrevious")} nextLabel={t("monthNext")} onMonthChange={setMonth} /></div></header>
    <section className="grid content-start gap-4">
      {emptyMonth ? <Card className="grid gap-4 p-5 sm:p-7"><EmptyState title={t("budgetEmptyTitle")} description={t("budgetEmptyDescription")} actionLabel={t("budgetSetThisMonth")} onAction={() => setTotalDialog(true)} />{hasPriorBudget && <Button variant="outline" loading={copyBudgets.isPending} onClick={() => copyBudgets.mutate({ from: priorMonth, to: month }, { onSuccess: () => toast.success(t("budgetSavedToast")) })}>{t("budgetCopyPrevious")}</Button>}<Button variant="outline" onClick={beginSuggestions}>{t("budgetAutoFill")}</Button></Card> : <>
        <section role="region" aria-label={t("budgetRemaining")} className="rounded-card bg-primary grid gap-4 p-5 text-on-primary shadow-card sm:p-6">
          <div className="flex items-start justify-between gap-3"><div><p className="text-body-sm text-on-primary">{t("budgetRemaining")}</p><Money amountMinor={summary.remainingMinor} currency="IDR" size="display" tone="inverse" className={summary.remainingMinor < 0 ? "text-danger" : ""} /></div><Button size="sm" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20" onClick={() => setTotalDialog(true)}>{t("budgetEditTotal")}</Button></div>
          <div role="progressbar" aria-label={t("budgetSpentOf", { spent: formatMoney(summary.spentMinor), percentage: Math.round(summary.percentage) })} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.max(0, summary.percentage))} className="h-3 overflow-hidden rounded-pill bg-white/25"><div className="h-full rounded-pill bg-accent" style={{ width: `${Math.min(100, Math.max(0, summary.percentage))}%` }} /></div>
          <div className="flex justify-between gap-2 text-body-sm"><span>{t("budgetSpentOf", { spent: formatMoney(summary.spentMinor), percentage: Math.round(summary.percentage) })}</span><span className="shrink-0">{t("budgetFrom", { limit: formatMoney(summary.totalLimitMinor) })}</span></div>
        </section>
        <InsightCard icon={<Lightbulb size={18} />}>{insightWithAllowance}</InsightCard>
      </>}
      <Card className="grid gap-3"><h2 className="text-title font-title text-ink">{t("budgetAskAi")}</h2><div className="flex gap-2 overflow-x-auto pb-1"><Link className="min-h-control-md shrink-0 rounded-pill border border-line px-4 py-2 text-body-sm text-ink" href={`/assistant?prompt=${encodeURIComponent(t("budgetAiEfficient"))}`}>{t("budgetAiEfficient")}</Link><Link className="min-h-control-md shrink-0 rounded-pill border border-line px-4 py-2 text-body-sm text-ink" href={`/assistant?prompt=${encodeURIComponent(t("budgetAiSavings"))}`}>{t("budgetAiSavings")}</Link></div><Button asChild variant="outline" className="hidden lg:inline-flex"><Link href="/add?tab=ai"><Sparkles size={16} aria-hidden="true" />{t("budgetAiAddTransaction")}</Link></Button></Card>
    </section>

    {!emptyMonth && <section className="grid content-start gap-3">
      <SectionHeader title={t("budgetCategories")} actionLabel={t("budgetAddAllocation")} onAction={() => { setCategoryId(""); setCategorySearch(""); setLimit(0); setAllocationDialog(true); }} />
      <div className="grid gap-3 sm:grid-cols-2">
        {orderedAllocations.map((line) => <BudgetLineCard key={line.budgetId} line={line} href={`/budget/${line.budgetId}`} label={line.label} currency="IDR" category={data.categories.find((category) => category.id === line.categoryId)} />)}
        {summary.uncategorized && <BudgetLineCard line={summary.uncategorized} href="/budget/uncategorized" label={t("budgetUncategorized")} currency="IDR" />}
      </div>
    </section>}

    <Link href="/add?tab=ai" className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] left-1/2 z-20 inline-flex min-h-control-md -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-pill bg-primary px-4 text-body-sm font-title text-on-primary shadow-popover lg:hidden"><Sparkles size={16} aria-hidden="true" />{t("budgetAiAddTransaction")}<span className="rounded-pill bg-accent px-2 py-0.5 text-caption text-on-accent">{t("budgetNew")}</span></Link>

    <MoneyDialog open={totalDialog} onOpenChange={setTotalDialog} title={t("budgetSetTotalTitle")} initial={summary.totalLimitMinor} label={t("budgetTotalLabel")} loading={saveBudget.isPending} onSave={(amount) => persist({ id: summary.total?.id ?? `budget-${month}-total`, categoryId: null, month, limitMinor: amount, currency: "IDR" })} />
    <ResponsiveDialog open={allocationDialog} onOpenChange={setAllocationDialog} title={t("budgetAllocationTitle")}>
      <div className="grid gap-4">
        {!summary.total && <p role="alert" className="text-body-sm text-danger">{t("budgetNoTotal")}</p>}
        <Input label={t("budgetCategorySearch")} value={categorySearch} onChange={(event) => setCategorySearch(event.target.value)} />
        <label className="grid gap-2 text-body-sm font-title text-ink">{t("budgetChooseCategory")}<select className="min-h-control-md rounded-control border border-border-input bg-surface px-3" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}><option value="">{t("budgetChooseCategory")}</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <AmountInput valueMinor={limit} onValueChange={setLimit} label={t("budgetAllocationLimit")} />
        <p className="text-body-sm text-muted">{t("budgetUnallocatedAmount", { amount: formatMoney((summary.uncategorized?.limitMinor ?? summary.totalLimitMinor) - limit) })}</p>
        {pendingBudget && <div role="alert" className="grid gap-2 rounded-control bg-surface-tint p-3 text-body-sm"><p>{t("budgetTotalTooLow", { amount: formatMoney(pendingBudget.limitMinor) })}</p><Button onClick={() => persist(pendingBudget, true)}>{t("budgetRaiseTotal", { amount: formatMoney(pendingBudget.limitMinor) })}</Button><Button variant="outline" onClick={() => setPendingBudget(null)}>{t("budgetAdjustAmount")}</Button></div>}
        <div className="grid grid-cols-2 gap-3"><Button variant="outline" onClick={() => setAllocationDialog(false)}>{t("budgetCancel")}</Button><Button loading={saveBudget.isPending} disabled={!categoryId || limit <= 0 || !summary.total} onClick={() => persist({ id: `budget-${month}-${categoryId}`, categoryId, month, limitMinor: limit, currency: "IDR" })}>{t("budgetSave")}</Button></div>
      </div>
    </ResponsiveDialog>
    <ResponsiveDialog open={suggestionDialog} onOpenChange={setSuggestionDialog} title={t("budgetSuggestionTitle")} description={t("budgetSuggestionDescription")}>
      {suggested && <div className="grid gap-4">{suggested.total === 0 && suggested.rows.length === 0 && <p className="text-body-sm text-muted">{t("budgetNoSuggestions")}</p>}<AmountInput valueMinor={suggested.total} onValueChange={(total) => setSuggested({ ...suggested, total })} label={t("budgetSuggestedTotal")} />{suggested.rows.map((row) => { const category = data.categories.find((item) => item.id === row.categoryId); return <div key={row.categoryId} className="flex items-center gap-3"><span className="min-w-0 flex-1 text-body-sm">{category?.name ?? row.categoryId}</span><div className="w-44"><AmountInput valueMinor={row.limit} onValueChange={(limit) => setSuggested({ ...suggested, rows: suggested.rows.map((item) => item.categoryId === row.categoryId ? { ...item, limit } : item) })} label={`${t("budgetAllocationLimit")}, ${category?.name ?? row.categoryId}`} /></div></div>; })}<div className="grid grid-cols-2 gap-3"><Button variant="outline" onClick={() => setSuggestionDialog(false)}>{t("budgetCancel")}</Button><Button loading={saveBudgets.isPending} disabled={suggested.total <= 0} onClick={saveSuggestions}>{t("budgetSaveSuggestion")}</Button></div></div>}
    </ResponsiveDialog>
    <span className="sr-only" aria-live="polite">{t("budgetMonth", { month })}</span>
  </main>;
}
