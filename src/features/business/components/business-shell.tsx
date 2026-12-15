"use client";

import { useEffect } from "react";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowLeftRight, BriefcaseBusiness, ChartNoAxesCombined, FilePlus2, Headset, Landmark, LogOut, Package, Plus, ReceiptText, Settings, ShoppingBag, UsersRound } from "lucide-react";
import { BottomNav } from "@/components/layout/bottom-nav";
import { FlowPattern } from "@/components/illustrations/flow-pattern";
import { BrandSwitch } from "@/components/layout/brand-switch";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/features/auth/hooks";
import { useBusinessDataset, useSetActiveBusiness } from "@/data/repositories/business-hooks";
import { useBusinessWorkspaceStore } from "@/stores/business-workspace";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t, type BusinessMessageKey } from "@/i18n/business";
import { rememberWorkspaceRoute } from "@/components/layout/brand-switch";

const mainLinks = [
  { key: "dashboard", path: "", Icon: BriefcaseBusiness },
  { key: "sales", path: "/sales", Icon: ReceiptText },
  { key: "add", path: "/sales/quick", Icon: Plus },
  { key: "purchases", path: "/purchases", Icon: ShoppingBag },
  { key: "reports", path: "/reports", Icon: ChartNoAxesCombined },
] as const;

const addItems: { key: BusinessMessageKey; path: string; Icon: typeof Plus }[] = [
  { key: "quickSale", path: "/sales/quick", Icon: Plus },
  { key: "salesNew", path: "/sales/new", Icon: ReceiptText },
  { key: "expenseNew", path: "/expenses/new", Icon: FilePlus2 },
  { key: "moveTransaction", path: "/move", Icon: ArrowLeftRight },
  { key: "ownerFlow", path: "/owner-flow", Icon: Landmark },
  { key: "addContact", path: "/contacts?create=1", Icon: UsersRound },
  { key: "addItem", path: "/items?create=1", Icon: Package },
];

