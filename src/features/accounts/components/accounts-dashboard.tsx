"use client";

import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { useRepositoryData } from "@/data/repositories/hooks";
import { accountBalance } from "@/domain/balances";
import { Money } from "@/components/patterns/money";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function AccountsDashboard() {
  const query = useRepositoryData();
  if (query.isPending) {
    return <div className="mx-auto grid w-full max-w-[1200px] gap-4 p-4 sm:p-6" role="status" aria-label="Memuat akun"><Skeleton className="h-12 w-48" /><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /></div>;
  }
  if (query.isError || !query.data) {
    return <section role="alert" className="mx-auto grid min-h-[55dvh] max-w-md place-items-center p-4"><Card className="grid justify-items-center gap-3 text-center"><h1 className="text-h2 font-h2 text-ink">Akun belum bisa dimuat</h1><Button onClick={() => void query.refetch()}>Coba lagi</Button></Card></section>;
  }
  const { accounts, transactions } = query.data;
  return (
    <main className="mx-auto grid w-full max-w-[1200px] gap-5 p-4 sm:p-6 lg:p-8">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2"><Button asChild variant="ghost" className="px-2"><Link href="/home" aria-label="Kembali ke Home"><ArrowLeft aria-hidden="true" />Home</Link></Button><h1 className="text-h1 font-h1 text-ink">Akun</h1></div>
        <Button asChild leftIcon={<Plus aria-hidden="true" />}><Link href="/accounts/new">Tambah akun</Link></Button>
      </header>
      {accounts.length === 0 ? (
        <Card className="grid justify-items-center gap-3 py-10 text-center"><h2 className="text-h2 font-h2 text-ink">Belum ada akun</h2><p className="text-body-sm text-muted">Tambahkan akun untuk mulai mencatat dan menghitung saldo.</p><Button asChild><Link href="/accounts/new">Tambah akun</Link></Button></Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {accounts.map((account) => (
            <li key={account.id}>
              <Link href={`/accounts/${account.id}`} className="border-line bg-surface hover:bg-canvas focus-visible:outline-focus flex min-h-24 items-center gap-4 rounded-card border p-4 focus-visible:outline-2">
                <Avatar variant="monogram" fallback={account.institutionId === "other" ? account.name.slice(0, 2).toUpperCase() : account.institutionId.slice(0, 2).toUpperCase()} alt="" />
                <span className="min-w-0 flex-1"><span className="text-title font-title text-ink block truncate">{account.name}</span><span className="text-caption text-muted block">{accountType(account.type)} · {account.currency}</span><Money amountMinor={accountBalance(account, transactions)} currency={account.currency} size="title" className="mt-1 block" /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export function accountType(type: string) {
  const labels: Record<string, string> = { bank: "Bank", ewallet: "E-wallet", cash: "Tunai", investment: "Investasi", credit: "Kartu kredit", other: "Lainnya" };
  return labels[type] ?? "Lainnya";
}
