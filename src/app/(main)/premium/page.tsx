"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useMutateAppData, useRepositoryData } from "@/data/repositories/hooks";
import { MenuIllustration } from "@/components/illustrations/menu-illustration";
import { FlowPattern } from "@/components/illustrations/flow-pattern";

export default function Page() {
  const query = useRepositoryData();
  const mutate = useMutateAppData();
  const premium = query.data?.profile.plan === "premium";
  async function setPlan(plan: "free" | "premium") {
    await mutate.mutateAsync((data) => ({ ...data, profile: { ...data.profile, plan } }));
  }
  return <main className="flowt-page flowt-page--wide">
    <header className="premium-hero relative overflow-hidden rounded-panel p-6 text-on-primary"><FlowPattern className="pointer-events-none absolute inset-0 size-full"/><div className="relative grid gap-3"><MenuIllustration name="premium" className="size-14"/><p className="text-caption font-title">Paket Flowt</p><h1 className="text-h1 font-h1">Keuanganmu, dengan ruang lebih luas</h1><p className="max-w-xl text-body-sm text-on-primary/85">Gunakan Flowt 5.0 dan 5.1 untuk analisis yang lebih teliti dan simulasi yang lebih mendalam.</p></div></header>
    <Card className="grid gap-4"><h2 className="text-h2 font-h2">Yang kamu dapatkan</h2><ul className="grid gap-3 text-body-sm sm:grid-cols-3"><li className="rounded-control bg-surface-muted p-4">Analisis pengeluaran per kategori dan perbandingan periode.</li><li className="rounded-control bg-surface-muted p-4">Simulasi target dengan dua pilihan skenario.</li><li className="rounded-control bg-surface-muted p-4">Pemakaian Flowt AI tanpa kuota harian.</li></ul><p role="status" className="text-body-sm text-muted">{premium ? "Paket Premium aktif di perangkat ini." : "Aktivasi lokal untuk pratinjau. Pembayaran belum tersedia."}</p><Button disabled={mutate.isPending || premium} onClick={() => void setPlan("premium")}>{premium ? "Paket aktif" : "Aktifkan Premium"}</Button></Card>
    <p className="text-caption text-muted">Paket tersimpan di perangkat ini untuk pratinjau. Pengaturan paket pada akun server menjadi bagian integrasi backend.</p>
  </main>;
}
