import { currencyExponent, type Currency } from "@/domain/types";

const formatters = new Map<Currency, Intl.NumberFormat>();
export function formatMoney(
  amountMinor: number,
  currency: Currency = "IDR",
): string {
  let formatter = formatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency,
      maximumFractionDigits: currencyExponent[currency],
      minimumFractionDigits: 0,
    });
    formatters.set(currency, formatter);
  }
  return formatter
    .format(amountMinor / 10 ** currencyExponent[currency])
    .replace(/\s/g, "");
}

export function parseMoneyInput(
  input: string,
  currency: Currency = "IDR",
): number | null {
  const cleaned = input.trim().replace(/[^\d,.-]/g, "");
  if (!cleaned || cleaned === "-" || cleaned === "," || cleaned === ".")
    return null;
  const dots = (cleaned.match(/\./g) ?? []).length;
  const commas = (cleaned.match(/,/g) ?? []).length;
  const normalized =
    cleaned.includes(",") && cleaned.includes(".")
      ? cleaned.replace(/\./g, "").replace(",", ".")
      : dots > 1
        ? cleaned.replace(/\./g, "")
        : commas > 1
          ? cleaned.replace(/,/g, "")
          : cleaned.replace(",", ".");
  const amount = Number(normalized);
  return Number.isFinite(amount)
    ? Math.round(amount * 10 ** currencyExponent[currency])
    : null;
}

export function convertToIdr(
  amountMinor: number,
  currency: Currency,
  idrPerUnit: number,
): number {
  if (!Number.isFinite(amountMinor) || !Number.isFinite(idrPerUnit))
    throw new RangeError("Nilai konversi harus berupa angka terbatas.");
  return Math.round(
    (amountMinor / 10 ** currencyExponent[currency]) * idrPerUnit,
  );
}
