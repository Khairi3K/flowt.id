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
  if (!Number.isSafeInteger(amountMinor) || !Number.isSafeInteger(idrPerUnit))
    throw new RangeError("Nominal dan kurs harus berupa bilangan bulat aman.");
  const numerator = BigInt(amountMinor) * BigInt(idrPerUnit);
  const denominator = BigInt(10) ** BigInt(currencyExponent[currency]);
  const absolute = numerator < BigInt(0) ? -numerator : numerator;
  const rounded = (absolute + denominator / BigInt(2)) / denominator;
  const result = Number(numerator < BigInt(0) ? -rounded : rounded);
  if (!Number.isSafeInteger(result))
    throw new RangeError("Hasil konversi melebihi batas bilangan aman.");
  return result;
}
