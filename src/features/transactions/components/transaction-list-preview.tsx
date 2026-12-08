import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export type TransactionPreviewState = "loading" | "error" | "empty" | "no-results";
export function TransactionListPreview({ state }: { state: TransactionPreviewState }) {
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-2xl grid-cols-[minmax(0,1fr)] content-start gap-5 bg-canvas p-4 sm:p-6">
      <header><p className="text-caption text-muted">Riwayat keuangan</p><h1 className="text-h1 font-h1 text-ink">Transaksi</h1></header>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"><div className="min-h-control-md rounded-control border border-line bg-surface px-3 py-2 text-body-sm text-muted">Cari merchant, catatan, kategori</div><Button variant="outline">Filter</Button></div>
      {state === "loading" && <div role="status" aria-label="Memuat transaksi" className="grid gap-3">{[0, 1, 2, 3].map((item) => <Card key={item} className="flex items-center gap-3"><Skeleton className="size-11 rounded-full" /><div className="grid flex-1 gap-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-24" /></div><Skeleton className="h-4 w-24" /></Card>)}</div>}
      {state === "error" && <Card role="alert" className="grid justify-items-center gap-3 text-center"><h2 className="text-title font-title text-ink">Transaksi belum bisa dimuat</h2><p className="text-body-sm text-muted">Coba muat ulang daftar transaksi.</p><Button>Coba lagi</Button></Card>}
      {state === "empty" && <Card className="grid justify-items-center gap-2 py-10 text-center"><h2 className="text-title font-title text-ink">Belum ada transaksi</h2><p className="text-body-sm text-muted">Transaksi yang kamu catat akan muncul di sini.</p><Button asChild><Link href="/add">Tambah transaksi</Link></Button></Card>}
      {state === "no-results" && <Card className="grid justify-items-center gap-2 py-10 text-center"><h2 className="text-title font-title text-ink">Tidak ada hasil</h2><p className="text-body-sm text-muted">Coba ubah pencarian atau filter.</p><Button variant="outline">Reset pencarian &amp; filter</Button></Card>}
    </main>
  );
}
