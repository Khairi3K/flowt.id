"use client";
import { currentLocale, localizedText } from "@/i18n/inline";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ExpenseBreakdown, ExpenseTrendPoint } from "@/domain/expense-analytics";
import type { Currency } from "@/domain/types";
import { formatMoney } from "@/lib/money";
import { formatLocalDate } from "@/lib/dates";

const sliceColors = [
  "var(--color-primary)",
  "var(--color-accent)",
  "var(--color-success)",
  "var(--color-danger)",
  "var(--color-category-food-ink)",
  "var(--color-category-transport-ink)",
  "var(--color-category-shopping-ink)",
  "var(--color-category-home-ink)",
];

function compact(value: number, currency: Currency) {
  return new Intl.NumberFormat(currentLocale() === "en" ? "en-US" : "id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value / 10 ** (currency === "IDR" ? 0 : 2));
}

export function ExpenseTrendChart({
  data,
  currency,
}: {
  data: ExpenseTrendPoint[];
  currency: Currency;
}) {
  return (
    <div className="h-52 min-w-0" role="img" aria-label={localizedText("Grafik tren pengeluaran per bulan")}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 4 }}>
          <CartesianGrid vertical={false} stroke="var(--color-line)" />
          <XAxis
            dataKey="label"
            tick={{ fill: "var(--color-muted)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={(value: number) => compact(value, currency)}
            tick={{ fill: "var(--color-muted)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={56}
            tickCount={4}
          />
          <Tooltip
            formatter={(value) => [formatMoney(Number(value), currency), localizedText("Pengeluaran")]}
            labelFormatter={(_, payload) => { const month = String(payload[0]?.payload?.month ?? ""); return /^\d{4}-\d{2}$/.test(month) ? formatLocalDate(`${month}-01`, "MMMM yyyy") : month; }}
            contentStyle={{
              borderColor: "var(--color-line)",
              borderRadius: "var(--radius-control)",
              color: "var(--color-ink)",
              fontSize: 12,
            }}
          />
          <Bar dataKey="amountMinor" radius={[8, 8, 0, 0]} isAnimationActive={false}>{data.map((point, index) => <Cell key={point.month} fill={index === data.length - 1 ? "var(--color-primary)" : "var(--color-surface-tint)"} />)}</Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ExpenseDonutChart({
  data,
  currency,
  centerLabel,
  onSelect,
}: {
  data: ExpenseBreakdown[];
  currency: Currency;
  centerLabel: string;
  onSelect?: (item: ExpenseBreakdown) => void;
}) {
  return (
    <div className="relative h-64 min-w-0" role="img" aria-label={localizedText("Diagram donat rincian pengeluaran")}>
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="amountMinor"
              nameKey="label"
              innerRadius="62%"
              outerRadius="82%"
              paddingAngle={1}
              stroke="var(--color-surface)"
              strokeWidth={3}
              isAnimationActive={false}
              onClick={(entry) => {
                const item = entry.payload as ExpenseBreakdown | undefined;
                if (item) onSelect?.(item);
              }}
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.id}
                  fill={sliceColors[index % sliceColors.length]}
                  className={onSelect ? "cursor-pointer" : undefined}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [formatMoney(Number(value), currency), name]}
              contentStyle={{
                borderColor: "var(--color-line)",
                borderRadius: "var(--radius-control)",
                color: "var(--color-ink)",
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="grid h-full place-items-center text-caption text-muted">{localizedText("Belum ada rincian" )}</div>
      )}
      <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
        <span className="text-caption text-muted">{localizedText("Total pengeluaran" )}</span>
        <span className="text-title font-title tabular-nums text-ink">{centerLabel}</span>
      </div>
    </div>
  );
}
