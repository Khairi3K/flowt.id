import type { Account, Category } from "./types";

export function parseAmountPhrase(text: string): number | null {
  const value = text.toLowerCase().replace(/rp\.?\s*/g, "").trim();
  if (/\bsetengah\s+juta\b/i.test(value)) return 500_000;
  const compound = value.match(/(\d+(?:[.,]\d+)?)\s*jt\s*(\d+(?:[.,]\d+)?)?\s*(?:rb)?/i);
  if (compound) return safeAmount(Number(compound[1]!.replace(",", ".")) * 1_000_000 + Number(compound[2]?.replace(",", ".") ?? 0) * (compound[2] ? 1_000 : 1));
  const match = value.match(/(?:^|\s)(\d[\d.,]*)(?:\s*)(rb|ribu|k|jt|juta)?\b/i);
  if (!match) return null;
  const number = match[1]!;
  const multiplier = /^(rb|ribu|k)$/i.test(match[2] ?? "") ? 1_000 : /^(jt|juta)$/i.test(match[2] ?? "") ? 1_000_000 : 1;
  const digitsAfter = number.split(/[.,]/).at(-1)?.length ?? 0;
  const parsed = /[.,]/.test(number) ? digitsAfter === 3 ? Number(number.replace(/[.,]/g, "")) : Number(number.replace(",", ".")) : Number(number);
  return safeAmount(parsed * multiplier);
}
function safeAmount(value: number): number | null { return Number.isSafeInteger(value) && value > 0 ? value : null; }
const months: Record<string, number> = { jan: 1, january: 1, januari: 1, feb: 2, february: 2, februari: 2, mar: 3, march: 3, maret: 3, apr: 4, april: 4, mei: 5, may: 5, jun: 6, june: 6, juni: 6, jul: 7, july: 7, juli: 7, agu: 8, agustus: 8, aug: 8, august: 8, sep: 9, september: 9, okt: 10, october: 10, oktober: 10, oct: 10, nov: 11, november: 11, des: 12, december: 12, desember: 12, dec: 12 };
const pad = (v: number) => String(v).padStart(2, "0");
function isoDate(date: Date) { return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()); }
export function parseDatePhrase(text: string, today: string): string | null {
  const base = new Date(today + "T12:00:00"); if (Number.isNaN(base.getTime())) return null;
  const s = text.toLowerCase(); let result: Date | null = null;
  if (/\b(hari ini|today|tadi(?: pagi| siang| sore| malam)?|just now|\d+ menit lalu|setengah jam lalu)\b/.test(s)) result = base;
  else if (/\b(kemarin|yesterday)\b/.test(s)) { result = new Date(base); result.setDate(result.getDate() - 1); }
  else if (/\b(lusa|day after tomorrow)\b/.test(s)) { result = new Date(base); result.setDate(result.getDate() + 2); }
  else { const ago = s.match(/(\d+)\s*(?:hari lalu|days ago)/); if (ago) { result = new Date(base); result.setDate(result.getDate() - Number(ago[1])); } }
  if (result) return isoDate(result) <= today ? isoDate(result) : null;
  const weekdays: Record<string, number> = { minggu: 0, sunday: 0, senin: 1, monday: 1, selasa: 2, tuesday: 2, rabu: 3, wednesday: 3, kamis: 4, thursday: 4, jumat: 5, friday: 5, sabtu: 6, saturday: 6 };
  const weekday = Object.entries(weekdays).find(([name]) => new RegExp("\\b" + name + "\\b").test(s));
  if (weekday) { result = new Date(base); const back = (base.getDay() - weekday[1] + 7) % 7 || 7; result.setDate(result.getDate() - back); return isoDate(result); }
  const numeric = s.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/);
  const named = s.match(/\b(\d{1,2})\s+(jan(?:uary|uari)?|feb(?:ruary|ruari)?|mar(?:ch|et)?|apr(?:il)?|mei|may|jun(?:e|i)?|jul(?:y|i)?|agu(?:stus)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|okt(?:ober)?|nov(?:ember)?|dec(?:ember)?|des(?:ember)?)(?:\s+(\d{4}))?\b/);
  const dayOnly = s.match(/\btanggal\s+(\d{1,2})\b/);
  let day: number, month: number, year: number;
  if (numeric) { day = Number(numeric[1]); month = Number(numeric[2]); year = Number(numeric[3] ?? today.slice(0, 4)); }
  else if (named) { day = Number(named[1]); month = months[named[2]!]!; year = Number(named[3] ?? today.slice(0, 4)); }
  else if (dayOnly) { day = Number(dayOnly[1]); month = base.getMonth() + 1; year = base.getFullYear(); if (day < base.getDate()) month--; if (month < 1) { month = 12; year--; } }
  else return null;
  result = new Date(year, month - 1, day, 12); const date = isoDate(result);
  return result.getFullYear() === year && result.getMonth() === month - 1 && result.getDate() === day && date <= today ? date : null;
}
export function matchAccount(text: string, accounts: readonly Account[]): Account | null {
  const normalized = text.toLowerCase();
  const aliases: Record<string, string[]> = { gopay: ["go pay"], bca: ["bank central asia"], cash: ["tunai"], tunai: ["cash"] };
  return accounts.find((account) => [account.name, account.institutionId, ...(aliases[account.name.toLowerCase()] ?? []), ...(aliases[account.institutionId.toLowerCase()] ?? [])].some((name) => name && new RegExp("(^|[^\\p{L}])" + name.replace(/[.*+?^|[\]\\]/g, "\\$&") + "([^\\p{L}]|$)", "iu").test(normalized))) ?? null;
}
export function guessCategory(text: string, categories: readonly Category[], kind: "expense" | "income" = "expense"): Category | null {
  const s = text.toLowerCase();
  const keywords: Record<string, string[]> = {
    "exp-coffee": ["kopi", "coffee", "snack", "jajan"], "exp-dining": ["makan", "gofood", "grabfood", "resto", "restoran", "warung", "nasi", "dining"],
    "exp-fuel": ["bensin", "pertamina", "fuel"], "exp-ride": ["grab", "gojek", "ojek", "taksi", "ride"], "exp-transit": ["bus", "kereta", "transit", "transport"], "exp-toll-parking": ["parkir", "tol", "parking"],
    "exp-utilities": ["listrik", "pln", "air", "tagihan"], "exp-internet": ["indihome", "internet", "wifi"], "exp-phone": ["pulsa", "data seluler", "phone"], "exp-subscriptions": ["netflix", "spotify", "subscription"],
    "exp-online": ["shopee", "tokopedia", "belanja", "marketplace", "online shopping"], "exp-groceries": ["groceries", "supermarket", "sayur", "sembako"],
    "inc-salary": ["gaji", "gajian", "salary", "paycheck"], "inc-freelance": ["freelance", "proyek", "project"], "inc-bonus": ["bonus", "thr"], "inc-other": ["pemasukan", "income"],
  };
  const hit = Object.entries(keywords).find(([, words]) => words.some((word) => new RegExp("\\b" + word + "\\b", "i").test(s)));
  return hit ? categories.find((category) => (category.id === hit[0] || category.id.endsWith(`_${hit[0]}`)) && category.kind === kind) ?? null : null;
}
export function parseQuickEntry(text: string, context: { accounts: readonly Account[]; categories: readonly Category[]; today: string }) {
  const amountMinor = parseAmountPhrase(text); const account = matchAccount(text, context.accounts);
  const isIncome = /\b(gaji|gajian|terima|pemasukan|dapat|salary|paycheck|income|received)\b/i.test(text); const isTransfer = /\b(transfer|ke akun|pindah|move to account)\b/i.test(text);
  const type = isTransfer ? "transfer" : isIncome ? "income" : "expense";
  const category = type === "transfer" ? null : guessCategory(text, context.categories, type);
  const date = parseDatePhrase(text, context.today) ?? context.today;
  const remove = text.replace(/\b(?:beli|bayar|catat|pengeluaran|pemasukan|gajian|gaji|terima|pakai|dari|di|ke|akun|transfer|tunai|hari ini|kemarin|lusa|\d+ hari lalu|tanggal \d+|senin|selasa|rabu|kamis|jumat|sabtu|minggu|spent|paid|record|expense|income|salary|paycheck|received|using|from|today|yesterday|\d+ days ago|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, " ").replace(/\b\d[\d.,]*\s*(?:rb|ribu|k|jt|juta)?\b/gi, " ").replace(/\s+/g, " ").trim();
  const merchant = account ? remove.replace(new RegExp(account.name.replace(/[.*+?^|[\]\\]/g, "\\$&"), "ig"), "").trim() : remove;
  return { type, amountMinor, account, category, merchant, note: "", date, missing: [!amountMinor && "amount", type === "transfer" ? context.accounts.length < 2 && "account" : !account && "account", type !== "transfer" && !category && "category"].filter(Boolean) as string[] };
}
