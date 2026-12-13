"use client";
import { localizedText } from "@/i18n/inline";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRepositoryData } from "@/data/repositories/hooks";
import { jakartaDate } from "@/lib/dates";
import { ManualTransactionForm } from "./manual-transaction-form";

export function ManualTransactionPage({ embedded = false }: { embedded?: boolean }) {
  const query = useRepositoryData();
  const [today] = useState(() => jakartaDate());
  if (query.isPending) {
    return <section role="status" aria-label={localizedText("Memuat formulir transaksi")} className="mx-auto grid w-full max-w-2xl gap-4 p-4"><Skeleton className="h-12 w-48" /><Skeleton className="h-64 w-full" /><Skeleton className="h-56 w-full" /></section>;
  }
  if (query.isError || !query.data) {
    return <section role="alert" className="mx-auto grid  max-w-md place-items-center p-4"><Card className="grid justify-items-center gap-3 text-center"><h1 className="text-h2 font-h2 text-ink">{localizedText("Data transaksi belum bisa dimuat" )}</h1><Button onClick={() => void query.refetch()}>{localizedText("Coba lagi" )}</Button><Button asChild variant="outline"><Link href="/home">{localizedText("Kembali" )}</Link></Button></Card></section>;
  }
  return <ManualTransactionForm data={query.data} today={today} embedded={embedded} />;
}
