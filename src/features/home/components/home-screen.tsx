"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bot,
  Eye,
  EyeOff,
  FileUp,
  House,
  ChartNoAxesColumnIncreasing,
  UserRound,
  UsersRound,
  WalletCards,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyTransactionsIllustration } from "@/components/illustrations/empty-transactions";
import { Money } from "@/components/patterns/money";
import { CategoryIcon } from "@/components/patterns/category-icon";
import { accountBalance, totalBalanceIdr } from "@/domain/balances";
import { summarizeMonth } from "@/domain/monthly-summary";
import type { Account, AppData, AuthUser, Transaction } from "@/domain/types";
import { formatLocalDate } from "@/lib/dates";
import { translate } from "@/i18n/use-t";
import { useUiStore } from "@/stores/ui-store";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);

interface HomeScreenProps {
  status: "loading" | "error" | "success";
  data?: AppData;
  user?: AuthUser | null;
  today: string;
  onRetry?: () => void;
  onLoadDemo?: () => void;
  isLoadingDemo?: boolean;
}

export interface HomeAccount extends Account {
  balanceMinor: number;
}

export function BalanceSummary({
  data,
  today,
  accounts,
}: {
  data: AppData;
  today: string;
  accounts: readonly HomeAccount[];
}) {
  const [showAccounts, setShowAccounts] = useState(false);
  const hidden = useUiStore((state) => state.balancesHidden);
  const toggleHidden = useUiStore((state) => state.toggleBalancesHidden);
  const month = today.slice(0, 7);
  const summary = summarizeMonth(data.transactions, month, data.rates);
  const hasForeignAccount = data.accounts.some(
    (account) => account.currency !== "IDR",
  );
  const monthLabel = formatLocalDate(`${month}-01`, "MMMM yyyy");

  return (
    <section
      aria-label={t("homeTotalBalance")}
      className="bg-primary text-on-primary rounded-b-panel px-4 pb-8 pt-4 sm:px-6 lg:rounded-card lg:px-8 lg:py-7"
    >
      <div className="mx-auto grid min-w-0 w-full max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-6">
        <div className="flex min-w-0 items-center justify-between gap-3">
          <h1 className="text-h1 font-h1 min-w-0 truncate">
            {t("homeGreeting").replace("{name}", firstName(data, "Dita"))} <span aria-hidden="true">👋</span>
          </h1>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="min-h-11 border-on-primary/50 bg-transparent text-on-primary hover:bg-primary-strong hover:text-on-primary"
            >
              <Link href="/recap" aria-label={t("homeSharedView")}>
                <UsersRound size={18} aria-hidden="true" />
                <span className="hidden sm:inline">{t("homeSharedView")}</span>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="size-11 rounded-full border-on-primary/50 bg-transparent p-0 text-on-primary hover:bg-primary-strong hover:text-on-primary"
            >
              <Link href="/settings" aria-label={t("settings")}>
                <UserRound size={20} aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>

        {showAccounts ? (
          <AccountList accounts={accounts} inHero />
        ) : (
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="grid gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-pill bg-surface-tint px-4 py-2 text-body-sm font-title text-primary">
                {monthLabel}
              </span>
              <span className="text-body-sm font-title text-on-primary">
                {t("homeTotalBalance")}
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <p className="sr-only">
                {t("homeTotalBalance")}: {hidden ? "disembunyikan" : ""}
              </p>
              <Money
                amountMinor={totalBalanceIdr(
                  data.accounts,
                  data.transactions,
                  data.rates,
                )}
                size="display"
                tone="inverse"
                className="min-w-0 truncate"
              />
              <IconButton
                label={hidden ? t("homeShowBalance") : t("homeHideBalance")}
                onClick={toggleHidden}
                className="border-transparent bg-transparent text-on-primary hover:bg-primary-strong hover:text-on-primary"
              >
                {hidden ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </IconButton>
            </div>
            {hasForeignAccount && (
              <p className="text-body-sm text-on-primary">
                {t("homeExchangeRate").replace("{date}", formatLocalDate(today))}
              </p>
            )}
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-3 sm:min-w-[360px]">
            <MonthlyBalanceCard
              label={t("homeIncome")}
              amountMinor={summary.incomeMinor}
              type="income"
            />
            <MonthlyBalanceCard
              label={t("homeExpense")}
              amountMinor={summary.expenseMinor}
              type="expense"
            />
          </div>
        </div>
        )}
        {accounts.length > 0 && (
          <div className="flex justify-center gap-1" aria-label="Halaman Home">
            <button
              type="button"
              aria-label={t("homeSummaryPage")}
              aria-pressed={!showAccounts}
              onClick={() => setShowAccounts(false)}
              className="grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary"
            >
              <span aria-hidden="true" className={`h-2 rounded-pill bg-on-primary transition-[width] duration-fast ${showAccounts ? "w-2 opacity-60" : "w-6"}`} />
            </button>
            <button
              type="button"
              aria-label={t("homeAccountPage")}
              aria-pressed={showAccounts}
              onClick={() => setShowAccounts(true)}
              className="grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary"
            >
              <span aria-hidden="true" className={`h-2 rounded-pill bg-on-primary transition-[width] duration-fast ${showAccounts ? "w-6" : "w-2 opacity-60"}`} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function firstName(data: AppData, fallback: string): string {
  const profileName = data.profile.name.trim();
  return profileName ? profileName.split(/\s+/)[0] ?? fallback : fallback;
}

function MonthlyBalanceCard({
  label,
  amountMinor,
  type,
}: {
  label: string;
  amountMinor: number;
  type: "income" | "expense";
}) {
  const Icon = type === "income" ? ArrowDownLeft : ArrowUpRight;
  return (
    <div className="bg-primary-strong flex min-h-16 min-w-0 items-center gap-2 rounded-control p-2 sm:min-h-20 sm:p-3">
      <span
        aria-hidden="true"
        className={`bg-surface/15 grid size-8 shrink-0 place-items-center rounded-full sm:size-10 ${type === "income" ? "text-success" : "text-danger"}`}
      >
        <Icon size={20} />
      </span>
      <div className="min-w-0">
        <p className="text-caption text-on-primary/80">{label}</p>
        <Money
          amountMinor={amountMinor}
          size="body-sm"
          tone="inverse"
          className="block truncate sm:text-title sm:font-title"
        />
      </div>
    </div>
  );
}

export function AccountList({
  accounts,
  inHero = false,
}: {
  accounts: readonly HomeAccount[];
  inHero?: boolean;
}) {
  if (accounts.length === 0) return null;
  return (
    <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3" aria-labelledby="home-accounts-heading">
      <div className="flex items-center justify-between gap-4">
        <h2 id="home-accounts-heading" className={`text-title font-title ${inHero ? "text-on-primary" : "text-ink"}`}>
          {t("homeAccounts")}
        </h2>
        <Link
          href="/accounts"
          className={`text-body-sm font-title inline-flex min-h-11 items-center rounded-row focus-visible:outline-2 ${inHero ? "text-on-primary focus-visible:outline-on-primary" : "text-primary focus-visible:outline-focus"}`}
        >
          {t("homeSeeAll")}
        </Link>
      </div>
      <ul
        aria-label={t("homeAccounts")}
        className="-mx-4 flex min-w-0 w-full snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-3 lg:overflow-visible"
      >
        {accounts.map((account) => (
          <li key={account.id} className="w-[min(76vw,240px)] shrink-0 snap-start lg:w-auto">
            <Link
              href={`/accounts/${account.id}`}
              className="border-line bg-surface flex min-h-24 items-center gap-3 rounded-card border p-4 hover:bg-canvas focus-visible:outline-2 focus-visible:outline-focus"
            >
              <span
                aria-hidden="true"
                className="bg-surface-muted text-muted grid size-12 shrink-0 place-items-center rounded-control text-caption font-title"
              >
                {account.institutionId === "other" ? account.name.slice(0, 2).toUpperCase() : account.institutionId.slice(0, 2).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-body-sm font-title text-ink block truncate">
                  {account.name}
                </span>
                <span className="text-caption text-muted block">
                  {accountTypeLabel(account.type)}
                </span>
                <Money
                  amountMinor={account.balanceMinor}
                  currency={account.currency}
                  size="body"
                  className="mt-1 block truncate"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function accountTypeLabel(type: Account["type"]): string {
  const labels: Record<Account["type"], string> = {
    bank: "Bank",
    ewallet: "E-wallet",
    cash: "Tunai",
    investment: "Investasi",
    credit: "Kartu kredit",
    other: "Lainnya",
  };
  return labels[type];
}

export function MonthlySummaryCards({
  incomeMinor,
  expenseMinor,
}: {
  incomeMinor: number;
  expenseMinor: number;
}) {
  return (
    <section className="grid grid-cols-2 gap-3" aria-label={t("homeCurrentMonth")}>
      <MonthlyBalanceCard label={t("homeIncome")} amountMinor={incomeMinor} type="income" />
      <MonthlyBalanceCard label={t("homeExpense")} amountMinor={expenseMinor} type="expense" />
    </section>
  );
}

export function HomeShortcuts() {
  const shortcuts = [
    { href: "/assistant", label: t("assistant"), Icon: Bot },
    { href: "/recap", label: t("homeWeeklyRecap"), Icon: ArrowLeftRight },
    { href: "/reports", label: t("homeFinancialReport"), Icon: ChartNoAxesColumnIncreasing },
    { href: "/add?tab=upload", label: t("homeUploadDocument"), Icon: FileUp },
  ];
  return (
    <nav aria-label={t("homeShortcuts")}>
      <ul className="grid grid-cols-4 gap-1 rounded-card bg-surface p-3 shadow-card sm:gap-3 sm:p-4">
        {shortcuts.map(({ href, label, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="text-caption text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-focus flex min-h-20 flex-col items-center justify-center gap-2 rounded-control p-2 text-center"
            >
              <span className="bg-surface-tint text-primary grid size-11 place-items-center rounded-full">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="line-clamp-2">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function RecentTransactions({ data }: { data: AppData }) {
  const transactions = data.transactions
    .toSorted((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);
  return (
    <section className="grid min-w-0 gap-3" aria-labelledby="home-transactions-heading">
      <div className="flex items-center justify-between gap-4">
        <h2 id="home-transactions-heading" className="text-title font-title text-ink">
          {t("homeRecentTransactions")}
        </h2>
        <Link
          href="/transactions"
          className="text-body-sm font-title text-primary inline-flex min-h-11 items-center rounded-row focus-visible:outline-2 focus-visible:outline-focus"
        >
          {t("homeSeeAll")}
        </Link>
      </div>
      {transactions.length === 0 ? (
        <Card className="grid justify-items-center gap-2 py-5 text-center">
          <EmptyTransactionsIllustration className="h-28 w-40" />
          <h3 className="text-title font-title text-ink">{t("homeNoTransactions")}</h3>
          <p className="text-body-sm text-muted">{t("homeNoTransactionsBody")}</p>
          <Button asChild variant="outline" className="mt-2">
            <Link href="/add">{t("add")}</Link>
          </Button>
        </Card>
      ) : (
        <Card padding="sm" className="grid min-w-0">
          {transactions.map((transaction) => (
            <TransactionRow key={transaction.id} transaction={transaction} data={data} />
          ))}
        </Card>
      )}
    </section>
  );
}

function TransactionRow({
  transaction,
  data,
}: {
  transaction: Transaction;
  data: AppData;
}) {
  const category = data.categories.find((item) => item.id === transaction.categoryId);
  const account = data.accounts.find((item) => item.id === transaction.accountId);
  const leading = category ? (
    <CategoryIcon category={category} />
  ) : (
    <span aria-hidden="true" className="bg-surface-tint text-primary grid size-12 place-items-center rounded-full">
      <WalletCards size={20} />
    </span>
  );
  const title = transaction.type === "transfer" ? "Transfer" : transaction.merchant;
  const subtitle = [
    formatLocalDate(transaction.date, "d MMM yyyy"),
    account?.name,
    category?.name,
  ].filter(Boolean).join(" · ");
  const tone = transaction.type === "income" ? "income" : transaction.type === "expense" ? "expense" : "normal";
  const sign = transaction.type === "income" ? "+" : transaction.type === "expense" ? "−" : "";

  return (
    <Link
      href={`/transactions/${transaction.id}`}
      className="border-line flex min-h-16 w-full min-w-0 items-center gap-3 border-b py-3 last:border-0 hover:bg-canvas focus-visible:outline-2 focus-visible:outline-focus"
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span className="text-body-sm font-title text-ink block truncate">{title}</span>
        <span className="text-caption text-muted block truncate">{subtitle}</span>
      </span>
      <span className="flex min-w-0 max-w-[45%] items-baseline gap-1">
        <span className={tone === "income" ? "text-success" : tone === "expense" ? "text-danger" : "text-muted"}>
          {sign}
        </span>
        <Money amountMinor={transaction.amountMinor} currency={transaction.currency} size="body" tone={tone} className="block truncate" />
      </span>
    </Link>
  );
}

function HomeEmptyState({
  onLoadDemo,
  isLoadingDemo,
}: {
  onLoadDemo?: () => void;
  isLoadingDemo: boolean;
}) {
  return (
    <Card className="grid justify-items-center gap-3 px-5 py-7 text-center sm:py-9">
      <span aria-hidden="true" className="bg-surface-tint text-primary grid size-14 place-items-center rounded-full">
        <House size={24} />
      </span>
      <h2 className="text-h2 font-h2 text-ink">{t("homeEmptyTitle")}</h2>
      <p className="text-body-sm text-muted max-w-sm">{t("homeEmptyBody")}</p>
      {onLoadDemo && (
        <Button onClick={onLoadDemo} loading={isLoadingDemo}>
          {t("homeLoadDemo")}
        </Button>
      )}
      <Button asChild variant="outline">
        <Link href="/accounts/new">{t("homeAddAccount")}</Link>
      </Button>
    </Card>
  );
}

function HomeLoading() {
  return (
    <section
      aria-label={t("homeLoading")}
      aria-busy="true"
      role="status"
      className="mx-auto grid w-full max-w-[1200px] gap-5 px-4 py-5 sm:px-6 lg:px-8"
    >
      <span className="sr-only">{t("homeLoading")}</span>
      <div className="grid gap-4 rounded-card bg-primary p-5 sm:grid-cols-2 sm:p-7">
        <span className="bg-primary-strong/50 h-8 w-40 animate-pulse rounded-row" />
        <span className="bg-primary-strong/50 h-12 w-56 animate-pulse rounded-row" />
        <span className="bg-primary-strong/50 col-span-full h-20 animate-pulse rounded-control" />
      </div>
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 4 }, (_, index) => (
        <span key={index} className="bg-status-bg motion-reduce:animate-none h-20 animate-pulse rounded-card" />
        ))}
      </div>
      <span className="bg-status-bg motion-reduce:animate-none h-48 animate-pulse rounded-card" />
    </section>
  );
}

export function HomeScreen({
  status,
  data,
  user,
  today,
  onRetry,
  onLoadDemo,
  isLoadingDemo = false,
}: HomeScreenProps) {
  if (status === "loading") return <HomeLoading />;
  if (status === "error") {
    return (
      <section className="mx-auto grid min-h-[60dvh] w-full max-w-[1200px] place-items-center px-4 py-8 sm:px-6 lg:px-8">
        <Card role="alert" className="grid max-w-md justify-items-center gap-3 p-6 text-center">
          <h1 className="text-h2 font-h2 text-ink">Ringkasan belum bisa dimuat</h1>
          <p className="text-body-sm text-muted">Periksa penyimpanan browser, lalu coba lagi.</p>
          <Button onClick={onRetry}>{t("homeRetry")}</Button>
        </Card>
      </section>
    );
  }
  if (!data) return <HomeLoading />;

  const accounts = data.accounts.map((account) => ({
    ...account,
    balanceMinor: accountBalance(account, data.transactions),
  }));
  const isEmpty = accounts.length === 0 && data.transactions.length === 0;
  const displayUser = user ? { ...data, profile: { ...data.profile, name: user.name } } : data;

  return (
    <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-0 overflow-x-clip pb-5 lg:px-6 lg:py-6">
      <BalanceSummary data={displayUser} today={today} accounts={accounts} />
      <div className="relative z-10 mx-auto -mt-9 grid min-w-0 w-full max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-5 overflow-x-clip px-4 sm:px-6 lg:mt-0 lg:gap-6 lg:px-0">
        <HomeShortcuts />
        {isEmpty ? (
          <HomeEmptyState onLoadDemo={onLoadDemo} isLoadingDemo={isLoadingDemo} />
        ) : (
          <RecentTransactions data={data} />
        )}
      </div>
    </div>
  );
}
