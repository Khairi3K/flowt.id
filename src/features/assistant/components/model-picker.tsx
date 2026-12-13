"use client";
import { localizedText } from "@/i18n/inline";

import Link from "next/link";
import { Check, ChevronUp, LockKeyhole } from "lucide-react";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { useRef, useState, type CSSProperties } from "react";
import { flowtModels, type FlowtModelId, resolveFlowtModel } from "../models";
import { translate } from "@/i18n/use-t";
import type { ReactNode } from "react";

const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate("id", key, values);

function ModelGlyph({ tier }: { tier: 1 | 2 | 3 }) {
  const paths: Record<1 | 2 | 3, ReactNode> = {
    1: <path d="M2 8h16" />,
    2: <><path d="M2 5h12" /><path d="M6 11h12" /></>,
    3: <><path d="M2 3h10" /><path d="M5 8h13" /><path d="M9 13h9" /></>,
  };
  return <svg className="assistant-model-glyph" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">{paths[tier]}</svg>;
}

export function ModelPicker({ modelId, premium, disabled, onSelect }: { modelId: FlowtModelId; premium: boolean; disabled: boolean; onSelect: (id: FlowtModelId) => void }) {
  const [open, setOpen] = useState(false);
  const [locked, setLocked] = useState<FlowtModelId | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState<CSSProperties>();
  const active = resolveFlowtModel(modelId);
  const level = (id: FlowtModelId): 1 | 2 | 3 => flowtModels.findIndex((model) => model.id === id) + 1 as 1 | 2 | 3;
  const descriptionKey = (id: FlowtModelId) => id === "flowt-4-5" ? "assistantModel4Description" : id === "flowt-5-0" ? "assistantModel5Description" : "assistantModel51Description";
  function openPicker() {
    const trigger = triggerRef.current;
    const rect = trigger?.getBoundingClientRect();
    if (rect && window.innerWidth >= 640) {
      setPosition({ "--model-picker-top": `${Math.max(16, rect.top - 420)}px`, "--model-picker-left": `${Math.max(16, Math.min(rect.left, window.innerWidth - 336))}px`, translate: "none" } as CSSProperties);
    }
    setLocked(null);
    setOpen(true);
    if (rect && window.innerWidth >= 640) {
      requestAnimationFrame(() => {
        const dialog = document.querySelector<HTMLElement>(".model-picker-dialog");
        const height = dialog?.getBoundingClientRect().height ?? 400;
        const top = Math.max(16, Math.min(rect.top - height - 8, window.innerHeight - height - 16));
        setPosition({ "--model-picker-top": `${top}px`, "--model-picker-left": `${Math.max(16, Math.min(rect.left, window.innerWidth - 336))}px`, translate: "none" } as CSSProperties);
      });
    }
  }
  function choose(id: FlowtModelId) {
    const model = resolveFlowtModel(id);
    if (!premium && model.tier === "premium") { setLocked(id); return; }
    onSelect(id); setOpen(false); setLocked(null); requestAnimationFrame(() => triggerRef.current?.focus());
  }
  return <>
    <button ref={triggerRef} type="button" disabled={disabled} aria-label={t("assistantModelPickerLabel", { model: active.label })} aria-haspopup="listbox" aria-expanded={open} onClick={openPicker} className="assistant-model-trigger inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-pill border border-line bg-surface px-3 text-body-sm font-title text-ink hover:bg-surface-muted disabled:opacity-60"><ModelGlyph tier={level(active.id)} /><span className="assistant-model-name-wide">{active.label}</span><span className="assistant-model-name-short">{active.shortLabel}</span><ChevronUp size={16} aria-hidden="true"/></button>
    <ResponsiveDialog open={open} onOpenChange={(value) => { setOpen(value); if (!value) { setLocked(null); requestAnimationFrame(() => triggerRef.current?.focus()); } }} title={locked ? t("assistantModelUpgradeTitle", { model: resolveFlowtModel(locked).label }) : localizedText("Pilih model Flowt")} description={locked ? t("assistantModelUpgradeBody") : undefined} contentClassName="model-picker-dialog" contentStyle={position}>
      {locked ? <div className="grid gap-3"><ul className="grid gap-2 text-body-sm"><li>{localizedText("Analisis pengeluaran tersusun per kategori." )}</li><li>{localizedText("Perbandingan periode berdasarkan data tersimpan." )}</li><li>{localizedText("Simulasi target dengan dua skenario." )}</li></ul><Button asChild fullWidth><Link href="/premium">{t("assistantModelUpgradeCta")}</Link></Button><Button variant="outline" fullWidth onClick={() => setLocked(null)}>{t("assistantModelLater")}</Button></div> : <div role="listbox" aria-label="Pilihan model Flowt" className="model-picker-options grid gap-2">{flowtModels.map((model) => { const isLocked = !premium && model.tier === "premium"; return <button key={model.id} type="button" role="option" aria-selected={model.id === modelId} aria-disabled={isLocked} onClick={() => choose(model.id)} className="flex min-h-16 items-center gap-3 rounded-control border border-line px-3 py-2 text-left hover:bg-surface-muted aria-disabled:opacity-90"><ModelGlyph tier={level(model.id)} /><span className="min-w-0 flex-1"><span className="flex items-center gap-2 font-title">{model.label}<span className={model.tier === "premium" ? "rounded-pill bg-badge-new-bg px-2 py-0.5 text-caption text-badge-new" : "rounded-pill bg-surface-muted px-2 py-0.5 text-caption text-muted"}>{model.tier === "premium" ? t("assistantModelPremiumBadge") : t("assistantModelFreeBadge")}</span></span><span className="block text-caption text-muted">{t(descriptionKey(model.id))}</span></span>{isLocked ? <LockKeyhole size={18} aria-hidden="true"/> : model.id === modelId ? <Check size={18} aria-hidden="true"/> : null}</button>; })}<Link href="/premium" className="flex min-h-11 items-center text-body-sm font-title text-primary">{t("assistantModelCompare")}</Link></div>}
    </ResponsiveDialog>
  </>;
}
