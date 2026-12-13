"use client";
import { currentLocale, localizedText } from "@/i18n/inline";
import { categoryName } from "@/i18n/category-names";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ExpenseBreakdown } from "@/domain/expense-analytics";
import {
  expenseReport,
  expenseTrend,
  groupSmallDonutItems,
  monthRange,
} from "@/domain/expense-analytics";
import { useRepositoryData } from "@/data/repositories/hooks";
import { jakartaDate, formatLocalDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { Currency } from "@/domain/types";
import { MonthSwitcher } from "@/components/patterns/month-switcher";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField } from "@/components/ui/select-field";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExpensesPreview } from "./expenses-preview";

const ExpenseTrendChart = dynamic(
  () => import("@/components/charts/expense-charts").then((module) => module.ExpenseTrendChart),
  { ssr: false, loading: () => <Skeleton className="h-52 w-full rounded-card" /> },
);
const ExpenseDonutChart = dynamic(
  () => import("@/components/charts/expense-charts").then((module) => module.ExpenseDonutChart),
  { ssr: false, loading: () => <Skeleton className="h-64 w-full rounded-card" /> },
);

type ExpenseTab = "category" | "account" | "merchant";

function breakdownLabel(item: ExpenseBreakdown, tab: ExpenseTab) {
  return tab === "category" ? categoryName(item.id, item.label) : localizedText(item.label);
}

const tabKeys: ExpenseTab[] = ["category", "account", "merchant"];
const colors = [
  "bg-primary",
  "bg-accent",
  "bg-success",
  "bg-danger",
  "bg-category-food-ink",
  "bg-category-transport-ink",
  "bg-category-shopping-ink",
  "bg-category-home-ink",
];

function validMonth(value: string | null, fallback: string) {
  if (!value) return fallback;
  try {
    return monthRange(value).month;
  } catch {
    return fallback;
  }
}

function chartTitle(tab: ExpenseTab) {
  return tab === "category" ? localizedText("Kategori pengeluaran") : tab === "account" ? localizedText("Pengeluaran per akun") : localizedText("Pengeluaran per merchant");
}

function filterUrl(
  month: string,
  accountId: string | undefined,
  tab: ExpenseTab,
  item: ExpenseBreakdown,
) {
  const range = monthRange(month);
  const params = new URLSearchParams({ from: range.startDate, to: range.endDate });
  if (accountId) params.set("account", accountId);
  if (tab === "category") {
    if (item.id === "__other__") params.set("categories", item.filterIds.join(","));
    else params.set("category", item.id);
  } else if (tab === "account") {
    if (item.id === "__other__") params.set("accounts", item.filterIds.join(","));
    else params.set("account", item.id);
  } else {
    if (item.id === "__other__") params.set("merchants", item.filterIds.join(","));
    else params.set("merchant", item.id);
  }
  return "/transactions?" + params.toString();
}

