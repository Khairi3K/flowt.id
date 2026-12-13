
import { localizedText } from "@/i18n/inline";
import { categoryName } from "@/i18n/category-names";
import Link from "next/link";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight } from "lucide-react";
import { categoryIcons } from "@/components/patterns/category-icon";
import type { Account, Category, Transaction } from "@/domain/types";
import { formatMoney } from "@/lib/money";

export function TransactionRow({ transaction, accounts, categories }: { transaction: Transaction; accounts: readonly Account[]; categories: readonly Category[] }) {
  const category = categories.find((item) => item.id === transaction.categoryId);
  const Icon = transaction.type === "transfer" ? ArrowLeftRight : transaction.type === "income" ? ArrowDownLeft : category ? categoryIcons[category.icon] ?? ArrowUpRight : ArrowUpRight;
  const categoryLabel = category ? categoryName(category.id, category.name) : localizedText("Tanpa kategori");
  const fromAccount = accounts.find((item) => item.id === transaction.fromAccountId);
  const toAccount = accounts.find((item) => item.id === transaction.toAccountId);
  const merchant = transaction.type === "transfer"
    ? "Transfer"
    : transaction.merchant || transaction.note || localizedText("Transaksi tanpa keterangan");
  const account = transaction.type === "transfer" ? "Transfer" : accounts.find((item) => item.id === transaction.accountId)?.name ?? localizedText("Akun dihapus");
  const amount = transaction.type === "expense" ? -transaction.amountMinor : transaction.amountMinor;
  const color = transaction.type === "income" ? "text-income" : "text-ink";
  return (
    <li>
      <Link href={`/transactions/${transaction.id}`} className="flowt-interactive focus-visible:ring-focus hover:bg-canvas flex min-h-16 w-full min-w-0 items-center gap-3 rounded-control px-3 py-2 focus-visible:ring-2">
        <span className={`bg-canvas grid size-11 shrink-0 place-items-center rounded-full ${color}`} aria-hidden="true"><Icon size={19} /></span>
        <span className="min-w-0 flex-1"><span className="block truncate text-body-sm font-title text-ink">{merchant}</span>{transaction.type === "transfer" ? <><span className="text-caption mt-1 block truncate text-muted">{localizedText("Dari " )}{fromAccount?.name ?? localizedText("Akun dihapus")}</span><span className="text-caption block truncate text-muted">{localizedText("Ke ")}{toAccount?.name ?? localizedText("Akun dihapus")}</span></> : <span className="text-caption mt-1 block truncate text-muted">{`${account} · ${categoryLabel}`}</span>}</span>
        <span className={`shrink-0 text-right text-body-sm font-title tabular-nums ${color}`}>{transaction.type === "transfer" ? "" : transaction.type === "income" ? "+" : "−"}{formatMoney(Math.abs(amount), transaction.currency)}</span>
      </Link>
    </li>
  );
}
