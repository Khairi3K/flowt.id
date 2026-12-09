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
}
const scale = {
  display: "text-display font-display",
  h1: "text-h1 font-h1",
  h2: "text-h2 font-h2",
  title: "text-title font-title",
  body: "text-body font-body",
  "body-sm": "text-body-sm font-body-sm",
};
export function Money({
  amountMinor,
  currency = "IDR",
  size = "body",
  tone = "normal",
  className = "",
}: MoneyProps) {
  const hidden = useUiStore((state) => state.balancesHidden);
  const color =
    tone === "inverse"
      ? "text-on-primary"
      : tone === "income"
      ? "text-success"
      : tone === "expense"
        ? "text-danger"
        : "text-ink";
  return (
    <span
      aria-label={hidden ? "Saldo disembunyikan" : undefined}
      className={`font-money tabular-nums ${scale[size]} ${color} ${className}`}
    >
      {hidden
        ? `${currency === "IDR" ? "Rp" : currency} ••••••`
        : formatMoney(amountMinor, currency)}
    </span>
  );
}
