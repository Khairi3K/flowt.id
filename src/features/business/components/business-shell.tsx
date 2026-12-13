"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { ChartNoAxesCombined, Headset, Home, LogOut, Plus, ReceiptText, Settings, ShoppingBag } from "lucide-react";
import { BottomNav } from "@/components/layout/bottom-nav";
import { BrandSwitch } from "@/components/layout/brand-switch";
import { Button } from "@/components/ui/button";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { useBusinessDataset, useSetActiveBusiness } from "@/data/repositories/business-hooks";
import { useBusinessWorkspaceStore } from "@/stores/business-workspace";
import { useLogout } from "@/features/auth/hooks";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t } from "@/i18n/business";

const mainLinks = [
  { key: "dashboard", path: "", Icon: Home },
  { key: "sales", path: "/sales", Icon: ReceiptText },
  { key: "add", path: "/sales/quick", Icon: Plus },
  { key: "purchases", path: "/purchases", Icon: ShoppingBag },
  { key: "reports", path: "/reports", Icon: ChartNoAxesCombined },
] as const;

const secondaryLinks = ["cashBank", "contacts", "items", "journal", "chartOfAccounts", "periods", "tax", "ownerFlow", "moveTransaction", "assistant", "team", "settings"] as const;
const paths: Record<(typeof secondaryLinks)[number], string> = {
  cashBank: "/cash", contacts: "/contacts", items: "/items", journal: "/accounting/journal", chartOfAccounts: "/accounting/coa",
  periods: "/accounting/periods", tax: "/tax", ownerFlow: "/owner-flow", moveTransaction: "/move", assistant: "/ai", team: "/team", settings: "/settings",
};

export function BusinessShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const datasetQuery = useBusinessDataset();
  const setActive = useSetActiveBusiness();
  const setActiveWorkspace = setActive.mutate;
  const setStoreId = useBusinessWorkspaceStore((state) => state.setActiveWorkspaceId);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const logout = useLogout();
  const dataset = datasetQuery.data;
  const routeWorkspaceId = pathname.split("/")[2] ?? null;
  const routeWorkspace = dataset?.workspaces.find((item) => item.id === routeWorkspaceId);
  const activeWorkspace = routeWorkspace ?? dataset?.workspaces.find((item) => item.id === (dataset.activeWorkspaceId ?? undefined));
  const base = activeWorkspace ? `/biz/${activeWorkspace.id}` : "/biz/new";
  const accountingVisible = activeWorkspace?.profile.mode === "accounting";

  useEffect(() => {
    if (routeWorkspace && dataset?.activeWorkspaceId !== routeWorkspace.id) {
      setStoreId(routeWorkspace.id);
      setActiveWorkspace(routeWorkspace.id);
    } else if (!routeWorkspace && dataset?.activeWorkspaceId) setStoreId(dataset.activeWorkspaceId);
  }, [dataset?.activeWorkspaceId, routeWorkspace, setActiveWorkspace, setStoreId]);

  if (pathname === "/biz/new" || pathname.startsWith("/biz/new/")) return <>{children}</>;

  const links = mainLinks.map(({ key, path, Icon }) => ({ key, href: path ? `${base}${path}` : base, Icon, label: t(locale, key), add: key === "add", ariaLabel: key === "add" ? `${t(locale, "add")}: ${t(locale, "quickSale")}` : undefined }));
  const visibleMore = secondaryLinks.filter((key) => accountingVisible || !["journal", "chartOfAccounts", "periods"].includes(key));
  const logoutNow = () => void logout.mutateAsync().then(() => router.replace("/masuk"));

  return <div className="business-shell-grid min-h-dvh bg-canvas">
    <a href="#biz-main" className="skip-link">{locale === "id" ? "Lewati ke isi utama" : "Skip to main content"}</a>
    <aside className="hidden border-r border-line bg-surface px-3 py-5 lg:block">
      <nav aria-label={locale === "id" ? "Navigasi bisnis" : "Business navigation"} className="grid gap-1">
        {links.filter(({ key }) => key !== "add").map(({ key, href, Icon, label }) => <Link key={key} href={href} aria-current={pathname === href ? "page" : undefined} className={`flex min-h-control-md items-center gap-3 rounded-row px-3 text-body-sm ${pathname === href ? "bg-surface-tint font-title text-primary" : "text-ink hover:bg-canvas"}`}><Icon className="size-icon-sm" aria-hidden="true" />{label}</Link>)}
        <p className="px-3 pt-4 text-caption text-muted">{t(locale, "more")}</p>
        {visibleMore.map((key) => <Link key={key} href={`${base}${paths[key]}`} aria-current={pathname === `${base}${paths[key]}` ? "page" : undefined} className={`flex min-h-control-sm items-center rounded-row px-3 text-body-sm ${pathname === `${base}${paths[key]}` ? "bg-surface-tint font-title text-primary" : "text-ink hover:bg-canvas"}`}>{t(locale, key)}</Link>)}
      </nav>
    </aside>
    <div className="min-w-0 pb-24 lg:pb-0">
      <header className="sticky top-0 z-10 flex min-h-control-lg items-center justify-between gap-3 border-b border-line bg-canvas px-4 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <BrandSwitch mode="business" businessId={activeWorkspace?.id} />
          <span className="max-w-32 truncate text-body-sm font-title text-ink sm:max-w-64">{activeWorkspace?.name ?? t(locale, "brand")}</span>
        </div>
        <nav aria-label={locale === "id" ? "Akun dan bantuan" : "Account and help"} className="flex shrink-0 items-center gap-1">
          <Link href="/help" aria-label={locale === "id" ? "Hubungi bantuan" : "Contact support"} className="grid size-11 place-items-center rounded-control text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"><Headset size={20} aria-hidden="true" /></Link>
          <Link href={`${base}/settings`} aria-label={t(locale, "settings")} className="grid size-11 place-items-center rounded-control text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"><Settings size={20} aria-hidden="true" /></Link>
          <button type="button" aria-label={locale === "id" ? "Keluar dari akun" : "Sign out"} onClick={() => setLogoutOpen(true)} className="grid size-11 place-items-center rounded-control text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"><LogOut size={20} aria-hidden="true" /></button>
        </nav>
      </header>
      <div id="biz-main" tabIndex={-1} className="min-w-0">{children}</div>
      <BottomNav items={links} label={locale === "id" ? "Navigasi utama bisnis" : "Business main navigation"} />
    </div>
    <ResponsiveDialog open={logoutOpen} onOpenChange={setLogoutOpen} title={locale === "id" ? "Keluar dari Flowt?" : "Sign out of Flowt?"} description={locale === "id" ? "Sesi di perangkat ini akan ditutup. Data tetap tersimpan." : "This device session will end. Your data will remain saved."}>
      <div className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => setLogoutOpen(false)}>{locale === "id" ? "Batal" : "Cancel"}</Button><Button loading={logout.isPending} onClick={logoutNow}>{locale === "id" ? "Keluar" : "Sign out"}</Button></div>
    </ResponsiveDialog>
  </div>;
}
