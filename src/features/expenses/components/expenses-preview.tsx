"use client";
import { localizedText } from "@/i18n/inline";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export type ExpensePreviewState = "loading" | "error" | "empty";

export function ExpensesPreview({ state }: { state: ExpensePreviewState }) {
  const [currentState, setCurrentState] = useState(state);
  return (
    <main className="flowt-page flowt-page--wide">
      <header><p className="text-caption text-muted">{localizedText("Pengeluaran bulanan" )}</p><h1 className="text-h1 font-h1 text-ink">{localizedText("Pengeluaran" )}</h1></header>
      {currentState === "loading" && (
        <section role="status" aria-label={localizedText("Memuat pengeluaran")} className="grid gap-4">
          <Skeleton className="h-28 w-full rounded-card" />
          <Skeleton className="h-52 w-full rounded-card" />
          <Skeleton className="h-72 w-full rounded-card" />
        </section>
      )}
      {currentState === "error" && (
        <Card role="alert" className="grid justify-items-center gap-3 text-center">
          <h2 className="text-title font-title text-ink">{localizedText("Pengeluaran belum bisa dimuat" )}</h2>
          <p className="text-body-sm text-muted">{localizedText("Coba muat ulang ringkasan pengeluaran." )}</p>
          <Button onClick={() => setCurrentState("loading")}>{localizedText("Coba lagi" )}</Button>
        </Card>
      )}
      {currentState === "empty" && (
        <Card className="grid justify-items-center gap-2 py-10 text-center">
          <h2 className="text-title font-title text-ink">{localizedText("Belum ada pengeluaran" )}</h2>
          <p className="text-body-sm text-muted">{localizedText("Pengeluaran pada periode ini akan muncul di sini." )}</p>
        </Card>
      )}
    </main>
  );
}
