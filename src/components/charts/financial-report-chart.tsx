"use client";
import { currentLocale } from "@/i18n/inline";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { FinancialReport } from "@/domain/financial-report";
import type { Currency } from "@/domain/types";
import { formatMoney } from "@/lib/money";
import { formatLocalDate } from "@/lib/dates";
import { translate } from "@/i18n/use-t";

export function FinancialReportChart({ data, currency }: { data: FinancialReport["trend"]; currency: Currency }) {
  return <div className="flowt-chart-enter h-48 min-w-0" role="img" aria-label={translate("id", "reportTrend")}>
    <ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
      <CartesianGrid vertical={false} stroke="var(--color-line)" strokeDasharray="3 5" /><XAxis dataKey="month" tickFormatter={(v: string) => formatLocalDate(`${v}-01`, "MMM yy")} tickLine={false} axisLine={false} /><YAxis tickFormatter={(v: number) => new Intl.NumberFormat(currentLocale() === "en" ? "en-US" : "id-ID", { notation: "compact", maximumFractionDigits: 1 }).format(v / (currency === "IDR" ? 1 : 100)).replace(/\s/g, "")} tickLine={false} axisLine={false} width={52} /><Tooltip formatter={(value) => formatMoney(Number(value), currency)} /><Bar dataKey="incomeMinor" name={translate("id", "reportIncome")} fill="var(--color-income)" radius={[4, 4, 0, 0]} /><Bar dataKey="expenseMinor" name={translate("id", "reportExpense")} fill="var(--color-expense)" radius={[4, 4, 0, 0]} />
    </BarChart></ResponsiveContainer></div>;
}
