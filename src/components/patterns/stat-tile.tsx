import type { ReactNode } from "react";
import type { Currency } from "@/domain/types";
import { Money } from "./money";
interface StatTileProps {
  label: string;
  amountMinor: number;
  currency?: Currency;
  direction: "income" | "expense";
  icon: ReactNode;
}
export function StatTile({
  label,
  amountMinor,
  currency = "IDR",
  direction,
  icon,
}: StatTileProps) {
  const tone = direction;
  const color = direction === "income" ? "text-success" : "text-danger";
  return (
    <div className="rounded-control bg-surface flex min-h-20 items-center gap-3 p-3">
      <span
        className={`size-control-lg bg-surface-muted grid shrink-0 place-items-center rounded-full ${color}`}
        aria-hidden="true"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-body-sm text-muted">{label}</p>
        <Money
          amountMinor={amountMinor}
          currency={currency}
          tone={tone}
          size="title"
        />
      </div>
    </div>
  );
}
