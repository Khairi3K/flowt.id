"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNavItems, isMainNavActive } from "./main-nav-items";

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="bottom-nav">
      <ul className="bottom-nav__list">
        {mainNavItems.map(({ href, label, shortLabel, Icon, add }) => {
          const active = isMainNavActive(pathname, href);
          return (
            <li key={href} className="bottom-nav__item">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={add ? "Tambah transaksi" : href === "/expenses" && shortLabel ? `${shortLabel}, ${label}` : label}
                className={`bottom-nav__link ${add ? "bottom-nav__add" : ""} ${active ? "bottom-nav__active" : ""}`}
              >
                {add ? <span className="bottom-nav__add-glyph" aria-hidden="true">+</span> : <Icon size={20} aria-hidden="true" />}
                <span>{shortLabel ? <><span className="bottom-nav__expense-long">{label}</span><span className="bottom-nav__expense-short">{shortLabel}</span></> : label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
