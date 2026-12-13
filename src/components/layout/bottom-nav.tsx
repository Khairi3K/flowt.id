"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNavItems, isMainNavActive } from "./main-nav-items";
import { translate } from "@/i18n/use-t";
import { useLocale } from "@/i18n/use-locale";

export function BottomNav() {
  const pathname = usePathname();
  const locale = useLocale();
  return (
    <nav aria-label={translate(locale, "navMain")} className="bottom-nav">
      <ul className="bottom-nav__list">
        {mainNavItems.map(({ href, label: labelKey, Icon, add }) => {
          const label = translate(locale, labelKey);
          const shortLabel = href === "/expenses" ? translate(locale, "navExpensesShort") : href === "/transactions" ? translate(locale, "navTransactionsShort") : undefined;
          const active = isMainNavActive(pathname, href);
          return (
            <li key={href} className="bottom-nav__item">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={add ? translate(locale, "transactionAddTitle") : shortLabel ? `${label} ${shortLabel}` : undefined}
                className={`bottom-nav__link ${add ? "bottom-nav__add" : ""} ${active ? "bottom-nav__active" : ""}`}
              >
                {add ? <span className="bottom-nav__add-glyph" aria-hidden="true">+</span> : <Icon size={20} aria-hidden="true" />}
                <span>{shortLabel ? <><span className={href === "/transactions" ? "bottom-nav__transactions-long" : "bottom-nav__expense-long"}>{label}</span><span className={href === "/transactions" ? "bottom-nav__transactions-short" : "bottom-nav__expense-short"}>{shortLabel}</span></> : label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
