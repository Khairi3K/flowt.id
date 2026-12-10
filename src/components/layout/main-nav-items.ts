import { BarChart3, House, Plus, ReceiptText, WalletCards, type LucideIcon } from "lucide-react";

export const mainNavItems: readonly { href: string; label: string; shortLabel?: string; Icon: LucideIcon; add?: boolean }[] = [
  { href: "/home", label: "Home", Icon: House },
  { href: "/expenses", label: "Pengeluaran", shortLabel: "Biaya", Icon: BarChart3 },
  { href: "/add", label: "Tambah", Icon: Plus, add: true },
  { href: "/budget", label: "Budget", Icon: WalletCards },
  { href: "/transactions", label: "Transaksi", Icon: ReceiptText },
];

export function isMainNavActive(pathname: string, href: string) {
  return pathname === href || (href === "/transactions" && pathname.startsWith("/transactions/"));
}
