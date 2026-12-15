"use client";
import { localizedText } from "@/i18n/inline";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useRepositoryData, useTransactionPages } from "@/data/repositories/hooks";
import { filterTransactions, groupTransactionsByDay, parseTransactionFilters, type TransactionFilters } from "@/domain/transaction-list";
import { jakartaDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { TransactionFiltersBar, TransactionTypeChips } from "./transaction-filters";
import { EmptyState } from "@/components/patterns/empty-state";
import { Robot } from "@/components/illustrations/robot";
import { TransactionRow } from "./transaction-row";
import { ListGroup } from "@/components/patterns/list-group";

const pageSize = 20;
function serialize(filters: TransactionFilters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  return params.toString();
}

function SearchForm({ value, onSearch, onClear }: { value: string; onSearch: (value: string) => void; onClear: () => void }) {
  const [search, setSearch] = useState(value);
  return <form onSubmit={(event) => { event.preventDefault(); onSearch(search.trim()); }} className="flex min-w-0 flex-1 items-end gap-2"><Input label={localizedText("Cari transaksi")} labelVisibility="hidden" placeholder={localizedText("Cari merchant, catatan, kategori")} value={search} onChange={(event) => setSearch(event.target.value)} startIcon={<Search size={18} />} autoComplete="off" maxLength={100} name="q" />{value && <IconButton label={localizedText("Hapus pencarian")} onClick={() => { setSearch(""); onClear(); }}><X size={18} aria-hidden="true" /></IconButton>}</form>;
}

export function TransactionListPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const rawQuery = searchParams.get("q") ?? "";
  const filters = useMemo(() => parseTransactionFilters(Object.fromEntries(searchParams.entries())), [searchParams]);
  const dataQuery = useRepositoryData();
  const pages = useTransactionPages(filters, pageSize);
  const data = dataQuery.data;
  const loaded = pages.data?.pages.flatMap((page) => page.items) ?? [];
  const allMatches = data ? filterTransactions(data.transactions, filters, data.categories) : [];
  const today = jakartaDate();
  const completeGroups = data ? groupTransactionsByDay(allMatches, data.rates, today) : [];
  const totals = new Map(completeGroups.map((group) => [group.date, group.netMinor]));
  const groups = groupTransactionsByDay(loaded, data?.rates ?? [], today);
  const count = pages.data?.pages[0]?.total ?? 0;

  function applyFilters(next: TransactionFilters) {
    const query = serialize(next);
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }
  return (
    <main className="flowt-page flowt-page--wide">
      <header className="flex items-center gap-3"><h1 className="text-title font-title text-ink">{localizedText("Transaksi" )}</h1></header>
      <section className="grid min-w-0 gap-3" aria-label={localizedText("Cari dan filter transaksi")}>
        <div className="flex min-w-0 items-center gap-2"><SearchForm key={rawQuery} value={rawQuery} onSearch={(q) => applyFilters({ ...filters, q: q || undefined })} onClear={() => applyFilters({ ...filters, q: undefined })} />{data && <TransactionFiltersBar filters={filters} accounts={data.accounts} categories={data.categories} onApply={applyFilters} onReset={() => applyFilters({})} />}</div>
        {data && <TransactionTypeChips filters={filters} onApply={applyFilters} />}
      </section>
      {pages.isError || dataQuery.isError ? <Card role="alert" className="grid justify-items-center gap-3 text-center"><h2 className="text-title font-title text-ink">{localizedText("Transaksi belum bisa dimuat" )}</h2><p className="text-body-sm text-muted">{localizedText("Coba muat ulang daftar transaksi." )}</p><Button onClick={() => { void pages.refetch(); void dataQuery.refetch(); }}>{localizedText("Coba lagi" )}</Button></Card> : null}
      {(pages.isPending || dataQuery.isPending) && <div role="status" aria-label={localizedText("Memuat transaksi")} className="grid gap-3">{[0, 1, 2, 3].map((item) => <Card key={item} className="flex items-center gap-3"><Skeleton className="size-11 rounded-full" /><div className="grid flex-1 gap-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-24" /></div><Skeleton className="h-4 w-24" /></Card>)}</div>}
      {data && !pages.isPending && !pages.isError && !dataQuery.isError && count === 0 && (
        <Card className="grid justify-items-center gap-2"><EmptyState illustration={data.transactions.length === 0 ? <Robot variant="bust" size={96} /> : undefined} title={data.transactions.length === 0 ? localizedText("Belum ada transaksi") : localizedText("Tidak ada hasil")} description={data.transactions.length === 0 ? localizedText("Transaksi yang kamu catat akan muncul di sini.") : localizedText("Coba ubah pencarian atau filter.")} actionLabel={data.transactions.length === 0 ? localizedText("Tambah transaksi") : localizedText("Reset pencarian & filter")} href={data.transactions.length === 0 ? "/add" : undefined} onAction={data.transactions.length === 0 ? undefined : () => applyFilters({})} />{data.transactions.length === 0 && <><Button asChild variant="outline"><Link href="/add?tab=upload">{localizedText("Impor transaksi" )}</Link></Button><Link className="min-h-control-md inline-flex items-center px-3 text-body-sm font-title text-primary focus-visible:outline-2 focus-visible:outline-focus" href="/assistant">{localizedText("Tanya Flowt AI")}</Link></>}</Card>
      )}
      {groups.length > 0 && data && <section aria-label={localizedText("Daftar transaksi")} className="grid gap-5">
        {groups.map((group) => {
          const net = totals.get(group.date) ?? 0;
          return <section key={group.date} aria-labelledby={`day-${group.date}`} className="grid min-w-0 gap-1"><header className="flex min-w-0 items-baseline justify-between gap-3 px-3"><h2 id={`day-${group.date}`} className="text-body-sm font-title min-w-0 truncate text-ink">{group.label}</h2>{net !== 0 && <p className={`shrink-0 text-caption tabular-nums ${net > 0 ? "text-income" : "text-expense"}`}>{localizedText("Bersih " )}{net > 0 ? "+" : "−"}{formatMoney(Math.abs(net))}</p>}</header><ListGroup label={group.label} className="w-full min-w-0">{group.transactions.map((transaction) => <TransactionRow key={transaction.id} transaction={transaction} accounts={data.accounts} categories={data.categories} />)}</ListGroup></section>;
        })}
      </section>}
      {pages.hasNextPage && <Button variant="outline" fullWidth onClick={() => void pages.fetchNextPage()} loading={pages.isFetchingNextPage}>{localizedText("Muat transaksi berikutnya" )}</Button>}
      {!pages.isPending && !pages.isError && count > 0 && !pages.hasNextPage && <p className="text-caption text-muted text-center">{localizedText("Semua " )}{count} {localizedText("transaksi sudah ditampilkan" )}</p>}
      {pages.isFetchingNextPage && <p className="text-caption text-muted text-center" role="status">{localizedText("Memuat transaksi berikutnya…" )}</p>}
    </main>
  );
}
