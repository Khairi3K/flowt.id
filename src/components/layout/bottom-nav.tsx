"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, House, Plus, ReceiptText, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
const links = [
  { href: "/home", label: "Home", Icon: House },
  { href: "/expenses", label: "Pengeluaran", Icon: BarChart3 },
  { href: "/add", label: "Tambah", Icon: Plus },
  { href: "/budget", label: "Budget", Icon: WalletCards },
  { href: "/transactions", label: "Transaksi", Icon: ReceiptText },
];
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navigasi utama"
      className="border-line bg-surface fixed inset-x-0 bottom-0 z-20 border-t pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid h-[68px] max-w-[520px] grid-cols-5 items-center">
        {links.map(({ href, label, Icon }) => (
          <li key={href} className="flex justify-center">
            <Button
              asChild
              variant={href === "/add" ? "accent" : "ghost"}
              size="sm"
              aria-label={label}
              className={`text-caption font-caption flex min-h-11 min-w-11 flex-col gap-1 px-1 ${pathname === href || (href === "/transactions" && pathname.startsWith("/transactions/")) ? "text-primary" : "text-muted"} ${href === "/add" ? "shadow-card -translate-y-2 rounded-full" : "rounded-control"}`}
            >
              <Link
                aria-current={pathname === href || (href === "/transactions" && pathname.startsWith("/transactions/")) ? "page" : undefined}
                href={href}
              >
                <Icon size={href === "/add" ? 22 : 20} aria-hidden="true" />
                {href !== "/add" && <span>{label}</span>}
              </Link>
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
