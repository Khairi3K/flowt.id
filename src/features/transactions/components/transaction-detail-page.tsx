"use client";
import { localizedText } from "@/i18n/inline";
import { categoryName } from "@/i18n/category-names";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useDeleteTransaction, useRepositoryData, useRestoreTransaction } from "@/data/repositories/hooks";
import { transactionTypeLabel } from "@/domain/transaction-list";
import { formatLocalDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { isBillPaidForDueDate } from "@/domain/bills";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { ManualTransactionForm } from "./manual-transaction-form";

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="grid gap-1"><dt className="text-caption text-muted">{label}</dt><dd className="text-body-sm text-ink break-words">{children || "—"}</dd></div>;
}

export function TransactionDetailPage({ transactionId }: { transactionId: string }) {
  const router = useRouter();
  const query = useRepositoryData();
  const deleteTransaction = useDeleteTransaction();
  const restoreTransaction = useRestoreTransaction();
  const [editing, setEditing] = useState(false);
  if (query.isPending) return <main role="status" aria-label={localizedText("Memuat detail transaksi")} className="mx-auto grid max-w-2xl gap-4 p-4"><Skeleton className="h-12 w-48" /><Skeleton className="h-40 w-full" /><Skeleton className="h-56 w-full" /></main>;
  if (query.isError || !query.data) return <main role="alert" className="mx-auto grid  max-w-md place-items-center p-4"><Card className="grid justify-items-center gap-3"><h1 className="text-h2 font-h2 text-ink">{localizedText("Transaksi belum bisa dimuat" )}</h1><Button onClick={() => void query.refetch()}>{localizedText("Coba lagi" )}</Button></Card></main>;
  const data = query.data;
  const transaction = data.transactions.find((item) => item.id === transactionId);
  if (!transaction) return <main className="mx-auto grid  max-w-md place-items-center p-4"><Card className="grid justify-items-center gap-3 text-center"><h1 className="text-h2 font-h2 text-ink">{localizedText("Transaksi tidak ditemukan" )}</h1><Button asChild variant="outline"><Link href="/transactions">{localizedText("Kembali ke transaksi" )}</Link></Button></Card></main>;
  const account = data.accounts.find((item) => item.id === transaction.accountId);
  const from = data.accounts.find((item) => item.id === transaction.fromAccountId);
  const to = data.accounts.find((item) => item.id === transaction.toAccountId);
  const category = data.categories.find((item) => item.id === transaction.categoryId);
  const bill = data.bills.find((item) => item.id === transaction.billId);
  const relatedFee = transaction.type === "transfer" ? data.transactions.find((item) => item.relatedTransactionId === transaction.id) : undefined;
  const relatedTransfer = transaction.relatedTransactionId ? data.transactions.find((item) => item.id === transaction.relatedTransactionId) : undefined;
  const accountMissing = transaction.type === "transfer" ? !from || !to : !account;
  const canEdit = !transaction.relatedTransactionId && !accountMissing;
  const color = transaction.type === "income" ? "text-income" : transaction.type === "expense" ? "text-expense" : "text-ink";
  const transactionIdToDelete = transaction.id;

  async function remove() {
    try {
      const snapshot = await deleteTransaction.mutateAsync(transactionIdToDelete);
      toast(localizedText("Transaksi dihapus"), {
        duration: 5000,
        action: { label: "Urungkan", onClick: () => { void restoreTransaction.mutateAsync(snapshot).then(() => toast.success(localizedText("Transaksi dipulihkan."))).catch((error: unknown) => toast.error(error instanceof Error ? error.message : localizedText("Transaksi tidak bisa dipulihkan."))); } },
      });
      router.replace("/transactions");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : localizedText("Transaksi belum bisa dihapus."));
    }
  }

  return (
    <main className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-5 p-4 sm:p-6 lg:p-8">
      <header className="flex min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-center gap-2"><Button asChild variant="ghost" className="shrink-0 px-2"><Link href="/transactions" aria-label={localizedText("Kembali ke transaksi")}><ArrowLeft aria-hidden="true" /></Link></Button><h1 className="min-w-0 text-h1 font-h1 truncate text-ink">{localizedText("Detail transaksi" )}</h1></div><div className="flex shrink-0 justify-end gap-2">{canEdit && <Button variant="outline" leftIcon={<Pencil aria-hidden="true" />} onClick={() => setEditing(true)}>{localizedText("Ubah" )}</Button>}<AlertDialog title={localizedText("Hapus transaksi?")} description={transaction.type === "transfer" && relatedFee ? "Transfer dan biaya admin terkait akan dihapus bersama." : bill ? `Tagihan ${bill.name} akan kembali belum dibayar.` : accountMissing ? localizedText("Riwayat ini tertaut ke akun yang sudah tidak tersedia.") : localizedText("Transaksi akan dihapus dari riwayat dan saldo akun dihitung ulang.")} confirmLabel={localizedText("Hapus transaksi")} trigger={<Button variant="danger" leftIcon={<Trash2 aria-hidden="true" />}>{localizedText("Hapus transaksi" )}</Button>} onConfirm={() => void remove()} /></div></header>
      {!canEdit && !transaction.relatedTransactionId && <p className="text-body-sm text-muted">{localizedText("Akun yang dipakai tidak tersedia. Transaksi tetap dapat dilihat atau dihapus." )}</p>}
      <Card className="grid justify-items-center gap-2 py-7 text-center"><p className="text-body-sm text-muted">{localizedText(transactionTypeLabel(transaction.type))}</p><p className={`text-display font-display tabular-nums ${color}`}>{transaction.type === "transfer" ? "" : transaction.type === "income" ? "+" : "−"}{formatMoney(transaction.amountMinor, transaction.currency)}</p>{transaction.type === "transfer" && <p className="text-body-sm text-ink">{from?.name ?? localizedText("Akun dihapus")} → {to?.name ?? localizedText("Akun dihapus")}</p>}</Card>
      <Card><h2 className="text-title font-title text-ink">{localizedText("Informasi transaksi" )}</h2><dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2"><Info label={localizedText("Jenis")}>{localizedText(transactionTypeLabel(transaction.type))}</Info><Info label={localizedText("Tanggal")}>{formatLocalDate(transaction.date, "EEEE, d MMMM yyyy")}</Info><Info label={localizedText("Akun")}>{transaction.type === "transfer" ? `${from?.name ?? localizedText("Akun dihapus")} → ${to?.name ?? localizedText("Akun dihapus")}` : account?.name ?? localizedText("Akun dihapus")}</Info><Info label={localizedText("Kategori")}>{category ? categoryName(category.id, category.name) : transaction.type === "transfer" ? localizedText("Transfer") : localizedText("Tanpa kategori")}</Info><Info label={localizedText("Merchant")}>{transaction.merchant || localizedText("Tidak diisi")}</Info><Info label={localizedText("Catatan")}>{transaction.note || localizedText("Tidak ada catatan")}</Info>{bill && <Info label={localizedText("Tagihan terkait")}>{bill.name} · {isBillPaidForDueDate(bill, data.transactions, transaction.billDueDate ?? bill.dueDate) ? localizedText("Lunas") : localizedText("Belum dibayar")}</Info>}{relatedFee && <Info label={localizedText("Biaya admin terkait")}>{formatMoney(relatedFee.amountMinor, relatedFee.currency)}</Info>}{relatedTransfer && <Info label="Transfer terkait"><Link className="text-primary underline underline-offset-2" href={`/transactions/${relatedTransfer.id}`}>{localizedText("Lihat detail transfer" )}</Link></Info>}</dl></Card>
      {canEdit && <ResponsiveDialog open={editing} onOpenChange={setEditing} title={localizedText("Ubah transaksi")} description={localizedText("Jenis transaksi tetap seperti saat dibuat.")}><ManualTransactionForm data={data} today={transaction.date} transaction={transaction} relatedFee={relatedFee} embedded onSaved={() => setEditing(false)} onCancel={() => setEditing(false)} /></ResponsiveDialog>}
    </main>
  );
}
