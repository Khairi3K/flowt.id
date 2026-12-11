import { isPseudoLocale, pseudoLocalize } from "./pseudo";

const idNames: Record<string, string> = {
  "exp-dining": "Makan di luar", "exp-groceries": "Belanja makanan", "exp-coffee": "Kopi & jajan", "exp-transit": "Transportasi umum", "exp-ride": "Ojek & taksi online", "exp-fuel": "BBM", "exp-toll-parking": "Tol & parkir", "exp-vehicle": "Servis kendaraan", "exp-utilities": "Listrik & air", "exp-internet": "Internet & TV", "exp-phone": "Pulsa & paket data", "exp-rent": "Sewa & KPR", "exp-home": "Perawatan rumah", "exp-online": "Belanja online", "exp-clothing": "Pakaian & aksesori", "exp-electronics": "Elektronik & gadget", "exp-personal": "Perawatan diri", "exp-health": "Kesehatan", "exp-fitness": "Olahraga", "exp-education": "Pendidikan", "exp-subscriptions": "Langganan digital", "exp-entertainment": "Hiburan & hobi", "exp-travel": "Liburan & perjalanan", "exp-family": "Anak & keluarga", "exp-pets": "Hewan peliharaan", "exp-gifts": "Hadiah & traktiran", "exp-giving": "Donasi, zakat & persembahan", "exp-loans": "Cicilan & utang", "exp-insurance": "Asuransi", "exp-tax": "Pajak", "exp-fees": "Biaya admin & bank", "exp-other": "Lainnya",
  "inc-salary": "Gaji", "inc-bonus": "Bonus & THR", "inc-freelance": "Freelance & proyek", "inc-business": "Usaha", "inc-investment": "Hasil investasi", "inc-interest": "Bunga & dividen", "inc-gifts": "Hadiah & angpao", "inc-sales": "Penjualan barang", "inc-refund": "Pengembalian dana & cashback", "inc-other": "Lainnya",
};
const enNames: Record<string, string> = {
  "exp-dining": "Dining out", "exp-groceries": "Groceries", "exp-coffee": "Coffee & snacks", "exp-transit": "Public transit", "exp-ride": "Ride-hailing", "exp-fuel": "Fuel", "exp-toll-parking": "Toll & parking", "exp-vehicle": "Vehicle service", "exp-utilities": "Electricity & water", "exp-internet": "Internet & TV", "exp-phone": "Phone & data", "exp-rent": "Rent & mortgage", "exp-home": "Home upkeep", "exp-online": "Online shopping", "exp-clothing": "Clothing & accessories", "exp-electronics": "Electronics & gadgets", "exp-personal": "Personal care", "exp-health": "Health", "exp-fitness": "Fitness", "exp-education": "Education", "exp-subscriptions": "Subscriptions", "exp-entertainment": "Entertainment & hobbies", "exp-travel": "Travel", "exp-family": "Kids & family", "exp-pets": "Pets", "exp-gifts": "Gifts & treats", "exp-giving": "Giving & donations", "exp-loans": "Loans & installments", "exp-insurance": "Insurance", "exp-tax": "Taxes", "exp-fees": "Bank & admin fees", "exp-other": "Other",
  "inc-salary": "Salary", "inc-bonus": "Bonus", "inc-freelance": "Freelance & projects", "inc-business": "Business", "inc-investment": "Investment returns", "inc-interest": "Interest & dividends", "inc-gifts": "Gifts received", "inc-sales": "Item sales", "inc-refund": "Refunds & cashback", "inc-other": "Other",
};

export function categoryName(id: string, fallback: string, locale: "id" | "en" = typeof document !== "undefined" && document.documentElement.lang === "en" ? "en" : "id"): string {
  const key = Object.keys(idNames).find((candidate) => id === candidate || id.endsWith(`_${candidate}`));
  if (isPseudoLocale()) {
    return pseudoLocalize(key ? enNames[key] ?? fallback : fallback);
  }
  return key ? (locale === "en" ? enNames[key] : idNames[key]) ?? fallback : fallback;
}

export const defaultCategoryNames = { id: idNames, en: enNames } as const;

\n