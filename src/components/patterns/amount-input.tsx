"use client";
import { Delete } from "lucide-react";
import { useId, useState, type ChangeEvent } from "react";
import { currencyExponent, type Currency } from "@/domain/types";
import { formatMoney, parseMoneyInput } from "@/lib/money";

interface AmountInputProps {
  valueMinor: number;
  onValueChange: (valueMinor: number) => void;
  currency?: Currency;
  maxDigits?: number;
  label?: string;
  showKeypad?: boolean;
  allowNegative?: boolean;
  disabled?: boolean;
  error?: string;
}
const keys = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  ",",
  "0",
  "backspace",
] as const;
export function AmountInput({
  valueMinor,
  onValueChange,
  currency = "IDR",
  maxDigits = 12,
  label = "Nominal transaksi",
  showKeypad = false,
  allowNegative = false,
  disabled = false,
  error,
}: AmountInputProps) {
  const [raw, setRaw] = useState<string | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const id = useId();
  const visibleValue = raw === null ? formatMoney(valueMinor, currency) : raw;
  function toInputValue(minor: number) {
    const exponent = currencyExponent[currency];
    const value = BigInt(minor);
    const negative = value < BigInt(0);
    const absolute = negative ? -value : value;
    const scale = BigInt(10) ** BigInt(exponent);
    const whole = absolute / scale;
    const fraction = exponent === 0 ? "" : `,${String(absolute % scale).padStart(exponent, "0")}`;
    return `${negative ? "-" : ""}${whole}${fraction}`;
  }
  function apply(next: string) {
    if (next.replace(/\D/g, "").length > maxDigits) {
      setLimitReached(true);
      return;
    }
    setLimitReached(false);
    setRaw(next);
    const parsed = parseMoneyInput(next, currency);
    onValueChange(parsed !== null && (allowNegative || parsed >= 0) ? parsed : 0);
  }
  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    apply(event.currentTarget.value);
  }
  function pressKey(key: (typeof keys)[number]) {
    const starting =
      raw ??
      (valueMinor === 0
        ? ""
        : toInputValue(valueMinor));
    if (key === "backspace") apply(starting.slice(0, -1));
    else if (key === ",") {
      if (!starting.includes(",")) apply(`${starting},`);
    } else apply(`${starting}${key}`);
  }
  return (
    <section className="grid gap-4" aria-label="Masukkan nominal">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="grid justify-items-center gap-2 py-4">
        <p className="text-caption font-caption text-muted">{currency}</p>
        <input
          id={id}
          name="amount"
          autoComplete="off"
        inputMode="decimal"
          value={visibleValue}
          onChange={onInputChange}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error || limitReached ? `${id}-message` : undefined}
          onFocus={() => {
            if (valueMinor === 0 && raw === null) setRaw("");
          }}
          onBlur={() => setRaw(null)}
          className="min-h-control-lg text-display font-display text-ink focus-visible:ring-focus w-full bg-transparent text-center tabular-nums outline-none focus-visible:ring-2"
        />
        {(error || limitReached) && (
          <p
            id={`${id}-message`}
            role="alert"
            className="text-body-sm text-danger"
          >
            {error ?? `Maksimum ${maxDigits} digit.`}
          </p>
        )}
      </div>
      {showKeypad && <div
        className="mx-auto grid w-full max-w-xs grid-cols-3 gap-2 sm:hidden"
        aria-label="Papan angka"
      >
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            aria-label={
              key === "backspace"
                ? "Hapus satu digit"
                : key === ","
                  ? "Koma"
                  : key
            }
            onClick={() => pressKey(key)}
            className="min-h-control-md rounded-control bg-surface text-title font-title text-ink active:bg-surface-tint focus-visible:outline-focus focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {key === "backspace" ? (
              <Delete className="size-icon-md mx-auto" aria-hidden="true" />
            ) : (
              key
            )}
          </button>
        ))}
      </div>}
      <span className="sr-only" aria-live="polite">
        {formatMoney(valueMinor, currency)}
      </span>
    </section>
  );
}
