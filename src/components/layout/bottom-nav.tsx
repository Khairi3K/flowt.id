"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNavItems, isMainNavActive } from "./main-nav-items";
import { translate } from "@/i18n/use-t";
import { useLocale } from "@/i18n/use-locale";
import type { LucideIcon } from "lucide-react";

type NavItem = { href: string; label: string; Icon: LucideIcon; add?: boolean; ariaLabel?: string };

export function BottomNav({ items, label }: { items?: readonly NavItem[]; label?: string } = {}) {
  const pathname = usePathname();
  const locale = useLocale();
  const entries: readonly NavItem[] = items ?? mainNavItems.map(({ href, label: key, Icon, add }) => ({ href, label: translate(locale, key), Icon, add }));
  return (
    <nav aria-label={label ?? translate(locale, "navMain")} className="bottom-nav">
      <ul className="bottom-nav__list">
        {entries.map(({ href, label: itemLabel, Icon, add, ariaLabel }) => {
          const shortLabel = href === "/expenses" ? translate(locale, "navExpensesShort") : href === "/transactions" ? translate(locale, "navTransactionsShort") : undefined;
          const active = items ? pathname === href || (href !== "/home" && href !== "/biz/new" && pathname.startsWith(`${href}/`)) : isMainNavActive(pathname, href);
          return (
            <li key={href} className="bottom-nav__item">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={add ? ariaLabel ?? (items ? itemLabel : translate(locale, "transactionAddTitle")) : shortLabel ? `${itemLabel} ${shortLabel}` : undefined}
                className={`bottom-nav__link ${add ? "bottom-nav__add" : ""} ${active ? "bottom-nav__active" : ""}`}
              >
                {add ? <span className="bottom-nav__add-glyph" aria-hidden="true">+</span> : <Icon size={20} aria-hidden="true" />}
                <span>{shortLabel ? <><span className={href === "/transactions" ? "bottom-nav__transactions-long" : "bottom-nav__expense-long"}>{itemLabel}</span><span className={href === "/transactions" ? "bottom-nav__transactions-short" : "bottom-nav__expense-short"}>{shortLabel}</span></> : itemLabel}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
