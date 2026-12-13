"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { Logo } from "./logo";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { useBusinessDataset, useSetActiveBusiness } from "@/data/repositories/business-hooks";
import { useBusinessWorkspaceStore } from "@/stores/business-workspace";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t } from "@/i18n/business";

export function BrandSwitch({ mode, businessId, tone = "dark" }: { mode: "personal" | "business"; businessId?: string; tone?: "dark" | "light" }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const query = useBusinessDataset();
  const setActive = useSetActiveBusiness();
  const setStoreId = useBusinessWorkspaceStore((state) => state.setActiveWorkspaceId);
  const [open, setOpen] = useState(false);
  const workspaceId = businessId ?? pathname.split("/")[2] ?? query.data?.activeWorkspaceId ?? query.data?.workspaces[0]?.id;
  const personal = t(locale, "switchPersonal");
  const business = t(locale, "brand");

  function choose(next: "personal" | "business") {
    setOpen(false);
    if (next === "personal") {
      setActive.mutate(null);
      setStoreId(null);
      router.push("/home");
      return;
    }
    if (workspaceId) {
      setActive.mutate(workspaceId);
      setStoreId(workspaceId);
      router.push(`/biz/${workspaceId}`);
    } else router.push("/biz/new");
  }

  return <>
    <button type="button" aria-label={t(locale, "switchWorkspace" )} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className={`inline-flex min-h-11 min-w-11 items-center rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 ${tone === "light" ? "text-on-primary focus-visible:outline-on-primary" : "text-ink focus-visible:outline-focus"}`}>
      <Logo variant="horizontal" tone={tone} alt="" className="h-7 w-[82px]" />
    </button>
    <ResponsiveDialog open={open} onOpenChange={setOpen} title={t(locale, "switchWorkspace")} description={t(locale, "chooseWorkspace")}>
      <div aria-label={t(locale, "switchWorkspace")} className="grid gap-1">
        {(["personal", "business"] as const).map((item) => {
          const active = mode === item;
          const label = item === "personal" ? personal : business;
          return <button key={item} type="button" aria-pressed={active} onClick={() => choose(item)} className="flex min-h-control-md items-center justify-between gap-3 rounded-control px-3 text-left hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus">
            <span className="font-title">{label}</span>{active && <Check size={18} aria-hidden="true" />}
          </button>;
        })}
      </div>
    </ResponsiveDialog>
  </>;
}
