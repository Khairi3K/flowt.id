"use client";
import type { Currency } from "@/domain/types";
import { formatMoney } from "@/lib/money";
import { useUiStore } from "@/stores/ui-store";

interface MoneyProps {
  amountMinor: number;
  currency?: Currency;
  size?: "display" | "h1" | "h2" | "title" | "body" | "body-sm";
  tone?: "normal" | "income" | "expense" | "inverse";
  className?: string;
  showSign?: boolean;
}
const scale = {
  display: "text-display font-display",
  h1: "text-h1 font-h1",
  h2: "text-h2 font-h2",
  title: "text-title font-title",
  body: "text-body font-body",
  "body-sm": "text-body-sm font-body-sm",
};

export function Money({ amountMinor, currency = "IDR", size = "body", tone = "normal", className = "", showSign = false }: MoneyProps) {
  const hidden = useUiStore((state) => state.balancesHidden);
  const color = tone === "inverse" ? "text-on-primary" : tone === "income" ? "text-success" : tone === "expense" ? "text-danger" : "text-ink";
  const currencyLabel = new Intl.NumberFormat("id-ID", { style: "currency", currency }).formatToParts(0).find((part) => part.type === "currency")?.value ?? currency;
  const value = hidden ? "••••••" : formatMoney(Math.abs(amountMinor), currency).replace(currencyLabel, "");
  const sign = !hidden && amountMinor < 0 ? "−" : !hidden && showSign && amountMinor > 0 ? "+" : "";
  return <span aria-label={hidden ? "Saldo disembunyikan" : `${sign}${formatMoney(Math.abs(amountMinor), currency)}`} className={`inline-flex min-w-0 items-baseline gap-0 font-body tabular-nums ${scale[size]} ${color} ${className}`}>
    {sign && <span aria-hidden="true">{sign}</span>}
    <span className="shrink-0 text-body-sm font-body-sm">{currencyLabel}</span>
    <span className="min-w-0 truncate">{value}</span>
  </span>;
}
