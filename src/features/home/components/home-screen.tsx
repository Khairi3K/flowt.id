"use client";
import { localizedText } from "@/i18n/inline";
import { categoryName } from "@/i18n/category-names";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Headset,
  House,
  LogOut,
  Plus,
  Settings,
  Shapes,
  ChevronDown,
  Check,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyTransactionsIllustration } from "@/components/illustrations/empty-transactions";
import { Money } from "@/components/patterns/money";
import { InstitutionLogo } from "@/components/patterns/institution-logo";
import { CategoryIcon } from "@/components/patterns/category-icon";
import { ListGroup } from "@/components/patterns/list-group";
import { accountBalance, totalBalanceIdr } from "@/domain/balances";
import { summarizeMonth } from "@/domain/monthly-summary";
import type { Account, AppData, AuthUser, Transaction } from "@/domain/types";
import { formatLocalDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { translate } from "@/i18n/use-t";
import { useUiStore } from "@/stores/ui-store";
import { FlowPattern } from "@/components/illustrations/flow-pattern";
import { Logo } from "@/components/layout/logo";
import { MenuIllustration } from "@/components/illustrations/menu-illustration";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { PersonalBusinessCard, PersonalWorkspaceChip } from "./personal-workspace";
import type { BusinessDataset } from "@/domain/business/types";

const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate("id", key, values);

interface HomeScreenProps {
  status: "loading" | "error" | "success";
  data?: AppData;
  user?: AuthUser | null;
  today: string;
  onRetry?: () => void;
  onLoadDemo?: () => void;
  isLoadingDemo?: boolean;
  onLogout?: () => void;
  businessData?: BusinessDataset;
}

export interface HomeAccount extends Account {
  balanceMinor: number;
}

export function BalanceSummary({ data, today }: { data: AppData; today: string }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [accountsOpen, setAccountsOpen] = useState(false);
  const hidden = useUiStore((state) => state.balancesHidden);
  const toggleHidden = useUiStore((state) => state.toggleBalancesHidden);
  const month = today.slice(0, 7);
  const selected = data.accounts.find((account) => account.id === selectedId);
  const visibleAccounts = selected ? [selected] : data.accounts;
  const currentBalance = selected ? accountBalance(selected, data.transactions) : totalBalanceIdr(visibleAccounts, data.transactions, data.rates);
  const accountTransactions = selected ? data.transactions.filter((item) => item.accountId === selected.id || item.fromAccountId === selected.id || item.toAccountId === selected.id) : data.transactions;
  const monthSummary = summarizeMonth(accountTransactions, month, data.rates);
  const hasForeignAccount = !selected && data.accounts.some((account) => account.currency !== "IDR");
  return (
    <section aria-label={t("homeTotalBalance")} className="home-account-summary overflow-hidden rounded-panel bg-surface shadow-card">
      <div className="home-account-summary__band relative grid gap-2 overflow-hidden p-5 text-on-primary">
        <div className="relative flex min-w-0 items-center justify-between gap-3"><button type="button" aria-label={`Tampilkan akun, ${selected?.name ?? t(data.accounts.length ? "homeAllAccounts" : "homeNoAccounts")}`} aria-expanded={accountsOpen} aria-haspopup="dialog" onClick={() => setAccountsOpen(true)} className="inline-flex min-h-11 max-w-account-trigger items-center gap-2 rounded-pill border border-on-primary-soft px-3 text-body-sm font-title"><Logo tone="light" className="size-6 shrink-0" alt=""/><span className="truncate">{selected?.name ?? t(data.accounts.length ? "homeAllAccounts" : "homeNoAccounts")}</span><ChevronDown size={16} aria-hidden="true" /></button><span className="text-caption text-on-primary/85">{selected ? `${selected.currency} · ${formatLocalDate(`${month}-01`, "MMMM")}` : t("homeAllCurrencyMonth", { month: formatLocalDate(`${month}-01`, "MMMM") })}</span></div>
        <div className="relative flex flex-wrap items-center gap-2"><span className="text-body-sm font-title">{localizedText("Saldo aktif" )}</span>{hasForeignAccount && <span className="text-caption text-on-primary/85">{t("homeExchangeRate").replace("{date}", formatLocalDate(today))}</span>}</div>
      </div>
      <div className="grid gap-4 p-5">
        <div className="flex min-w-0 items-center gap-2"><Money amountMinor={currentBalance} currency={selected?.currency ?? "IDR"} size="display" className="min-w-0 truncate text-ink" /><IconButton label={hidden ? t("homeShowBalance") : t("homeHideBalance")} onClick={toggleHidden} className="border-transparent bg-transparent text-primary hover:bg-surface-muted">{hidden ? <EyeOff aria-hidden="true"/> : <Eye aria-hidden="true"/>}</IconButton></div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 border-t border-line pt-3"><span data-testid="home-income-label" className="text-caption text-muted">{localizedText("Pemasukan bulan ini" )}</span><span className="text-caption text-muted">{localizedText("Pengeluaran bulan ini" )}</span><div data-testid="home-income-value" className="min-w-0"><Money amountMinor={monthSummary.incomeMinor} currency="IDR" tone="income" showSign size="body-sm" className="flex truncate" /></div><div data-testid="home-expense-value" className="min-w-0"><Money amountMinor={-monthSummary.expenseMinor} currency="IDR" size="body-sm" className="flex truncate" /></div></div>
        <Link href={selected ? `/transactions?account=${encodeURIComponent(selected.id)}` : "/transactions"} className="flex min-h-11 items-center justify-between border-t border-line pt-3 text-body-sm font-title text-primary">{localizedText("Mutasi rekening " )}<span aria-hidden="true">→</span></Link>
      </div>
      <ResponsiveDialog open={accountsOpen} onOpenChange={setAccountsOpen} title={localizedText("Pilih rekening")} description={localizedText("Lihat saldo per rekening atau gabungkan semua rekening.")}>
        <div role="listbox" aria-label={localizedText("Rekening")} className="grid gap-1">
          <button role="option" aria-selected={!selected} onClick={() => { setSelectedId(null); setAccountsOpen(false); }} className="flex min-h-14 items-center justify-between rounded-control px-3 text-left hover:bg-surface-muted"><span>{localizedText("Semua rekening" )}</span>{!selected && <Check size={18} aria-hidden="true"/>}</button>
          {data.accounts.map((account) => <button key={account.id} role="option" aria-selected={selected?.id === account.id} onClick={() => { setSelectedId(account.id); setAccountsOpen(false); }} className="flex min-h-14 items-center justify-between gap-3 rounded-control px-3 text-left hover:bg-surface-muted"><span className="min-w-0"><span className="block truncate font-title">{account.name}</span><span className="text-caption text-muted">{accountTypeLabel(account.type)} / {account.currency}</span></span><span className="flex items-center gap-2"><Money amountMinor={accountBalance(account, data.transactions)} currency={account.currency} size="body-sm"/>{selected?.id === account.id && <Check size={18} aria-hidden="true"/>}</span></button>)}
        </div>
      </ResponsiveDialog>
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
              <InstitutionLogo institutionId={account.institutionId} name={account.name} monogram={account.institutionId === "other" ? account.name.slice(0, 2) : account.institutionId.slice(0, 2)} alt="" size="lg" shape="rounded" className="bg-surface-muted text-muted" />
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
        <li className="account-card-slide shrink-0 snap-start lg:w-auto"><Link href="/accounts/new" className="grid min-h-24 place-items-center gap-1 rounded-card border border-dashed border-border-input bg-surface p-4 text-body-sm font-title text-primary hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"><Plus size={22} aria-hidden="true"/><span>{localizedText("Akun baru" )}</span></Link></li>
      </ul>
    </section>
  );
}

function accountTypeLabel(type: Account["type"]): string {
  const labels: Record<Account["type"], string> = {
    bank: "Bank",
    ewallet: "E-wallet",
    cash: localizedText("Tunai"),
    investment: localizedText("Investasi"),
    credit: localizedText("Kartu kredit"),
    other: localizedText("Lainnya"),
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
    { href: "/assistant", label: t("assistant"), illustration: "assistant" as const },
    { href: "/recap", label: t("homeWeeklyRecap"), illustration: "recap" as const },
    { href: "/reports", label: t("homeFinancialReport"), illustration: "report" as const },
    { href: "/add?tab=upload", label: t("homeUploadDocument"), illustration: "upload" as const },
  ];
  return (
    <nav aria-label={t("homeShortcuts")} className="grid gap-2">
      <h2 className="text-h2 font-h2 text-ink">{localizedText("Akses cepat" )}</h2>
      <ul className="grid grid-cols-4 gap-2">
        {shortcuts.map(({ href, label, illustration }) => (
          <li key={href}>
            <Link
              href={href}
              className="home-menu-tile grid min-h-24 min-w-0 content-start justify-items-center gap-2 rounded-control bg-surface p-2 text-center text-caption text-ink transition-[color,transform] duration-fast hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-focus sm:min-h-28 sm:p-3 sm:text-body-sm"
            >
              <span className="home-menu-tile__icon grid size-12 place-items-center rounded-control bg-surface-tint"><MenuIllustration name={illustration} className="size-11" /></span>
              <span className="min-w-0">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PromoCarousel({ data, today }: { data: AppData; today: string }) {
  const month = today.slice(0, 7);
  const late = data.bills.filter((bill) => bill.dueDate < today).length;
  const upcoming = data.bills.filter((bill) => bill.dueDate >= today && bill.dueDate <= `${month}-28`).length;
  const spent = summarizeMonth(data.transactions, month, data.rates).expenseMinor;
  const title = late ? `${late} tagihan melewati jatuh tempo` : upcoming ? `${upcoming} tagihan perlu disiapkan` : "Lihat pola pengeluaranmu";
  const description = late ? "Periksa jadwal dan tandai pembayaran yang sudah selesai." : spent ? `Pengeluaran bulan ini ${formatMoney(spent)}. Tinjau kategori yang paling banyak dipakai.` : localizedText("Mulai catat transaksi untuk melihat ringkasan bulanan.");
  const href = late ? "/bills" : spent ? "/expenses" : "/assistant";
  return <Link href={href} className="home-promo relative flex min-h-32 items-end overflow-hidden rounded-panel p-4 text-on-primary shadow-card"><FlowPattern className="home-promo__pattern"/><MenuIllustration name={late ? "bill" : "cashflow"} className="home-promo__illustration"/><span className="relative grid max-w-3/4 gap-1"><strong className="text-title">{title}</strong><span className="text-caption text-on-primary/85">{description}</span><span className="mt-1 inline-flex min-h-11 w-fit items-center rounded-pill bg-accent px-4 text-body-sm font-title text-on-accent">{late ? localizedText("Kelola tagihan") : localizedText("Lihat ringkasan")} <span className="ml-2" aria-hidden="true">→</span></span></span></Link>;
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
      <Shapes size={20} />
    </span>
  );
  const fromAccount = data.accounts.find((item) => item.id === transaction.fromAccountId);
  const toAccount = data.accounts.find((item) => item.id === transaction.toAccountId);
  const title = transaction.type === "transfer" ? "Transfer" : transaction.merchant || transaction.note || localizedText("Transaksi");
  const subtitle = [formatLocalDate(transaction.date, "d MMM yyyy"), account?.name, category ? categoryName(category.id, category.name) : undefined].filter(Boolean).join(" · ");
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
        {transaction.type === "transfer" ? <span className="text-caption text-muted block"><span className="block truncate">{localizedText("Dari " )}{fromAccount?.name ?? localizedText("Akun asal")}</span><span className="block truncate">Ke {toAccount?.name ?? localizedText("Akun tujuan")}</span></span> : <span className="text-caption text-muted block truncate">{subtitle}</span>}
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
  onLogout,
  businessData,
}: HomeScreenProps) {
  const [logoutOpen, setLogoutOpen] = useState(false);
  if (status === "loading") return <HomeLoading />;
  if (status === "error") {
    return (
      <section className="flowt-page flowt-page--wide min-h-dvh place-items-center">
        <Card role="alert" className="grid max-w-md justify-items-center gap-3 p-6 text-center">
          <h1 className="text-h2 font-h2 text-ink">{localizedText("Ringkasan belum bisa dimuat" )}</h1>
          <p className="text-body-sm text-muted">{localizedText("Periksa penyimpanan browser, lalu coba lagi." )}</p>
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
      <section className="home-brand-hero">
        <FlowPattern className="home-brand-hero__pattern" />
        <div className="home-brand-hero__top">
          <Link href="/home" aria-label="Flowt" className="inline-flex min-h-11 items-center"><Logo variant="horizontal" tone="light" className="h-8 w-auto" alt="" /></Link>
          <PersonalWorkspaceChip businessData={businessData} />
          <nav aria-label={localizedText("Akun dan bantuan")} className="flex gap-1">
            <Link href="/help" title={localizedText("Hubungi bantuan")} aria-label={localizedText("Hubungi bantuan")} className="grid size-11 place-items-center rounded-control text-on-primary hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary"><Headset size={20} aria-hidden="true" /></Link>
            <Link href="/settings" title={localizedText("Pengaturan")} aria-label={localizedText("Pengaturan")} className="grid size-11 place-items-center rounded-control text-on-primary hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary"><Settings size={20} aria-hidden="true" /></Link>
            <button type="button" title={localizedText("Keluar")} aria-label={localizedText("Keluar dari akun")} onClick={() => setLogoutOpen(true)} className="grid size-11 place-items-center rounded-control text-on-primary hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary"><LogOut size={20} aria-hidden="true" /></button>
          </nav>
        </div>
        <h1 className="home-brand-hero__greeting">{localizedText("Halo, " )}<strong>{firstName(displayUser, "Dita")}</strong></h1>
      </section>
      <div className="home-overlap-card"><BalanceSummary data={displayUser} today={today} /></div>
      <div className="flowt-home-content">
        <PromoCarousel data={data} today={today} />
        {businessData && <PersonalBusinessCard data={businessData} />}
        <HomeShortcuts />
        <AccountList accounts={accounts} />
        {isEmpty ? (
          <HomeEmptyState onLoadDemo={onLoadDemo} isLoadingDemo={isLoadingDemo} />
        ) : (
          <RecentTransactions data={data} />
        )}
      </div>
      <ResponsiveDialog open={logoutOpen} onOpenChange={setLogoutOpen} title={localizedText("Keluar dari flowt?")} description={localizedText("Sesi di perangkat ini akan ditutup. Data demo tetap tersimpan.")}>
        <div className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => setLogoutOpen(false)}>{localizedText("Batal" )}</Button><Button onClick={() => { setLogoutOpen(false); onLogout?.(); }}>{localizedText("Keluar" )}</Button></div>
      </ResponsiveDialog>
    </main>
  );
}
