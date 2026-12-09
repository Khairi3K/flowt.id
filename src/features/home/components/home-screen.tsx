"use client";

import Link from "next/link";
import {
  ArrowDownLeft,
  CalendarDays,
  ArrowUpRight,
  Bot,
  Eye,
  EyeOff,
  FileUp,
  House,
  ChartNoAxesColumnIncreasing,
  Plus,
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
import { ListGroup } from "@/components/patterns/list-group";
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

export function BalanceSummary({ data, today }: { data: AppData; today: string }) {
  const hidden = useUiStore((state) => state.balancesHidden);
  const toggleHidden = useUiStore((state) => state.toggleBalancesHidden);
  const month = today.slice(0, 7);
  const hasForeignAccount = data.accounts.some((account) => account.currency !== "IDR");
  return (
    <section aria-label={t("homeTotalBalance")} className="grid gap-3 rounded-card border border-line bg-surface p-4 sm:p-5">
      <header className="flex min-w-0 items-center justify-between gap-3">
        <h1 className="min-w-0 truncate text-h1 font-h1 text-ink">{t("homeGreeting").replace("{name}", firstName(data, "Dita"))}</h1>
        <div className="flex shrink-0 items-center gap-1">
          <Button asChild variant="ghost" size="sm" className="size-11 min-w-11 p-0 text-primary"><Link href="/recap" aria-label={t("homeSharedView")} className="grid size-11 place-items-center"><UsersRound size={18} aria-hidden="true"/><span className="sr-only">{t("homeSharedView")}</span></Link></Button>
          <Button asChild variant="ghost" size="sm" className="size-11 rounded-control p-0 text-primary"><Link href="/settings" aria-label={t("settings")}><UserRound size={20} aria-hidden="true"/></Link></Button>
        </div>
      </header>
      <div className="grid gap-1">
        <div className="flex flex-wrap items-center gap-2"><span className="text-body-sm font-title text-muted">{t("homeTotalBalance")}</span><span className="text-caption text-muted">{formatLocalDate(`${month}-01`, "MMMM yyyy")}</span></div>
        <div className="flex min-w-0 items-center gap-2">
          <Money amountMinor={totalBalanceIdr(data.accounts, data.transactions, data.rates)} size="display" className="min-w-0 truncate" />
          <IconButton label={hidden ? t("homeShowBalance") : t("homeHideBalance")} onClick={toggleHidden} className="border-transparent bg-transparent text-muted hover:bg-surface-muted hover:text-ink">{hidden ? <EyeOff aria-hidden="true"/> : <Eye aria-hidden="true"/>}</IconButton>
        </div>
        {hasForeignAccount && <p className="text-caption text-muted">{t("homeExchangeRate").replace("{date}", formatLocalDate(today))}</p>}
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
    <div className="flex min-h-16 min-w-0 items-center gap-2 rounded-control border border-line bg-surface p-2 sm:min-h-20 sm:p-3">
      <span
        aria-hidden="true"
        className={`grid size-8 shrink-0 place-items-center rounded-control bg-surface-tint sm:size-10 ${type === "income" ? "text-income" : "text-muted"}`}
      >
        <Icon size={20} />
      </span>
      <div className="min-w-0">
        <p className="text-caption text-muted">{label}</p>
        <div className="flex min-w-0 items-baseline gap-1">
          <Money amountMinor={type === "income" ? Math.abs(amountMinor) : -Math.abs(amountMinor)} showSign={type === "income"} size="body-sm" className="block truncate sm:text-title sm:font-title" />
        </div>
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
    <section className="grid min-w-0 grid-cols-1 gap-3" aria-labelledby="home-accounts-heading">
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
          <li key={account.id} className="account-card-slide shrink-0 snap-start lg:w-auto">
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
        <li className="account-card-slide shrink-0 snap-start lg:w-auto"><Link href="/accounts/new" className="grid min-h-24 place-items-center gap-1 rounded-card border border-dashed border-border-input bg-surface p-4 text-body-sm font-title text-primary hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"><Plus size={22} aria-hidden="true"/><span>Akun baru</span></Link></li>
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
    { href: "/recap", label: t("homeWeeklyRecap"), Icon: CalendarDays },
    { href: "/reports", label: t("homeFinancialReport"), Icon: ChartNoAxesColumnIncreasing },
    { href: "/add?tab=upload", label: t("homeUploadDocument"), Icon: FileUp },
  ];
  return (
    <nav aria-label={t("homeShortcuts")} className="grid gap-2">
      <h2 className="text-title font-title text-ink">{t("homeShortcuts")}</h2>
      <ul className="grid grid-cols-4 gap-2">
        {shortcuts.map(({ href, label, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="grid min-h-20 min-w-0 content-start justify-items-start gap-2 rounded-control border border-line bg-surface p-2 text-left text-caption text-ink transition-[color] duration-fast hover:border-primary focus-visible:outline-2 focus-visible:outline-focus sm:min-h-24 sm:p-3 sm:text-body-sm"
            >
              <span aria-hidden="true" className="grid size-9 place-items-center rounded-control bg-surface-tint text-primary"><Icon size={20} /></span>
              <span className="min-w-0 truncate">{label}</span>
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
        <ListGroup label={t("homeRecentTransactions")}>
          {transactions.map((transaction) => (
            <TransactionRow key={transaction.id} transaction={transaction} data={data} />
          ))}
        </ListGroup>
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
  const fromAccount = data.accounts.find((item) => item.id === transaction.fromAccountId);
  const toAccount = data.accounts.find((item) => item.id === transaction.toAccountId);
  const title = transaction.type === "transfer" ? "Transfer" : transaction.merchant || transaction.note || "Transaksi";
  const subtitle = [formatLocalDate(transaction.date, "d MMM yyyy"), account?.name, category?.name].filter(Boolean).join(" · ");
  const tone = transaction.type === "income" ? "income" : transaction.type === "expense" ? "expense" : "normal";
  const signedAmount = transaction.type === "expense" ? -Math.abs(transaction.amountMinor) : Math.abs(transaction.amountMinor);

  return (
    <li><Link
      href={`/transactions/${transaction.id}`}
      className="flex min-h-16 w-full min-w-0 items-center gap-3 rounded-row px-2 py-3 hover:bg-canvas focus-visible:outline-2 focus-visible:outline-focus"
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span className="text-body-sm font-title text-ink block truncate">{title}</span>
        {transaction.type === "transfer" ? <span className="text-caption text-muted block"><span className="block truncate">Dari {fromAccount?.name ?? "Akun asal"}</span><span className="block truncate">Ke {toAccount?.name ?? "Akun tujuan"}</span></span> : <span className="text-caption text-muted block truncate">{subtitle}</span>}
      </span>
      <span className="flex min-w-0 max-w-40 items-baseline gap-1">
        <Money amountMinor={signedAmount} currency={transaction.currency} size="body" tone={transaction.type === "income" ? tone : "normal"} showSign={transaction.type === "income"} className="block truncate" />
      </span>
    </Link></li>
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
      className="flowt-page flowt-page--wide"
    >
      <span className="sr-only">{t("homeLoading")}</span>
      <div className="grid gap-4 rounded-card bg-primary p-5 sm:grid-cols-2 sm:p-7">
        <span className="bg-primary-strong/50 h-8 w-40 flowt-skeleton rounded-row" />
        <span className="bg-primary-strong/50 h-12 w-56 flowt-skeleton rounded-row" />
        <span className="bg-primary-strong/50 col-span-full h-20 flowt-skeleton rounded-control" />
      </div>
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 4 }, (_, index) => (
        <span key={index} className="bg-status-bg motion-reduce:animate-none h-20 flowt-skeleton rounded-card" />
        ))}
      </div>
      <span className="bg-status-bg motion-reduce:animate-none h-48 flowt-skeleton rounded-card" />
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
      <section className="flowt-page flowt-page--wide min-h-dvh place-items-center">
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
    <main className="flowt-page flowt-page--wide flowt-home-page">
      <BalanceSummary data={displayUser} today={today} />
      <div className="flowt-home-content">
        <HomeShortcuts />
        <AccountList accounts={accounts} />
        <MonthlySummaryCards
          incomeMinor={summarizeMonth(data.transactions, today.slice(0, 7), data.rates).incomeMinor}
          expenseMinor={summarizeMonth(data.transactions, today.slice(0, 7), data.rates).expenseMinor}
        />
        {isEmpty ? (
          <HomeEmptyState onLoadDemo={onLoadDemo} isLoadingDemo={isLoadingDemo} />
        ) : (
          <RecentTransactions data={data} />
        )}
      </div>
    </main>
  );
}
