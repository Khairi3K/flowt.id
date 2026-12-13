
import { localizedText } from "@/i18n/inline";import { Suspense } from "react";
import { ExpensesDashboard } from "@/features/expenses/components/expenses-dashboard";
export default function Page() {
  return <Suspense fallback={<main role="status" aria-label={localizedText("Memuat pengeluaran")} className="grid gap-4 p-4"><div className="h-28 flowt-skeleton rounded-card bg-status-bg" /><div className="h-56 flowt-skeleton rounded-card bg-status-bg" /></main>}>
    <ExpensesDashboard />
  </Suspense>;
}
