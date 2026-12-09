"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, House, Plus, ReceiptText, WalletCards } from "lucide-react";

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
    <nav aria-label="Navigasi utama" className="bottom-nav">
      <ul className="bottom-nav__list">
        {links.map(({ href, label, Icon }) => {
          const active = pathname === href || (href === "/transactions" && pathname.startsWith("/transactions/"));
          const add = href === "/add";
          return (
            <li key={href} className="bottom-nav__item">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={add ? "Tambah transaksi" : href === "/expenses" ? "Pengeluaran" : label}
                className={`bottom-nav__link ${add ? "bottom-nav__add" : ""} ${active ? "bottom-nav__active" : ""}`}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{href === "/expenses" ? <><span className="bottom-nav__expense-long">Pengeluaran</span><span className="bottom-nav__expense-short">Biaya</span></> : label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
