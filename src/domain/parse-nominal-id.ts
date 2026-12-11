export function parseNominalId(text: string): number | null {
  const normalized = text.toLowerCase().replace(/\brp\.?\s*/g, " ").trim();
  const compound = normalized.match(/(?:^|\s)(\d+(?:[.,]\d+)?)\s*(?:juta|jt)\s+(\d+(?:[.,]\d+)?)\s*(?:ribu|rb|k)\b/i);
  if (compound) {
    const value = Number(compound[1]!.replace(",", ".")) * 1_000_000 + Number(compound[2]!.replace(",", ".")) * 1_000;
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  }
  const match = normalized.match(/(?:^|\s)(setengah\s+juta|\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)(?:\s*)(juta|jt|ribu|rb|k)?\b/i);
  if (!match) return null;
  const raw = match[1]!.replace(/\s+/g, " ");
  if (raw === "setengah juta") return 500_000;
  const grouped = /^\d{1,3}(?:[.,]\d{3})+$/.test(raw);
  const number = grouped
    ? Number(raw.replace(/[.,]/g, ""))
    : Number(raw.replace(",", "."));
  const multiplier = /^(juta|jt)$/i.test(match[2] ?? "") ? 1_000_000 : /^(ribu|rb|k)$/i.test(match[2] ?? "") ? 1_000 : 1;
  const amount = number * multiplier;
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}
