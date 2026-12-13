"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { BriefcaseBusiness, ChartNoAxesCombined, ChevronDown, Home, Menu, Plus, ReceiptText, ShoppingBag, UserRound } from "lucide-react";
import { useBusinessDataset, useSetActiveBusiness } from "@/data/repositories/business-hooks";
import { useBusinessWorkspaceStore } from "@/stores/business-workspace";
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
  const storeId = useBusinessWorkspaceStore((state) => state.activeWorkspaceId);
  const setStoreId = useBusinessWorkspaceStore((state) => state.setActiveWorkspaceId);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const dataset = datasetQuery.data;
  const routeWorkspaceId = pathname.split("/")[2] ?? null;
  const routeWorkspace = dataset?.workspaces.find((item) => item.id === routeWorkspaceId);
  const activeWorkspace = routeWorkspace ?? dataset?.workspaces.find((item) => item.id === (storeId ?? dataset.activeWorkspaceId));
  const base = activeWorkspace ? `/biz/${activeWorkspace.id}` : "/biz/new";
  const accountingVisible = activeWorkspace?.profile.mode === "accounting";

  useEffect(() => {
    if (routeWorkspace && dataset?.activeWorkspaceId !== routeWorkspace.id) {
      setStoreId(routeWorkspace.id);
      setActiveWorkspace(routeWorkspace.id);
    } else if (!routeWorkspace && dataset?.activeWorkspaceId) {
      setStoreId(dataset.activeWorkspaceId);
    }
  }, [dataset?.activeWorkspaceId, routeWorkspace, setActiveWorkspace, setStoreId]);

  if (pathname === "/biz/new" || pathname.startsWith("/biz/new/")) return <>{children}</>;

  function switchTo(workspaceId: string | null) {
    setSwitcherOpen(false);
    if (!workspaceId) {
      setActiveWorkspace(null);
      setStoreId(null);
      router.push("/home");
      return;
    }
    setActiveWorkspace(workspaceId);
    setStoreId(workspaceId);
    router.push(`/biz/${workspaceId}`);
  }

  const links = mainLinks.map(({ key, path, Icon }) => ({ key, href: path ? `${base}${path}` : base, Icon }));
  const visibleMore = secondaryLinks.filter((key) => accountingVisible || !["journal", "chartOfAccounts", "periods"].includes(key));
  const currentName = activeWorkspace?.name ?? t(locale, "brand");

  return <div className="business-shell-grid min-h-dvh bg-canvas">
    <a href="#biz-main" className="skip-link">{locale === "id" ? "Lewati ke isi utama" : "Skip to main content"}</a>
    <aside className="hidden border-r border-line bg-surface px-3 py-5 lg:block">
      <div className="mb-5 px-3"><span className="text-body-sm text-muted">{t(locale, "brand")}</span>
        <div className="relative mt-2">
          <button type="button" aria-expanded={switcherOpen} aria-label={`${t(locale, "workspaceSwitch")}: ${currentName}`} onClick={() => setSwitcherOpen((open) => !open)} className="flex min-h-control-md w-full items-center gap-2 rounded-control border border-line px-3 text-left font-title text-ink">
            {activeWorkspace ? <BriefcaseBusiness className="size-icon-sm text-primary" aria-hidden="true" /> : <UserRound className="size-icon-sm" aria-hidden="true" />}
            <span className="min-w-0 flex-1 truncate">{currentName}</span><ChevronDown className="size-icon-sm" aria-hidden="true" />
          </button>
          {switcherOpen && <div className="absolute inset-x-0 top-full z-30 mt-1 rounded-control border border-line bg-surface p-1 shadow-card">
            <button type="button" onClick={() => switchTo(null)} className="min-h-control-md w-full rounded-row px-3 text-left text-body-sm hover:bg-surface-tint">{t(locale, "personal")}</button>
            {dataset?.workspaces.map((workspace) => <button key={workspace.id} type="button" onClick={() => switchTo(workspace.id)} className="min-h-control-md w-full rounded-row px-3 text-left text-body-sm hover:bg-surface-tint">{workspace.name}</button>)}
            <Link href="/biz/new" className="flex min-h-control-md items-center rounded-row px-3 text-body-sm text-primary hover:bg-surface-tint">{t(locale, "addBusiness")}</Link>
          </div>}
        </div>
      </div>
      <nav aria-label={locale === "id" ? "Navigasi bisnis" : "Business navigation"} className="grid gap-1">
        {links.filter(({ key }) => key !== "add").map(({ key, href, Icon }) => <Link key={key} href={href} aria-current={pathname === href ? "page" : undefined} className={`flex min-h-control-md items-center gap-3 rounded-row px-3 text-body-sm ${pathname === href ? "bg-surface-tint font-title text-primary" : "text-ink hover:bg-canvas"}`}><Icon className="size-icon-sm" aria-hidden="true" />{t(locale, key)}</Link>)}
        <p className="px-3 pt-4 text-caption text-muted">{t(locale, "more")}</p>
        {visibleMore.map((key) => <Link key={key} href={`${base}${paths[key]}`} className="flex min-h-control-sm items-center rounded-row px-3 text-body-sm text-ink hover:bg-canvas">{t(locale, key)}</Link>)}
      </nav>
    </aside>
    <div className="min-w-0 pb-24 lg:pb-0">
      <header className="sticky top-0 z-10 flex min-h-control-lg items-center justify-between gap-3 border-b border-line bg-canvas px-4 lg:hidden">
        <button type="button" aria-expanded={switcherOpen} aria-label={`${t(locale, "workspaceSwitch")}: ${currentName}`} onClick={() => setSwitcherOpen((open) => !open)} className="flex min-h-control-md min-w-0 items-center gap-2 rounded-control bg-surface px-3 text-left font-title text-ink">
          {activeWorkspace ? <BriefcaseBusiness className="size-icon-sm shrink-0 text-primary" aria-hidden="true" /> : <UserRound className="size-icon-sm shrink-0" aria-hidden="true" />}
          <span className="business-workspace-name truncate">{currentName}</span><ChevronDown className="size-icon-sm shrink-0" aria-hidden="true" />
        </button>
        <Link href={`${base}/more`} aria-label={t(locale, "more")} className="grid size-control place-items-center rounded-control text-ink"><Menu className="size-icon-md" aria-hidden="true" /></Link>
        {switcherOpen && <div className="fixed inset-x-0 bottom-0 z-40 max-h-[75dvh] overflow-auto rounded-t-panel border border-line bg-surface p-4 safe-bottom-padding shadow-card lg:absolute lg:inset-x-auto lg:right-4 lg:top-12 lg:bottom-auto lg:z-40 lg:w-80 lg:rounded-card">
          <h2 className="mb-2 text-h2 font-h2">{t(locale, "workspaceSwitch")}</h2>
          <button type="button" onClick={() => switchTo(null)} className="flex min-h-control-md w-full items-center gap-3 rounded-row px-3 text-left hover:bg-canvas"><UserRound className="size-icon-sm" aria-hidden="true" />{t(locale, "personal")}</button>
          {dataset?.workspaces.map((workspace) => <button key={workspace.id} type="button" onClick={() => switchTo(workspace.id)} className="flex min-h-control-md w-full items-center gap-3 rounded-row px-3 text-left hover:bg-canvas"><BriefcaseBusiness className="size-icon-sm text-primary" aria-hidden="true" />{workspace.name}</button>)}
          <Link href="/biz/new" onClick={() => setSwitcherOpen(false)} className="mt-2 flex min-h-control-md items-center gap-3 rounded-row px-3 font-title text-primary hover:bg-canvas"><Plus className="size-icon-sm" aria-hidden="true" />{t(locale, "addBusiness")}</Link>
          <button type="button" onClick={() => setSwitcherOpen(false)} className="mt-3 min-h-control-md w-full rounded-control border border-line">{locale === "id" ? "Tutup" : "Close"}</button>
        </div>}
      </header>
      <div id="biz-main" tabIndex={-1} className="min-w-0">{children}</div>
      <nav aria-label={locale === "id" ? "Navigasi utama bisnis" : "Business main navigation"} className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface safe-bottom-padding lg:hidden">
        <ul className="mx-auto grid max-w-2xl grid-cols-5">
          {links.map(({ key, href, Icon }) => <li key={key}><Link href={href} aria-current={pathname === href ? "page" : undefined} className={`flex min-h-control-lg flex-col items-center justify-center gap-1 text-caption ${key === "add" ? "font-title text-primary" : pathname === href ? "font-title text-primary" : "text-muted"}`}><Icon className={`size-icon-md ${key === "add" ? "rounded-card bg-primary p-1 text-on-primary" : ""}`} aria-hidden="true" /><span>{t(locale, key)}</span></Link></li>)}
        </ul>
      </nav>
    </div>
  </div>;
}
