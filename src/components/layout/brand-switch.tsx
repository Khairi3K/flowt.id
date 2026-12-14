"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { Logo } from "./logo";
import { useBusinessDataset, useSetActiveBusiness } from "@/data/repositories/business-hooks";
import { useBusinessWorkspaceStore } from "@/stores/business-workspace";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t } from "@/i18n/business";

type Mode = "personal" | "business";
const personalRouteKey = "flowt:last-route:personal";
const businessRouteKey = "flowt:last-route:business";

export function rememberWorkspaceRoute(mode: Mode, pathname: string) {
  if (typeof window === "undefined") return;
  if (mode === "business" && !pathname.startsWith("/biz/")) return;
  if (mode === "personal" && pathname.startsWith("/biz/")) return;
  window.localStorage.setItem(mode === "business" ? businessRouteKey : personalRouteKey, pathname);
}

export function BrandSwitch({ mode, businessId, tone = "dark" }: { mode: Mode; businessId?: string; tone?: "dark" | "light" }) {
  const locale = useLocale();
  const router = useRouter();
  const query = useBusinessDataset();
  const setActive = useSetActiveBusiness();
  const setStoreId = useBusinessWorkspaceStore((state) => state.setActiveWorkspaceId);
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(mode === "personal" ? 0 : 1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const workspaceId = businessId ?? query.data?.activeWorkspaceId ?? query.data?.workspaces[0]?.id;
  const labels = ["Flowt", t(locale, "brandBusiness")] as const;

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    itemRefs.current[focusIndex]?.focus();
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [focusIndex, open]);

  function closeMenu(restoreFocus = true) {
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => triggerRef.current?.focus());
  }

  function choose(next: Mode) {
    closeMenu();
    if (next === mode) return;
    if (next === "personal") {
      setActive.mutate(null);
      setStoreId(null);
      const lastPersonal = window.localStorage.getItem(personalRouteKey);
      router.push(lastPersonal?.startsWith("/") && !lastPersonal.startsWith("/biz/") ? lastPersonal : "/home");
      return;
    }
    if (!workspaceId) {
      router.push("/biz/new");
      return;
    }
    setActive.mutate(workspaceId);
    setStoreId(workspaceId);
    const lastBusiness = window.localStorage.getItem(businessRouteKey);
    const routePrefix = `/biz/${workspaceId}`;
    router.push(lastBusiness?.startsWith(`${routePrefix}/`) || lastBusiness === routePrefix ? lastBusiness : routePrefix);
  }

  function moveFocus(event: React.KeyboardEvent<HTMLElement>, index: number) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const nextIndex = (index + (event.key === "ArrowDown" ? 1 : labels.length - 1)) % labels.length;
    setFocusIndex(nextIndex);
    itemRefs.current[nextIndex]?.focus();
  }

  const accessibleLabel = locale === "id" ? `Ganti mode, ${mode === "business" ? labels[1] : labels[0]}` : `Switch mode, ${mode === "business" ? labels[1] : labels[0]}`;

  return <div className="brand-switch" ref={rootRef}>
    <button
      ref={triggerRef}
      type="button"
      aria-label={accessibleLabel}
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={() => { setFocusIndex(mode === "personal" ? 0 : 1); setOpen((value) => !value); }}
      className={`brand-switch__trigger ${tone === "light" ? "brand-switch__trigger--light" : ""}`}
    >
      <Logo variant="mark" tone={tone} alt="" className="brand-switch__mark" />
      <span translate="no" className="brand-switch__wordmark">
        {mode === "business" ? <><strong>Flowt</strong>{" "}<span>for Business</span></> : <strong>flowt</strong>}
      </span>
    </button>
    {open && <div role="menu" aria-label={accessibleLabel} className="brand-switch__menu">
      {labels.map((label, index) => {
        const active = (mode === "personal" ? 0 : 1) === index;
        return <button
          key={label}
          ref={(element) => { itemRefs.current[index] = element; }}
          type="button"
          role="menuitemradio"
          aria-checked={active}
          tabIndex={focusIndex === index ? 0 : -1}
          onClick={() => choose(index === 0 ? "personal" : "business")}
          onKeyDown={(event) => moveFocus(event, index)}
          onFocus={() => setFocusIndex(index)}
          className="brand-switch__option"
        >
          <span>{label}</span>{active && <Check size={16} aria-hidden="true" />}
        </button>;
      })}
    </div>}
  </div>;
}
