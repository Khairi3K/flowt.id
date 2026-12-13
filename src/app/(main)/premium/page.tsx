"use client";
import { localizedText } from "@/i18n/inline";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { FlowPattern } from "@/components/illustrations/flow-pattern";
import { MenuIllustration } from "@/components/illustrations/menu-illustration";
import { useSavePlan, useRepositoryData } from "@/data/repositories/hooks";
import { PLAN_LIMITS, type PlanFeature } from "@/domain/plan";

const featureLabels: Record<PlanFeature, string> = {
  assistantMessages: localizedText("Pesan Flowt AI per hari"),
  aiUploads: localizedText("Pemrosesan struk dan e-statement per bulan"),
  aiUploadsDaily: localizedText("Pemrosesan struk dan e-statement per hari"),
  monthlyImports: localizedText("Impor dokumen per bulan"),
  sharedMembers: localizedText("Anggota Tampilan Bersama"),
  recapWeeks: localizedText("Arsip Rekap mingguan"),
  dataExport: localizedText("Ekspor dan cadangan data"),
  advancedModels: localizedText("Model Flowt AI 5.0 dan 5.1"),
  accounts: localizedText("Jumlah akun"),
  budgets: localizedText("Alokasi budget"),
  targets: localizedText("Target tabungan"),
};
const value = (limit: number | null) => limit === null ? localizedText("Tanpa batas") : limit === 0 ? "—" : String(limit);

export default function Page() {
  const query = useRepositoryData();
  const mutate = useSavePlan();
  const premium = query.data?.profile.plan === "premium";
  const [annual, setAnnual] = useState(false);
  const setPlan = (plan: "free" | "premium") => mutate.mutateAsync(plan);
  return <main className="flowt-page flowt-page--wide grid gap-5" data-billing-mode="mock">
    <header className="premium-hero relative overflow-hidden rounded-panel p-6 text-on-primary"><FlowPattern className="pointer-events-none absolute inset-0 size-full"/><div className="relative grid max-w-2xl gap-3"><MenuIllustration name="premium" className="size-14"/><p className="text-caption font-title">{localizedText("Paket Flowt" )}</p><h1 className="text-h1 font-h1">{localizedText("Lebih banyak ruang untuk mengelola uang" )}</h1><p className="text-body-sm text-on-primary/85">{localizedText("Pilih kapasitas yang sesuai dengan caramu memakai Flowt." )}</p></div></header>
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-h2 font-h2">{localizedText("Bandingkan paket" )}</h2><div className="flex gap-2" role="group" aria-label={localizedText("Periode paket")}><Button variant={annual ? "outline" : "primary"} aria-pressed={!annual} onClick={() => setAnnual(false)}>{localizedText("Bulanan" )}</Button><Button variant={annual ? "primary" : "outline"} aria-pressed={annual} onClick={() => setAnnual(true)}>{localizedText("Tahunan" )}</Button></div></div>
    <Card className="overflow-hidden"><table className="w-full table-fixed text-left text-caption sm:text-body-sm"><colgroup><col className="w-[54%]"/><col className="w-[23%]"/><col className="w-[23%]"/></colgroup><thead><tr><th className="p-2 sm:p-3">{localizedText("Fitur" )}</th><th className="p-2 sm:p-3">{localizedText("Gratis" )}</th><th className="p-2 sm:p-3">Premium</th></tr></thead><tbody>{(Object.keys(PLAN_LIMITS) as PlanFeature[]).map((feature) => <tr key={feature} className="border-t border-line"><th scope="row" className="p-2 font-medium sm:p-3">{localizedText(featureLabels[feature])}</th><td className="break-words p-2 sm:p-3">{value(PLAN_LIMITS[feature].free)}</td><td className="break-words p-2 sm:p-3">{value(PLAN_LIMITS[feature].premium)}</td></tr>)}</tbody></table></Card>
    <Card className="grid gap-4"><div><h2 className="text-h2 font-h2">{premium ? localizedText("Premium aktif") : localizedText("Aktifkan Premium")}</h2><p className="mt-1 text-body-sm text-muted">{localizedText(annual ? "Paket tahunan" : "Paket bulanan")}{localizedText(". Harga dan pembayaran akan tersedia setelah peluncuran." )}</p></div>{premium ? <AlertDialog title={localizedText("Kembali ke paket Gratis?")} description={localizedText("Model 5.0 dan 5.1 serta batas pemakaian Premium akan terkunci kembali. Data kamu tetap tersimpan.")} confirmLabel={localizedText("Gunakan Gratis")} onConfirm={() => void setPlan("free")} trigger={<Button variant="outline" loading={mutate.isPending}>{localizedText("Kembali ke Gratis" )}</Button>}/> : <Button loading={mutate.isPending} onClick={() => void setPlan("premium")}>{localizedText("Aktifkan Premium" )}</Button>}</Card>
    <p className="text-caption text-muted">{localizedText("Ekspor dan cadangan data tetap gratis. Aktivasi paket saat ini belum memproses pembayaran." )}</p>
  </main>;
}
