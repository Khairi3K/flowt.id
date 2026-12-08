import type { Category } from "@/domain/types";
export const categories: Category[] = [
  { id: "salary", name: "Gaji", kind: "income", icon: "briefcase" },
  { id: "other-income", name: "Pemasukan lain", kind: "income", icon: "plus" },
  { id: "food", name: "Makanan", kind: "expense", icon: "utensils" },
  { id: "transport", name: "Transportasi", kind: "expense", icon: "car" },
  { id: "shopping", name: "Belanja", kind: "expense", icon: "shopping-bag" },
  { id: "bills", name: "Tagihan", kind: "expense", icon: "receipt" },
  { id: "home", name: "Rumah", kind: "expense", icon: "house" },
  { id: "health", name: "Kesehatan", kind: "expense", icon: "heart" },
  { id: "entertainment", name: "Hiburan", kind: "expense", icon: "ticket" },
  { id: "other-expense", name: "Lainnya", kind: "expense", icon: "ellipsis" },
];
