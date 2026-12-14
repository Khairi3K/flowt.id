"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNavItems, isMainNavActive } from "./main-nav-items";
import { translate } from "@/i18n/use-t";
import { useLocale } from "@/i18n/use-locale";
import type { LucideIcon } from "lucide-react";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { useState } from "react";

type NavItem = { href: string; label: string; Icon: LucideIcon; add?: boolean; ariaLabel?: string };
type AddAction = { href: string; label: string; Icon: LucideIcon };

export function BottomNav({ items, label, addActions }: { items?: readonly NavItem[]; label?: string; addActions?: readonly AddAction[] } = {}) {
  const pathname = usePathname();
  const locale = useLocale();
  const [addOpen, setAddOpen] = useState(false);
  const entries: readonly NavItem[] = items ?? mainNavItems.map(({ href, label: key, Icon, add }) => ({ href, label: translate(locale, key), Icon, add }));
  return (
    <>
      <nav aria-label={label ?? translate(locale, "navMain")} className="bottom-nav">
        <ul className="bottom-nav__list">
          {entries.map(({ href, label: itemLabel, Icon, add, ariaLabel }) => {
          const shortLabel = href === "/expenses" ? translate(locale, "navExpensesShort") : href === "/transactions" ? translate(locale, "navTransactionsShort") : undefined;
          const active = items ? pathname === href || (href !== "/home" && href !== "/biz/new" && pathname.startsWith(`${href}/`)) : isMainNavActive(pathname, href);
          return (
            <li key={href} className="bottom-nav__item">
              {add && addActions ? <button type="button" aria-label={ariaLabel ?? itemLabel} aria-haspopup="dialog" aria-expanded={addOpen} onClick={() => setAddOpen(true)} className={`bottom-nav__link bottom-nav__add ${active ? "bottom-nav__active" : ""}`}>
                <span className="bottom-nav__add-glyph" aria-hidden="true">+</span><span>{itemLabel}</span>
              </button> : <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={add ? ariaLabel ?? (items ? itemLabel : translate(locale, "transactionAddTitle")) : shortLabel ? `${itemLabel} ${shortLabel}` : undefined}
                className={`bottom-nav__link ${add ? "bottom-nav__add" : ""} ${active ? "bottom-nav__active" : ""}`}
              >
                {add ? <span className="bottom-nav__add-glyph" aria-hidden="true">+</span> : <Icon size={24} aria-hidden="true" />}
                <span>{shortLabel ? <><span className={href === "/transactions" ? "bottom-nav__transactions-long" : "bottom-nav__expense-long"}>{itemLabel}</span><span className={href === "/transactions" ? "bottom-nav__transactions-short" : "bottom-nav__expense-short"}>{shortLabel}</span></> : itemLabel}</span>
              </Link>}
            </li>
          );
          })}
        </ul>
      </nav>
      {addActions && <ResponsiveDialog open={addOpen} onOpenChange={setAddOpen} title={locale === "id" ? "Tambah" : "Add"}>
        <div className="grid grid-cols-2 gap-3">
          {addActions.map(({ href, label: actionLabel, Icon }) => <Link key={href} href={href} onClick={() => setAddOpen(false)} className="flex min-h-control-lg items-center gap-3 rounded-card border border-line bg-surface px-3 py-3 text-body-sm font-title text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus">
            <span className="grid size-10 shrink-0 place-items-center rounded-control bg-surface-tint text-primary"><Icon size={20} aria-hidden="true" /></span><span>{actionLabel}</span>
          </Link>)}
        </div>
      </ResponsiveDialog>}
    </>
  );
}
