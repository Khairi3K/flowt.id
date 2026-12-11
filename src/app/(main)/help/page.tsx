"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { getHelpContent } from "@/data/help-content";
import { translate } from "@/i18n/use-t";
import { useLocale } from "@/i18n/use-locale";

export default function Page() {
  const locale = useLocale();
  const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate(locale, key, values);
  const content = getHelpContent(locale);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const results = useMemo(() => {
    const query = search.trim().toLocaleLowerCase(locale);
    if (!query) return content.articles;
    return content.articles.filter((article) => `${article.title} ${article.topic} ${article.body}`.toLocaleLowerCase(locale).includes(query));
  }, [content.articles, locale, search]);
  return <main className="flowt-page flowt-page--wide grid gap-5">
    <header className="grid gap-1"><h1 className="text-h1 font-h1">{t("helpTitle")}</h1><p className="text-body-sm text-muted">{t("helpIntro")}</p></header>
    <label className="grid gap-2 text-body-sm font-title">{t("helpSearch")}<input className="min-h-11 rounded-control border border-line bg-surface px-3 font-normal focus-visible:outline-2 focus-visible:outline-focus" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("helpSearchPlaceholder")} /></label>
    <section aria-label={t("helpTopicsLabel")} className="flex flex-wrap gap-2">{content.topics.map((topic) => <button key={topic} type="button" className="min-h-11 rounded-control border border-line px-3 text-body-sm hover:bg-surface-muted" onClick={() => setSearch(topic)}>{topic}</button>)}</section>
    <section className="grid gap-3" aria-label={t("helpFaqLabel")}>{results.length ? results.map((article) => <Card key={article.id} className="p-0"><button type="button" aria-expanded={open === article.id} className="min-h-14 w-full px-4 text-left font-title" onClick={() => setOpen(open === article.id ? null : article.id)}>{article.title}<span className="float-right" aria-hidden="true">{open === article.id ? "−" : "+"}</span></button>{open === article.id && <div className="grid gap-2 px-4 pb-4"><p className="text-caption text-primary">{article.topic}</p><p className="text-body-sm text-muted">{article.body}</p></div>}</Card>) : <Card><p>{t("helpNoResults")} <a className="text-primary underline" href="mailto:dukungan@flowt.id">dukungan@flowt.id</a>.</p></Card>}</section>
    <Card><h2 className="text-h2 font-h2">{t("helpStillNeed")}</h2><p className="mt-2 text-body-sm text-muted">{t("helpContactPrompt")} <a className="text-primary underline" href="mailto:dukungan@flowt.id">dukungan@flowt.id</a>.</p></Card>
  </main>;
}
