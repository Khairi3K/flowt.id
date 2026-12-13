"use client";
import { localizedText } from "@/i18n/inline";

import Link from "next/link";
import { useState } from "react";
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRepositoryData, useDeleteAccount } from "@/data/repositories/hooks";
import { accountBalance } from "@/domain/balances";
import { accountDeletionBlockReason, summarizeAccount, transactionsForAccount } from "@/domain/account-activity";
import type { Account, Transaction } from "@/domain/types";
import { formatLocalDate } from "@/lib/dates";
import { AccountForm } from "./account-form";
import { accountType } from "./accounts-dashboard";
import { Money } from "@/components/patterns/money";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { InstitutionLogo } from "@/components/patterns/institution-logo";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { toast } from "@/components/ui/toast";
import { Skeleton } from "@/components/ui/skeleton";

export function AccountDetail({ accountId, institutions }: { accountId: string; institutions: readonly { id: string; name: string; monogram: string }[] }) {
  const router = useRouter();
  const query = useRepositoryData();
  const removeAccount = useDeleteAccount();
  const [editing, setEditing] = useState(false);
  if (query.isPending) return <div role="status" aria-label={localizedText("Memuat detail akun")} className="mx-auto grid max-w-2xl gap-4 p-4"><Skeleton className="h-12 w-48" /><Skeleton className="h-36 w-full" /><Skeleton className="h-24 w-full" /></div>;
  if (query.isError || !query.data) return <section role="alert" className="mx-auto grid  max-w-md place-items-center p-4"><Card className="grid justify-items-center gap-3"><h1 className="text-h2 font-h2 text-ink">{localizedText("Akun belum bisa dimuat" )}</h1><Button onClick={() => void query.refetch()}>{localizedText("Coba lagi" )}</Button></Card></section>;
  const data = query.data;
  const account = data.accounts.find((item) => item.id === accountId);
  if (!account) return <section className="mx-auto grid  max-w-md place-items-center p-4"><Card className="grid justify-items-center gap-3 text-center"><h1 className="text-h2 font-h2 text-ink">{localizedText("Akun tidak ditemukan" )}</h1><Button asChild variant="outline"><Link href="/accounts">{localizedText("Kembali ke akun" )}</Link></Button></Card></section>;
  const accountIdToDelete = account.id;
  const history = transactionsForAccount(account.id, data.transactions);
  const summary = summarizeAccount(account, data.transactions);
  const blockReason = accountDeletionBlockReason(data, account.id);
  const hasTransactions = history.length > 0;
  const hasBills = data.bills.some((bill) => bill.accountId === account.id);
  const expenses = history.filter((transaction) => transaction.type === "expense" && transaction.accountId === account.id);

  async function deleteAccount() {
    try {
      await removeAccount.mutateAsync(accountIdToDelete);
      toast.success(localizedText("Akun berhasil dihapus."));
      router.replace("/accounts");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : localizedText("Akun belum bisa dihapus."));
    }
  }

  return (
    <main className="flowt-page flowt-page--wide">
      <header className="grid min-w-0 gap-3 sm:flex sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2"><Button asChild variant="ghost" className="px-2"><Link href="/accounts" aria-label={localizedText("Kembali ke akun")}><ArrowLeft aria-hidden="true" /></Link></Button><h1 className="text-h1 font-h1 text-ink truncate">{account.name}</h1></div>
        <div className="flex shrink-0 gap-2"><Button variant="outline" leftIcon={<Pencil aria-hidden="true" />} onClick={() => setEditing(true)}>{localizedText("Ubah" )}</Button><AlertDialog title={localizedText("Hapus akun?")} description={blockReason ?? localizedText("Akun ini akan dihapus dari data lokal.")} confirmLabel={localizedText("Hapus akun")} trigger={<Button variant="danger" leftIcon={<Trash2 aria-hidden="true" />} disabled={Boolean(blockReason)}>{localizedText("Hapus" )}</Button>} onConfirm={() => void deleteAccount()} /></div>
      </header>
      {blockReason && <p className="text-caption text-muted">{blockReason}</p>}
      <section role="region" aria-label={localizedText("Saldo akun")} className="bg-primary text-on-primary grid gap-4 rounded-card p-4 sm:grid-cols-2 sm:items-center sm:p-6">
        <InstitutionLogo institutionId={account.institutionId} name={account.name} monogram={account.institutionId === "other" ? account.name.slice(0, 2) : account.institutionId.slice(0, 2)} alt="" size="lg" />
        <div><p className="text-body-sm">{accountType(account.type)} · {account.currency}</p><p className="text-caption mt-2">{localizedText("Saldo saat ini" )}</p><Money amountMinor={accountBalance(account, data.transactions)} currency={account.currency} size="display" tone="inverse" /></div>
      </section>
      <section aria-label={localizedText("Ringkasan akun")} className="grid grid-cols-2 gap-3">
        <SummaryCard label={localizedText("Pemasukan")} amountMinor={summary.incomeMinor} type="income" currency={account.currency} />
        <SummaryCard label={localizedText("Pengeluaran")} amountMinor={summary.expenseMinor} type="expense" currency={account.currency} />
      </section>
      <TransactionSection title={localizedText("Riwayat transaksi")} transactions={history} account={account} empty={localizedText("Belum ada transaksi pada akun ini.")} />
      <TransactionSection title={localizedText("Pengeluaran akun ini")} transactions={expenses} account={account} empty={localizedText("Belum ada pengeluaran pada akun ini.")} />
      <ResponsiveDialog open={editing} onOpenChange={setEditing} title={localizedText("Ubah akun")} description={localizedText("Perbarui nama dan informasi akun.")}>
        <AccountForm institutions={institutions} initial={account} currencyLocked={hasTransactions || hasBills} onSaved={() => setEditing(false)} />
      </ResponsiveDialog>
    </main>
  );
}

