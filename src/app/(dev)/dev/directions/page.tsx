"use client";

import { useState } from "react";
import { AssistantChat } from "@/features/assistant/components/assistant-chat";
import { HomeDashboard } from "@/features/home/components/home-dashboard";

const themes = [
  { id: "bank-green", label: "A · Hijau bank" },
  { id: "cobalt", label: "B · Kobalt" },
  { id: "graphite", label: "C · Grafit" },
] as const;

export default function DirectionsPage() {
  const [theme, setTheme] = useState<(typeof themes)[number]["id"]>("bank-green");
  return (
    <main className="min-h-dvh bg-surface-muted p-4 text-ink md:p-6">
      <header className="mx-auto mb-5 grid max-w-page gap-3 sm:flex sm:items-end sm:justify-between">
        <div><p className="text-caption text-muted">Prototipe UX-2</p><h1 className="text-h1 font-h1">Pilih arah visual</h1></div>
        <label className="grid gap-1 text-body-sm font-title">Tema
          <select value={theme} onChange={(event) => setTheme(event.target.value as typeof theme)} className="min-h-11 rounded-control border border-border-input bg-surface px-3">
            {themes.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
      </header>
      <div data-theme={theme} className="mx-auto grid max-w-page gap-6 xl:grid-cols-2">
        <section className="min-w-0 overflow-hidden rounded-card border border-line bg-canvas">
          <h2 className="border-b border-line bg-surface px-4 py-3 text-title font-title">Home</h2>
          <HomeDashboard />
        </section>
        <section className="flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-canvas">
          <h2 className="border-b border-line bg-surface px-4 py-3 text-title font-title">Flowt AI</h2>
          <AssistantChat />
        </section>
      </div>
    </main>
  );
}
