"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRepositoryData, useSaveSharedLinks, useSharedLinks } from "@/data/repositories/hooks";
import { canUsePlanFeature, planLimit } from "@/domain/plan";
import type { SharedLink } from "@/domain/shared-view";
import { translate } from "@/i18n/use-t";

const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate("id", key, values);

export function SharedPage() {
  const data = useRepositoryData();
  const links = useSharedLinks();
  const save = useSaveSharedLinks();
  const [selected, setSelected] = useState<string[]>([]);
  const [includeSummary, setIncludeSummary] = useState(true);
  const active = (links.data ?? []).filter((link) => !link.revoked);
  const allowed = canUsePlanFeature(data.data?.profile.plan, "sharedMembers", active.length);
  async function create() {
    if (!allowed || selected.length === 0) return;
    const link: SharedLink = { id: crypto.randomUUID(), accountIds: selected, includeSummary, revoked: false, createdAt: new Date().toISOString() };
    await save.mutateAsync([...(links.data ?? []), link]);
  }
  async function revoke(id: string) {
    await save.mutateAsync((links.data ?? []).map((link) => link.id === id ? { ...link, revoked: true } : link));
  }
  const limit = planLimit(data.data?.profile.plan, "sharedMembers");

  return (
    <main className="flowt-page flowt-page--wide grid gap-5">
      <header><h1 className="text-h1 font-h1">{t("sharedTitle")}</h1><p className="text-body-sm text-muted">{t("sharedDescription")}</p></header>
      <Card className="grid gap-3">
        <h2 className="text-h2 font-h2">{t("sharedChooseAccounts")}</h2>
        <div className="grid min-h-80 content-start gap-1" aria-busy={data.isPending}>
          {data.isPending ? Array.from({ length: 7 }, (_, index) => <span key={index} aria-hidden="true" className="h-11 flowt-skeleton rounded-row bg-surface-muted" />) : data.data?.accounts.length ? data.data.accounts.map((account) => <label key={account.id} className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={selected.includes(account.id)} onChange={(event) => setSelected((items) => event.target.checked ? [...items, account.id] : items.filter((id) => id !== account.id))} />{account.name}</label>) : <p className="grid place-items-center text-body-sm text-muted">{t("sharedEmptyAccounts")}</p>}
        </div>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={includeSummary} onChange={(event) => setIncludeSummary(event.target.checked)} />{t("sharedIncludeBalance")}</label>
        <Button disabled={!selected.length || !allowed || save.isPending} onClick={() => void create()}>{t("sharedCreateLink")}</Button>
        <p className="text-caption text-muted">{t("sharedPlanLimit", { limit: limit ?? t("sharedUnlimited") })}</p>
        {!allowed && <Link href="/premium" className="inline-flex min-h-11 items-center text-primary underline">{t("sharedSeePremium")}</Link>}
      </Card>
      <section className="grid gap-3">
        <h2 className="text-h2 font-h2">{t("sharedLinks")}</h2>
        <div className="grid min-h-20 content-start gap-3" aria-busy={links.isPending}>
          {links.isPending ? <div aria-hidden="true" className="h-20 flowt-skeleton rounded-card bg-surface" /> : active.length ? active.map((link) => <Card key={link.id} className="flex flex-wrap items-center justify-between gap-3">{link.token ? <div className="grid min-w-0 gap-2"><code className="break-all">{`/shared/view/${link.token}`}</code><Link className="inline-flex min-h-11 items-center text-primary underline" href={`/shared/view/${link.token}`}>{t("sharedOpenLink")}</Link></div> : <p className="text-caption text-muted">{t("sharedTokenPrivacy")}</p>}<Button variant="outline" onClick={() => void revoke(link.id)}>{t("sharedRevoke")}</Button></Card>) : <p className="grid min-h-20 place-items-center text-body-sm text-muted">{t("sharedEmptyLinks")}</p>}
        </div>
      </section>
    </main>
  );
}
