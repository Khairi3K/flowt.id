"use client";

import Link from "next/link";
import { Check, ChevronUp, LockKeyhole } from "lucide-react";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { flowtModels, type FlowtModelId, resolveFlowtModel } from "../models";
import { translate } from "@/i18n/use-t";

const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate("id", key, values);

export function ModelPicker({ modelId, premium, disabled, onSelect }: { modelId: FlowtModelId; premium: boolean; disabled: boolean; onSelect: (id: FlowtModelId) => void }) {
  const [open, setOpen] = useState(false);
  const [locked, setLocked] = useState<FlowtModelId | null>(null);
  const active = resolveFlowtModel(modelId);
  const descriptionKey = (id: FlowtModelId) => id === "flowt-4-5" ? "assistantModel4Description" : id === "flowt-5-0" ? "assistantModel5Description" : "assistantModel51Description";
  function choose(id: FlowtModelId) {
    const model = resolveFlowtModel(id);
    if (!premium && model.tier === "premium") { setLocked(id); return; }
    onSelect(id); setOpen(false); setLocked(null);
  }
  return <>
    <button type="button" disabled={disabled} aria-label={t("assistantModelPickerLabel", { model: active.label })} aria-haspopup="listbox" aria-expanded={open} onClick={() => { setLocked(null); setOpen(true); }} className="assistant-model-trigger inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-pill border border-line bg-surface px-3 text-body-sm font-title text-ink hover:bg-surface-muted disabled:opacity-60"><span className="assistant-model-glyph" aria-hidden="true"><i/><i/><i/></span><span className="assistant-model-name-wide">{active.label}</span><span className="assistant-model-name-short">{active.shortLabel}</span><ChevronUp size={16} aria-hidden="true"/></button>
    <ResponsiveDialog open={open} onOpenChange={(value) => { setOpen(value); if (!value) setLocked(null); }} title={locked ? t("assistantModelUpgradeTitle", { model: resolveFlowtModel(locked).label }) : "Pilih model Flowt"} description={locked ? t("assistantModelUpgradeBody") : undefined}>
      {locked ? <div className="grid gap-3"><ul className="grid gap-2 text-body-sm"><li>Analisis pengeluaran tersusun per kategori.</li><li>Perbandingan periode berdasarkan data tersimpan.</li><li>Simulasi target dengan dua skenario.</li></ul><Button asChild fullWidth><Link href="/premium">{t("assistantModelUpgradeCta")}</Link></Button><Button variant="outline" fullWidth onClick={() => setLocked(null)}>{t("assistantModelLater")}</Button></div> : <div role="listbox" aria-label="Pilihan model Flowt" className="grid gap-2">{flowtModels.map((model) => { const isLocked = !premium && model.tier === "premium"; return <button key={model.id} type="button" role="option" aria-selected={model.id === modelId} aria-disabled={isLocked} onClick={() => choose(model.id)} className="flex min-h-16 items-center gap-3 rounded-control border border-line px-3 py-2 text-left hover:bg-surface-muted aria-disabled:opacity-90"><span className="assistant-model-glyph" aria-hidden="true"><i/><i/><i/></span><span className="min-w-0 flex-1"><span className="flex items-center gap-2 font-title">{model.label}{model.tier === "premium" && <span className="rounded-pill bg-badge-new-bg px-2 py-0.5 text-caption text-badge-new">{t("assistantModelPremiumBadge")}</span>}</span><span className="block text-caption text-muted">{t(descriptionKey(model.id))}</span></span>{isLocked ? <LockKeyhole size={18} aria-hidden="true"/> : model.id === modelId ? <Check size={18} aria-hidden="true"/> : null}</button>; })}<Link href="/premium" className="flex min-h-11 items-center text-body-sm font-title text-primary">{t("assistantModelCompare")}</Link></div>}
    </ResponsiveDialog>
  </>;
}
