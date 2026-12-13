"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDeleteBudget, useRepositoryData, useSaveBudget } from "@/data/repositories/hooks";
import { getMonthBudget } from "@/domain/budget";
import type { BudgetLine } from "@/domain/budget";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { AmountInput } from "@/components/patterns/amount-input";
import { CategoryIcon } from "@/components/patterns/category-icon";
import { Money } from "@/components/patterns/money";
import { TransactionRow } from "@/features/transactions/components/transaction-row";
import { translate } from "@/i18n/use-t";
import { jakartaDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";

const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate("id", key, values);

export function BudgetDetail({ budgetId }: { budgetId: string }) {
  const query = useRepositoryData();
  const saveBudget = useSaveBudget();
  const deleteBudget = useDeleteBudget();
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [limit, setLimit] = useState(0);
  const today = jakartaDate();
  const data = query.data;
  if (query.isPending) return <main className="mx-auto max-w-3xl p-4" role="status"><Card className="h-48"><span className="block h-full flowt-skeleton rounded-control bg-surface-muted" /></Card></main>;
  if (query.isError || !data) return <main className="mx-auto max-w-3xl p-4"><Card role="alert">{t("budgetLoadError")}</Card></main>;
  const budget = data.budgets.find((item) => item.id === budgetId);
  const isUncategorized = budgetId === "uncategorized";
  if (!budget && !isUncategorized) return <main className="mx-auto max-w-3xl p-4"><Card><h1 className="text-h2 font-h2">{t("budgetDetailNotFound")}</h1><Button className="mt-4" onClick={() => router.push("/budget")}>{t("budgetBack")}</Button></Card></main>;
  const month = budget?.month ?? today.slice(0, 7);
  const summary = getMonthBudget({ month, budgets: data.budgets, transactions: data.transactions, categories: data.categories, rates: data.rates, baseCurrency: "IDR", today });
  const line: BudgetLine | undefined = isUncategorized ? summary.uncategorized ?? undefined : summary.allocations.find((item) => item.budgetId === budget?.id);
  if (!line) return <main className="mx-auto max-w-3xl p-4"><Card><h1 className="text-h2 font-h2">{t("budgetDetailNotFound")}</h1><Button className="mt-4" onClick={() => router.push("/budget")}>{t("budgetBack")}</Button></Card></main>;
  const category = data.categories.find((item) => item.id === line.categoryId);
  const label = isUncategorized ? t("budgetUncategorized") : category?.name ?? t("budgetUncategorized");
  const allocatedIds = new Set(summary.allocations.map((item) => item.categoryId));
  const transactions = data.transactions.filter((item) => item.type === "expense" && !item.ownerFlow && !item.movedToWorkspaceId && item.date.startsWith(month) && (isUncategorized ? !item.categoryId || !allocatedIds.has(item.categoryId) : item.categoryId === line.categoryId)).toSorted((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  return <main className="mx-auto grid w-full grid-cols-[minmax(0,1fr)] max-w-3xl gap-5 p-4 pb-28 sm:p-6">
    <Button variant="ghost" className="justify-self-start" onClick={() => router.push(`/budget?month=${month}`)}>{t("budgetBack")}</Button>
    <Card className="grid min-w-0 gap-4">
      <div className="flex items-center gap-3">{category && <CategoryIcon category={category} size="lg" />}<div><h1 className="text-h2 font-h2 text-ink">{label}</h1><p className="text-body-sm text-muted">{t("budgetMonth", { month })}</p></div></div>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3"><div className="min-w-0"><p className="text-caption text-muted">{t("budgetSpentLabel")}</p><Money amountMinor={line.spentMinor} size="title" className="max-w-full" /></div><div className="min-w-0"><p className="text-caption text-muted">{t("budgetLimitLabel")}</p><Money amountMinor={line.limitMinor} size="title" className="max-w-full" /></div></div>
      <ProgressBar value={line.percentage} label={`${label}, ${Math.round(line.percentage)}%`} />
      <p className={line.remainingMinor < 0 ? "text-body-sm text-danger" : "text-body-sm text-muted"}>{line.remainingMinor < 0 ? t("budgetOverAmount", { amount: formatMoney(Math.abs(line.remainingMinor)) }) : t("budgetRemainingAmount", { amount: formatMoney(line.remainingMinor) })}</p>
      {!isUncategorized && <div className="flex gap-2"><Button variant="outline" onClick={() => { setLimit(line.limitMinor); setEditOpen(true); }}>{t("budgetEditLimit")}</Button><AlertDialog title={t("budgetDeleteTitle")} description={t("budgetDeleteDescription")} confirmLabel={t("budgetDelete")} trigger={<Button variant="danger">{t("budgetDelete")}</Button>} onConfirm={() => deleteBudget.mutate(budget!.id, { onSuccess: () => { router.push(`/budget?month=${month}`); } })} /></div>}
    </Card>
    <section className="grid min-w-0 gap-3"><h2 className="text-h2 font-h2 text-ink">{isUncategorized ? t("budgetAllCategories") : t("budgetTransactions")}</h2>{transactions.length ? <Card padding="sm" className="min-w-0"><ul className="divide-line divide-y">{transactions.map((transaction) => <TransactionRow key={transaction.id} transaction={transaction} accounts={data.accounts} categories={data.categories} />)}</ul></Card> : <Card className="min-w-0 text-center text-body-sm text-muted">{t("budgetNoTransactions")}</Card>}</section>
    {budget && <ResponsiveDialog open={editOpen} onOpenChange={setEditOpen} title={t("budgetEditAllocationTitle")}><div className="grid gap-4"><AmountInput valueMinor={limit} onValueChange={setLimit} label={t("budgetAllocationLimit")} /><div className="grid grid-cols-2 gap-3"><Button variant="outline" onClick={() => setEditOpen(false)}>{t("budgetCancel")}</Button><Button loading={saveBudget.isPending} onClick={() => saveBudget.mutate({ budget: { ...budget, limitMinor: limit } }, { onSuccess: () => setEditOpen(false) })}>{t("budgetSave")}</Button></div></div></ResponsiveDialog>}
  </main>;
}