export function BusinessShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const logout = useLogout();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [homeBalance, setHomeBalance] = useState({ display: "", ariaLabel: "" });
  const datasetQuery = useBusinessDataset();
  const setActive = useSetActiveBusiness();
  const setStoreId = useBusinessWorkspaceStore((state) => state.setActiveWorkspaceId);
  const dataset = datasetQuery.data;
  const routeWorkspaceId = pathname.split("/")[2] ?? null;
  const routeWorkspace = dataset?.workspaces.find((item) => item.id === routeWorkspaceId);
  const activeWorkspace = routeWorkspace ?? dataset?.workspaces.find((item) => item.id === (dataset.activeWorkspaceId ?? undefined));
  const isWizard = pathname === "/biz/new" || pathname.startsWith("/biz/new/");
  const isHome = routeWorkspaceId !== null && pathname === `/biz/${routeWorkspaceId}`;
  const setActiveWorkspace = setActive.mutate;

  useEffect(() => {
    const updateHomeBalance = (event: Event) => {
      const detail = (event as CustomEvent<{ display: string; ariaLabel: string }>).detail;
      if (detail && typeof detail.display === "string" && typeof detail.ariaLabel === "string") setHomeBalance(detail);
    };
    window.addEventListener("flowt:business-balance", updateHomeBalance);
    return () => window.removeEventListener("flowt:business-balance", updateHomeBalance);
  }, []);

  useEffect(() => {
    if (routeWorkspace && dataset?.activeWorkspaceId !== routeWorkspace.id) {
      setStoreId(routeWorkspace.id);
      setActiveWorkspace(routeWorkspace.id);
    } else if (!routeWorkspace && dataset?.activeWorkspaceId) setStoreId(dataset.activeWorkspaceId);
    if (routeWorkspace) rememberWorkspaceRoute("business", pathname);
  }, [dataset?.activeWorkspaceId, pathname, routeWorkspace, setActiveWorkspace, setStoreId]);

  useEffect(() => {
    if (!activeWorkspace) return;
    const label = document.querySelector("#biz-main h1")?.textContent?.trim();
    document.title = `${label || "Flowt for Business"} · Flowt for Business`;
  }, [activeWorkspace, pathname]);

  if (isWizard) return <>{children}</>;

  const links = mainLinks.map(({ key, path, Icon }) => ({
    key,
    href: path ? `/biz/${activeWorkspace?.id ?? routeWorkspaceId}${path}` : `/biz/${activeWorkspace?.id ?? routeWorkspaceId}`,
    Icon,
    label: t(locale, key),
    add: key === "add",
    ariaLabel: key === "add" ? t(locale, "add") : undefined,
  }));
  const addActions = addItems.map(({ key, path, Icon }) => ({
    href: `/biz/${activeWorkspace?.id ?? routeWorkspaceId}${path}`,
    label: t(locale, key),
    Icon,
  }));
  const slug = pathname.split("/").slice(3).join("/");
  const isComposer = ["sales/quick", "sales/new", "expenses/new", "purchases/new", "owner-flow", "move", "accounting/journal/new"].includes(slug);
  const appBarTitle: Partial<Record<string, BusinessMessageKey>> = {
    "sales/quick": "quickSale", "sales/new": "salesNew", "purchases/new": "expenseNew", "expenses/new": "expenseNew", "accounting/journal/new": "journal",
    cash: "cashBank", contacts: "contacts", items: "items", more: "more", "accounting/journal": "journal", "accounting/coa": "chartOfAccounts",
    "accounting/periods": "periods", tax: "tax", ai: "assistant", workbooks: "assistant", team: "team", settings: "settings", "owner-flow": "ownerFlow", move: "moveTransaction",
  };
  const isPrimaryTab = ["sales", "purchases", "reports"].includes(slug);
  const isAssistant = slug === "ai";
  const hasAppBar = !isHome && !isPrimaryTab && !isAssistant;
  const appBarLabel = t(locale, appBarTitle[slug] ?? (slug.startsWith("reports/") ? "reports" : slug.startsWith("sales/") ? "sales" : "more"));
  const goBack = () => window.history.length > 1 ? router.back() : router.push(`/biz/${activeWorkspace?.id ?? routeWorkspaceId}`);
  const logoutNow = () => void logout.mutateAsync().then(() => router.replace("/masuk"));
  return <div data-app="business" className={`business-shell min-h-dvh bg-canvas${isComposer ? " business-shell--composer" : ""}${isAssistant ? " business-shell--assistant" : ""}`}>
    <FlowPattern className="biz-frame-pattern" />
    <a href="#biz-main" className="skip-link">{locale === "id" ? "Lewati ke isi utama" : "Skip to main content"}</a>
    <div id="biz-main" tabIndex={-1} className="business-main min-h-dvh min-w-0">
      {isHome && <div className="biz-home-bar"><BrandSwitch mode="business" tone="light" businessId={activeWorkspace?.id} /><span className="biz-home-bar__balance" aria-label={homeBalance.ariaLabel}>{homeBalance.display}</span><nav className="biz-home-tools flex gap-1" aria-label={locale === "id" ? "Akun dan bantuan" : "Account and help"}><Link href="/help" aria-label={locale === "id" ? "Hubungi bantuan" : "Contact support"} className="biz-home-bar__action"><Headset size={20} aria-hidden="true" /></Link><Link href={`/biz/${activeWorkspace?.id}/settings`} aria-label={t(locale, "settings")} className="biz-home-bar__action"><Settings size={20} aria-hidden="true" /></Link><button type="button" aria-label={locale === "id" ? "Keluar dari akun" : "Sign out"} onClick={() => setLogoutOpen(true)} className="biz-home-bar__action"><LogOut size={20} aria-hidden="true" /></button></nav></div>}
      {hasAppBar && <header className="biz-appbar"><button type="button" aria-label={locale === "id" ? "Kembali" : "Back"} onClick={goBack} className="biz-appbar__back"><ArrowLeft size={22} aria-hidden="true" /></button><h1>{appBarLabel}</h1></header>}
      {children}
    </div>
    {!isComposer && !isAssistant && <BottomNav items={links} label={locale === "id" ? "Navigasi utama bisnis" : "Business main navigation"} addActions={addActions} />}
    <ResponsiveDialog open={logoutOpen} onOpenChange={setLogoutOpen} title={locale === "id" ? "Keluar dari Flowt?" : "Sign out of Flowt?"} description={locale === "id" ? "Sesi di perangkat ini akan ditutup. Data tetap tersimpan." : "This device session will end. Your data will remain saved."}><div className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => setLogoutOpen(false)}>{locale === "id" ? "Batal" : "Cancel"}</Button><Button loading={logout.isPending} onClick={logoutNow}>{locale === "id" ? "Keluar" : "Sign out"}</Button></div></ResponsiveDialog>
    <span className="sr-only" aria-hidden="true">{activeWorkspace?.name}</span>
  </div>;
}
