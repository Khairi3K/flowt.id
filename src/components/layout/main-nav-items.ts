import { BarChart3, House, Plus, ReceiptText, WalletCards, type LucideIcon } from "lucide-react";

export const mainNavItems: readonly { href: string; label: "home" | "expenses" | "add" | "budget" | "transactions"; Icon: LucideIcon; add?: boolean }[] = [
  { href: "/home", label: "home", Icon: House },
  { href: "/expenses", label: "expenses", Icon: BarChart3 },
  { href: "/add", label: "add", Icon: Plus, add: true },
  { href: "/budget", label: "budget", Icon: WalletCards },
  { href: "/transactions", label: "transactions", Icon: ReceiptText },
];

export function isMainNavActive(pathname: string, href: string) {
  return pathname === href || (href === "/transactions" && pathname.startsWith("/transactions/"));
}
