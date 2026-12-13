import { Suspense } from "react";
import { TransactionListPage } from "@/features/transactions/components/transaction-list-page";
export default function Page() {
  return <Suspense fallback={<main role="status" className="p-4">{localizedText("Memuat transaksi…" )}</main>}><TransactionListPage /></Suspense>;
}
import { localizedText } from "@/i18n/inline";
