import { Suspense } from "react";
import { TransactionListPage } from "@/features/transactions/components/transaction-list-page";
export default function Page() {
  return <Suspense fallback={<main role="status" className="p-4">Memuat transaksi…</main>}><TransactionListPage /></Suspense>;
}