function SummaryCard({ label, amountMinor, type, currency }: { label: string; amountMinor: number; type: "income" | "expense"; currency: Account["currency"] }) {
  const Icon = type === "income" ? ArrowDownLeft : ArrowUpRight;
  return <Card className="grid gap-2"><span className={`flex items-center gap-2 text-body-sm ${type === "income" ? "text-success" : "text-danger"}`}><Icon size={18} aria-hidden="true" />{label}</span><Money amountMinor={amountMinor} currency={currency} size="title" /></Card>;
}

function TransactionSection({ title, transactions, account, empty }: { title: string; transactions: readonly Transaction[]; account: Account; empty: string }) {
  return (
    <section className="grid gap-3" aria-label={title}>
      <h2 className="text-title font-title text-ink">{title}</h2>
      {transactions.length === 0 ? <Card className="text-body-sm text-muted">{empty}</Card> : (
        <Card padding="sm" className="grid min-w-0">
          {transactions.map((transaction) => {
            const isIncoming = transaction.type === "transfer" && transaction.toAccountId === account.id;
            const isExpense = transaction.type === "expense" || (transaction.type === "transfer" && !isIncoming);
            const sign = isIncoming || transaction.type === "income" ? "+" : isExpense ? "−" : "";
            const title = transaction.type === "transfer" ? (isIncoming ? localizedText("Transfer masuk") : localizedText("Transfer keluar")) : transaction.merchant || (transaction.type === "income" ? localizedText("Pemasukan") : localizedText("Pengeluaran"));
            return <Link key={transaction.id} href={`/transactions/${transaction.id}`} className="border-line flex min-h-16 min-w-0 items-center gap-3 border-b py-3 last:border-0 focus-visible:outline-focus focus-visible:outline-2">
              <Avatar variant="monogram" fallback={transaction.type === "transfer" ? "TR" : transaction.merchant.slice(0, 2)} alt="" aria-hidden="true" />
              <span className="min-w-0 flex-1"><span className="text-body-sm font-title text-ink block truncate">{title}</span><span className="text-caption text-muted block truncate">{formatLocalDate(transaction.date, "d MMM yyyy")} · {transaction.note || transaction.categoryId || account.name}</span></span>
              <span className="flex min-w-0 max-w-40 items-baseline gap-1"><span aria-hidden="true">{sign}</span><Money amountMinor={transaction.amountMinor} currency={transaction.currency} size="body-sm" className="block truncate" /></span>
            </Link>;
          })}
        </Card>
      )}
    </section>
  );
}
