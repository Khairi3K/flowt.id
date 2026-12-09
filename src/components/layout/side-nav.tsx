"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bot,
  House,
  Plus,
  ReceiptText,
  Settings,
  Target,
  Wallet,
  WalletCards,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
const links = [
  ["/home", "Home", House],
  ["/expenses", "Pengeluaran", BarChart3],
  ["/budget", "Budget", WalletCards],
  ["/transactions", "Transaksi", ReceiptText],
  ["/accounts", "Akun", Wallet],
  ["/reports", "Laporan", BarChart3],
  ["/bills", "Tagihan", ReceiptText],
  ["/targets", "Target", Target],
  ["/assistant", "Flowt AI", Bot],
  ["/settings", "Pengaturan", Settings],
] as const;
export function SideNav() {
  const pathname = usePathname();
  return (
    <aside className="border-line bg-surface fixed inset-y-0 left-0 hidden w-64 flex-col border-r p-5 lg:flex">
      <Link
        href="/home"
        translate="no"
        className="text-primary text-title font-title mb-8 min-h-control-md inline-flex items-center"
      >
        flowt<span className="text-ink">.id</span>
      </Link>
      <Button asChild className="mb-4">
        <Link href="/add">
          <Plus className="size-icon-md" aria-hidden="true" />
          Tambah transaksi
        </Link>
      </Button>
      <nav aria-label="Navigasi utama" className="flex flex-1 flex-col gap-1">
        {links.map(([href, label, Icon]) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href || (href === "/transactions" && pathname.startsWith("/transactions/")) ? "page" : undefined}
            className={`rounded-control hover:bg-canvas hover:text-ink text-body-sm flex min-h-control-md items-center gap-3 px-3 transition-[color,background-color] duration-fast ${pathname === href || (href === "/transactions" && pathname.startsWith("/transactions/")) ? "bg-surface-tint text-primary" : "text-muted"}`}
          >
            <Icon size={19} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
      <Link
        href="/premium"
        className="rounded-control bg-canvas text-body-sm flex min-h-11 items-center gap-2 px-3"
      >
        <Zap size={18} aria-hidden="true" />
        Flowt Plus
      </Link>
    </aside>
  );
}
