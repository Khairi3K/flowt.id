import { Suspense } from "react";
import { ReportsDashboard } from "@/features/reports/components/reports-dashboard";
export default function Page() { return <Suspense fallback={<main className="mx-auto max-w-5xl p-4"><div className="h-56 flowt-skeleton rounded-card bg-surface" /></main>}><ReportsDashboard /></Suspense>; }
