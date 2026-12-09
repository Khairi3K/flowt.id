"use client";
import { useState } from "react";
import { HomeDashboard } from "@/features/home/components/home-dashboard";
import { AddTransactionExperience } from "@/features/transactions/components/add-transaction-experience";
import { SelectField } from "@/components/ui/select-field";

const themes = [
  { id: "bank-green", label: "A - Zamrud Flowt" },
  { id: "leaf", label: "B - Daun terang" },
  { id: "forest", label: "C - Rindang" },
] as const;
export default function DirectionsPage() {
  const [theme, setTheme] = useState<(typeof themes)[number]["id"]>("bank-green");
  const [screen, setScreen] = useState<"home" | "add">("home");
  return <main className="min-h-dvh bg-surface-muted p-4 text-ink md:p-6">
    <header className="mx-auto mb-5 grid max-w-page gap-3 sm:grid-cols-2">
      <div><p className="text-caption text-muted">Arah visual UX-3</p><h1 className="text-h1 font-h1">Finansial dengan alur yang jelas</h1><p className="text-body-sm text-muted">Tiga kombinasi hijau untuk Home dan tambah transaksi.</p></div>
      <SelectField label="Pilih palet" value={theme} onChange={(event) => setTheme(event.target.value as typeof theme)}>{themes.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</SelectField>
      <div role="group" aria-label="Layar pratinjau" className="inline-grid min-h-11 grid-cols-2 rounded-control bg-surface p-1"><button type="button" aria-pressed={screen === "home"} onClick={() => setScreen("home")} className="min-h-11 rounded-control px-4 text-body-sm aria-pressed:bg-surface-muted aria-pressed:font-title">Home</button><button type="button" aria-pressed={screen === "add"} onClick={() => setScreen("add")} className="min-h-11 rounded-control px-4 text-body-sm aria-pressed:bg-surface-muted aria-pressed:font-title">Tambah transaksi</button></div>
    </header>
    <div data-theme={theme} className="mx-auto max-w-page overflow-hidden rounded-panel border border-line bg-canvas shadow-card">{screen === "home" ? <HomeDashboard /> : <AddTransactionExperience />}</div>
  </main>;
}