function ExpenseBreakdownList({
  items,
  tab,
  month,
  accountId,
  currency,
}: {
  items: ExpenseBreakdown[];
  tab: ExpenseTab;
  month: string;
  accountId?: string;
  currency: Currency;
}) {
  if (items.length === 0) return <p className="py-4 text-center text-body-sm text-muted">{localizedText("Belum ada rincian untuk periode ini." )}</p>;
  return (
    <ul className="divide-line divide-y">
      {items.map((item, index) => (
        <li key={item.id}>
          <Link
            href={filterUrl(month, accountId, tab, item)}
            className="focus-visible:ring-focus hover:bg-canvas flex min-h-14 items-center gap-3 rounded-control px-2 focus-visible:ring-2"
          >
            <span aria-hidden="true" className={"size-3 shrink-0 rounded-full " + colors[index % colors.length]} />
            <span className="min-w-0 flex-1 truncate text-body-sm text-ink">{breakdownLabel(item, tab)}</span>
            <span className="shrink-0 text-right text-caption tabular-nums text-muted">{item.percentage}%</span>
            <span className="w-28 shrink-0 text-right text-body-sm tabular-nums text-ink">{formatMoney(item.amountMinor, currency)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ExpensesDashboard() {
  const query = useRepositoryData();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const today = jakartaDate();
  const month = validMonth(searchParams.get("month"), today.slice(0, 7));
  const accountParam = searchParams.get("account");
  const accountId = query.data?.accounts.some((account) => account.id === accountParam) ? accountParam ?? undefined : undefined;
  const tabParam = searchParams.get("tab");
  const tab = tabKeys.includes(tabParam as ExpenseTab) ? tabParam as ExpenseTab : "category";

  function updateUrl(key: string, value?: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const queryString = params.toString();
    router.replace(queryString ? pathname + "?" + queryString : pathname, { scroll: false });
  }

  const report = query.data ? expenseReport(query.data, month, accountId) : null;
  const trend = query.data ? expenseTrend(query.data, month, accountId, currentLocale()) : [];
  const donutItems = report
    ? groupSmallDonutItems(tab === "category" ? report.categories : tab === "account" ? report.accounts : report.merchants)
    : [];
  const topItem = report
    ? tab === "category" ? report.categories[0] : tab === "account" ? report.accounts[0] : report.merchants[0]
    : undefined;
  const showRate = !accountId && Boolean(query.data?.accounts.some((account) => account.currency !== "IDR"));
  const noExpenses = Boolean(report && report.totalMinor === 0);

  return (
    <main className="flowt-page flowt-page--wide lg:grid-cols-2">
      <header className="grid gap-3 sm:grid-cols-2 sm:items-end lg:col-span-2">
        <h1 className="sr-only">{localizedText("Pengeluaran" )}</h1>
        <section aria-label={localizedText("Periode pengeluaran")} className="w-full min-w-0 max-w-sm">
          <MonthSwitcher compact month={month} currentMonth={today.slice(0, 7)} onMonthChange={(nextMonth) => updateUrl("month", nextMonth)} />
        </section>
        <SelectField
          label={localizedText("Akun pengeluaran")}
          labelClassName="sr-only sm:not-sr-only"
          className="text-body-sm sm:text-body"
          value={accountId ?? ""}
          onChange={(event) => updateUrl("account", event.currentTarget.value || undefined)}
        >
          <option value="">{localizedText("Semua akun" )}</option>
          {query.data?.accounts.map((account) => (
            <option key={account.id} value={account.id}>{account.name}</option>
          ))}
        </SelectField>
      </header>

      {query.isPending && (
        <section role="status" aria-label={localizedText("Memuat pengeluaran")} className="grid gap-4 lg:col-span-2">
          <Skeleton className="h-28 w-full rounded-card" />
          <Skeleton className="h-60 w-full rounded-card" />
          <Skeleton className="h-80 w-full rounded-card" />
        </section>
      )}

      {query.isError && (
        <Card role="alert" className="grid justify-items-center gap-3 text-center lg:col-span-2">
          <h2 className="text-title font-title text-ink">{localizedText("Pengeluaran belum bisa dimuat" )}</h2>
          <p className="text-body-sm text-muted">{localizedText("Coba muat ulang ringkasan pengeluaran." )}</p>
          <Button onClick={() => void query.refetch()}>{localizedText("Coba lagi" )}</Button>
        </Card>
      )}

      {report && !query.isPending && !query.isError && noExpenses && (
        <Card className="grid justify-items-center gap-2 py-10 text-center lg:col-span-2">
          <h2 className="text-title font-title text-ink">{localizedText("Belum ada pengeluaran" )}</h2>
          <p className="text-body-sm text-muted">{localizedText("Pengeluaran pada periode ini akan muncul di sini." )}</p>
          <Button asChild><Link href="/add">{localizedText("Tambah pengeluaran" )}</Link></Button>
        </Card>
      )}

      {report && !query.isPending && !query.isError && !noExpenses && (
        <>
          <Card role="region" aria-label={localizedText("Total pengeluaran")} className="grid gap-3 bg-surface-muted p-4 sm:p-6">
            <div>
              <p className="text-body-sm text-muted">{localizedText("Total pengeluaran" )}</p>
              <p className="text-display font-display tabular-nums text-ink">{formatMoney(report.totalMinor, report.currency)}</p>
              {showRate && <p className="mt-1 text-caption text-muted">{localizedText("Kurs per " )}{formatLocalDate(today)}</p>}
            </div>
            <ExpenseTrendChart data={trend} currency={report.currency} />
            <p className="sr-only">
              {localizedText("Tren enam bulan. " )}{trend.map((item) => item.label + " " + formatMoney(item.amountMinor, report.currency)).join("; ")}.
            </p>
          </Card>

          <section aria-labelledby="expense-details-title" className="grid gap-3">
            <h2 id="expense-details-title" className="sr-only">{localizedText("Rincian pengeluaran" )}</h2>
            <Tabs value={tab} onValueChange={(value) => updateUrl("tab", value)}>
              <TabsList className="w-full">
                <TabsTrigger value="category">{localizedText("Kategori" )}</TabsTrigger>
                <TabsTrigger value="account">{localizedText("Akun" )}</TabsTrigger>
                <TabsTrigger value="merchant">Merchant</TabsTrigger>
              </TabsList>
              <TabsContent value={tab}>
                <Card className="grid gap-2 p-4 xl:grid-cols-2 xl:items-center xl:gap-6 xl:p-6">
                  <div className="min-w-0">
                    <h3 className="text-title font-title text-ink">{chartTitle(tab)}</h3>
                    <p className="sr-only">
              {localizedText("Total pengeluaran " )}{formatMoney(report.totalMinor, report.currency)}{localizedText(". Terbesar: " )}{topItem ? breakdownLabel(topItem, tab) : localizedText("belum ada")} {topItem ? formatMoney(topItem.amountMinor, report.currency) : ""}.
                    </p>
                    <ExpenseDonutChart
                      data={donutItems}
                      currency={report.currency}
                      centerLabel={formatMoney(report.totalMinor, report.currency)}
                      onSelect={(item) => router.push(filterUrl(month, accountId, tab, item))}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="mb-2 text-body-sm text-muted">
                      {topItem ? localizedText("Terbesar:") + " " + breakdownLabel(topItem, tab) + " · " + formatMoney(topItem.amountMinor, report.currency) : localizedText("Belum ada rincian")}
                    </p>
                    <ExpenseBreakdownList items={donutItems} tab={tab} month={month} accountId={accountId} currency={report.currency} />
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </section>
        </>
      )}
    </main>
  );
}

export function ExpenseStatePreview({ state }: { state: "loading" | "error" | "empty" }) {
  return <ExpensesPreview state={state} />;
}
