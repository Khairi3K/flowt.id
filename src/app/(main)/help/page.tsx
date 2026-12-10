"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { helpArticles, helpTopics } from "@/data/help-content";

export default function Page() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const results = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id");
    if (!query) return helpArticles;
    return helpArticles.filter((article) => `${article.title} ${article.topic} ${article.body}`.toLocaleLowerCase("id").includes(query));
  }, [search]);
  return <main className="flowt-page flowt-page--wide grid gap-5">
    <header className="grid gap-1"><h1 className="text-h1 font-h1">Pusat bantuan</h1><p className="text-body-sm text-muted">Panduan singkat menggunakan Flowt.</p></header>
    <label className="grid gap-2 text-body-sm font-title">Cari bantuan<input className="min-h-11 rounded-control border border-line bg-surface px-3 font-normal focus-visible:outline-2 focus-visible:outline-focus" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari saldo, transaksi, atau akun" /></label>
    <section aria-label="Topik bantuan" className="flex flex-wrap gap-2">{helpTopics.map((topic) => <button key={topic} type="button" className="min-h-11 rounded-control border border-line px-3 text-body-sm hover:bg-surface-muted" onClick={() => setSearch(topic)}>{topic}</button>)}</section>
    <section className="grid gap-3" aria-label="Pertanyaan yang sering ditanyakan">{results.length ? results.map((article) => <Card key={article.title} className="p-0"><button type="button" aria-expanded={open === article.title} className="min-h-14 w-full px-4 text-left font-title" onClick={() => setOpen(open === article.title ? null : article.title)}>{article.title}<span className="float-right" aria-hidden="true">{open === article.title ? "−" : "+"}</span></button>{open === article.title && <div className="grid gap-2 px-4 pb-4"><p className="text-caption text-primary">{article.topic}</p><p className="text-body-sm text-muted">{article.body}</p></div>}</Card>) : <Card><p>Tidak ada panduan yang cocok. Coba kata lain atau hubungi <a className="text-primary underline" href="mailto:dukungan@flowt.id">dukungan@flowt.id</a>.</p></Card>}</section>
    <Card><h2 className="text-h2 font-h2">Masih butuh bantuan?</h2><p className="mt-2 text-body-sm text-muted">Kirim pertanyaan umum ke <a className="text-primary underline" href="mailto:dukungan@flowt.id">dukungan@flowt.id</a>.</p></Card>
  </main>;
}
