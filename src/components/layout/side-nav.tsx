"use client";
import { localizedText } from "@/i18n/inline";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bot,
  Plus,
  ReceiptText,
  Settings,
  Target,
  Wallet,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { mainNavItems, isMainNavActive } from "./main-nav-items";
import { translate } from "@/i18n/use-t";
import { useLocale } from "@/i18n/use-locale";
const secondaryLinks = [
  ["/accounts", "accounts", Wallet],
  ["/reports", "reports", BarChart3],
  ["/bills", "bills", ReceiptText],
  ["/targets", "targets", Target],
  ["/assistant", "assistant", Bot],
  ["/settings", "settings", Settings],
] as const;
export function SideNav() {
  const pathname = usePathname();
  const locale = useLocale();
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
          {translate(locale, "transactionAddTitle")}
        </Link>
      </Button>
      <nav aria-label={translate(locale, "navMain")} className="flex flex-1 flex-col gap-1">
        {mainNavItems.filter((item) => !item.add).map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isMainNavActive(pathname, href) ? "page" : undefined}
            className={`rounded-control hover:bg-canvas hover:text-ink text-body-sm flex min-h-control-md items-center gap-3 px-3 transition-[color,background-color] duration-fast ${isMainNavActive(pathname, href) ? "bg-surface-tint text-primary" : "text-muted"}`}
          >
            <Icon size={19} aria-hidden="true" />
            {translate(locale, label)}
          </Link>
        ))}
      </nav>
      <nav aria-label={translate(locale, "navMore")} className="mb-3 flex flex-col gap-1">{secondaryLinks.map(([href, key, Icon]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-control px-3 text-body-sm ${pathname === href ? "bg-surface-tint text-primary" : "text-muted hover:bg-canvas"}`}><Icon size={19} aria-hidden="true"/>{translate(locale, key)}</Link>)}</nav>
      <Link
        href="/premium"
        className="rounded-control bg-canvas text-body-sm flex min-h-11 items-center gap-2 px-3"
      >
        <Zap size={18} aria-hidden="true" />
        {localizedText("Flowt Plus\n      " )}</Link>
    </aside>
  );
}
