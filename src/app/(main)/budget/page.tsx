import { Suspense } from "react";
import { BudgetDashboard } from "@/features/budget/components/budget-dashboard";
export default function Page() {
  return <Suspense fallback={<main className="mx-auto max-w-6xl p-4"><div className="h-48 flowt-skeleton rounded-card bg-surface" /></main>}><BudgetDashboard /></Suspense>;
}
