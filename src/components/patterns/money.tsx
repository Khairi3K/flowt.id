"use client";
import type { Currency } from "@/domain/types";
import { formatMoney } from "@/lib/money";
import { useUiStore } from "@/stores/ui-store";
interface MoneyProps {
  amountMinor: number;
  currency?: Currency;
  size?: "display" | "h1" | "h2" | "title" | "body";
  tone?: "normal" | "income" | "expense";
  className?: string;
}
const scale = {
  display: "text-display font-display",
  h1: "text-h1 font-h1",
  h2: "text-h2 font-h2",
  title: "text-title font-title",
  body: "text-body font-body",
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
    tone === "income"
      ? "text-success"
      : tone === "expense"
        ? "text-danger"
        : "text-ink";
  return (
    <span
      aria-label={hidden ? "Saldo disembunyikan" : undefined}
      className={`tabular-nums ${scale[size]} ${color} ${className}`}
    >
      {hidden
        ? `${currency === "IDR" ? "Rp" : currency} ••••••`
        : formatMoney(amountMinor, currency)}
    </span>
  );
}
