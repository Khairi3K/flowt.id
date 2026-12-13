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
      minimumFractionDigits: currency === "IDR" ? 0 : currencyExponent[currency],
    });
    formatters.set(currency, formatter);
  }
  return formatter
    .format(amountMinor / 10 ** currencyExponent[currency])
    .replace(/\s/g, "");
}

export function formatMoneyAccounting(amountMinor: number): string {
  if (!Number.isSafeInteger(amountMinor)) {
    throw new RangeError("Nominal laporan harus berupa integer rupiah aman.");
  }
  if (amountMinor >= 0) return formatMoney(amountMinor, "IDR");
  const formatted = formatMoney(-amountMinor, "IDR");
  return formatted.startsWith("Rp")
    ? `Rp(${formatted.slice(2)})`
    : `(${formatted})`;
}

export function parseMoneyInput(
  input: string,
  currency: Currency = "IDR",
): number | null {
  const cleaned = input.trim().replace(/[^\d,.-]/g, "");
  if (!cleaned || cleaned === "-" || cleaned === "," || cleaned === ".")
    return null;
  const negative = cleaned.startsWith("-");
  const unsigned = negative ? cleaned.slice(1) : cleaned;
  if (unsigned.includes("-") || (unsigned.match(/,/g) ?? []).length > 1)
    return null;
  const parts = unsigned.split(",");
  const integerInput = parts[0] ?? "";
  const fractionInput = parts[1] ?? "";
  if ((integerInput === "" && !unsigned.startsWith(",")) ||
      (integerInput !== "" && !/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(integerInput)))
    return null;
  const integerDigits = integerInput ? integerInput.replace(/\./g, "") : "0";
  const exponent = currencyExponent[currency];
  if (!/^\d*$/.test(fractionInput) || fractionInput.length > exponent)
    return null;
  const scale = BigInt(10) ** BigInt(exponent);
  const fraction = BigInt(fractionInput.padEnd(exponent, "0") || "0");
  const amount = BigInt(integerDigits) * scale + fraction;
  const result = Number(negative ? -amount : amount);
  return Number.isSafeInteger(result) ? result : null;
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
