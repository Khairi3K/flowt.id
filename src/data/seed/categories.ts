import type { Category } from "@/domain/types";

export const categoryGroups = {
  food: ["exp-dining", "exp-groceries", "exp-coffee"],
  transport: ["exp-transit", "exp-ride", "exp-fuel", "exp-toll-parking", "exp-vehicle"],
  homeBills: ["exp-utilities", "exp-internet", "exp-phone", "exp-rent", "exp-home"],
  shopping: ["exp-online", "exp-clothing", "exp-electronics", "exp-personal"],
  healthEducation: ["exp-health", "exp-fitness", "exp-education"],
  lifestyle: ["exp-subscriptions", "exp-entertainment", "exp-travel"],
  familySocial: ["exp-family", "exp-pets", "exp-gifts", "exp-giving"],
  finance: ["exp-loans", "exp-insurance", "exp-tax", "exp-fees"],
  other: ["exp-other"],
  income: ["inc-salary", "inc-bonus", "inc-freelance", "inc-business", "inc-investment", "inc-interest", "inc-gifts", "inc-sales", "inc-refund", "inc-other"],
} as const;

export const categoryDefinitions = [
  ["exp-dining", "Makan di luar", "expense", "utensils", "food"],
  ["exp-groceries", "Belanja makanan", "expense", "shopping-basket", "food"],
  ["exp-coffee", "Kopi & jajan", "expense", "coffee", "food"],
  ["exp-transit", "Transportasi umum", "expense", "bus", "transport"],
  ["exp-ride", "Ojek & taksi online", "expense", "car-taxi-front", "transport"],
  ["exp-fuel", "BBM", "expense", "fuel", "transport"],
  ["exp-toll-parking", "Tol & parkir", "expense", "circle-parking", "transport"],
  ["exp-vehicle", "Servis kendaraan", "expense", "wrench", "transport"],
  ["exp-utilities", "Listrik & air", "expense", "zap", "homeBills"],
  ["exp-internet", "Internet & TV", "expense", "wifi", "homeBills"],
  ["exp-phone", "Pulsa & paket data", "expense", "smartphone", "homeBills"],
  ["exp-rent", "Sewa & KPR", "expense", "house", "homeBills"],
  ["exp-home", "Perawatan rumah", "expense", "hammer", "homeBills"],
  ["exp-online", "Belanja online", "expense", "shopping-bag", "shopping"],
  ["exp-clothing", "Pakaian & aksesori", "expense", "shirt", "shopping"],
  ["exp-electronics", "Elektronik & gadget", "expense", "laptop", "shopping"],
  ["exp-personal", "Perawatan diri", "expense", "scissors", "shopping"],
  ["exp-health", "Kesehatan", "expense", "stethoscope", "healthEducation"],
  ["exp-fitness", "Olahraga", "expense", "dumbbell", "healthEducation"],
  ["exp-education", "Pendidikan", "expense", "graduation-cap", "healthEducation"],
  ["exp-subscriptions", "Langganan digital", "expense", "monitor-play", "lifestyle"],
  ["exp-entertainment", "Hiburan & hobi", "expense", "gamepad-2", "lifestyle"],
  ["exp-travel", "Liburan & perjalanan", "expense", "plane", "lifestyle"],
  ["exp-family", "Anak & keluarga", "expense", "baby", "familySocial"],
  ["exp-pets", "Hewan peliharaan", "expense", "paw-print", "familySocial"],
  ["exp-gifts", "Hadiah & traktiran", "expense", "gift", "familySocial"],
  ["exp-giving", "Donasi, zakat & persembahan", "expense", "hand-heart", "familySocial"],
  ["exp-loans", "Cicilan & utang", "expense", "credit-card", "finance"],
  ["exp-insurance", "Asuransi", "expense", "umbrella", "finance"],
  ["exp-tax", "Pajak", "expense", "landmark", "finance"],
  ["exp-fees", "Biaya admin & bank", "expense", "receipt", "finance"],
  ["exp-other", "Lainnya", "expense", "shapes", "other"],
  ["inc-salary", "Gaji", "income", "briefcase", "income"],
  ["inc-bonus", "Bonus & THR", "income", "award", "income"],
  ["inc-freelance", "Freelance & proyek", "income", "pen-tool", "income"],
  ["inc-business", "Usaha", "income", "store", "income"],
  ["inc-investment", "Hasil investasi", "income", "trending-up", "income"],
  ["inc-interest", "Bunga & dividen", "income", "percent", "income"],
  ["inc-gifts", "Hadiah & angpao", "income", "gift", "income"],
  ["inc-sales", "Penjualan barang", "income", "tag", "income"],
  ["inc-refund", "Pengembalian dana & cashback", "income", "undo-2", "income"],
  ["inc-other", "Lainnya", "income", "shapes", "income"],
] as const satisfies readonly (readonly [string, string, Category["kind"], string, string])[];

export const categories: Category[] = categoryDefinitions.map(([id, name, kind, icon]) => ({ id, name, kind, icon, colorGroup: categoryGroup(id) ?? "other" }));

export function ensureDefaultCategories(existing: readonly Category[]): Category[] {
  const ids = new Set(existing.map(({ id }) => id));
  return [...existing, ...categories.filter(({ id }) => !ids.has(id)).map((category) => ({ ...category }))];
}

export function defaultCategoryId(id: string): string | null {
  return categoryDefinitions.find(([key]) => id === key || id.endsWith(`_${key}`))?.[0] ?? null;
}

export function categoryGroup(id: string): keyof typeof categoryGroups | null {
  const key = defaultCategoryId(id);
  if (!key) return null;
  return (Object.entries(categoryGroups).find(([, ids]) => ids.includes(key as never))?.[0] as keyof typeof categoryGroups | undefined) ?? null;
}
