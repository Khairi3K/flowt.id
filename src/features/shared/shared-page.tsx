"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRepositoryData, useSaveSharedLinks, useSharedLinks } from "@/data/repositories/hooks";
import { canUsePlanFeature, planLimit } from "@/domain/plan";
import type { SharedLink } from "@/domain/shared-view";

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
  return <main className="flowt-page flowt-page--wide grid gap-5"><header><h1 className="text-h1 font-h1">Tampilan bersama</h1><p className="text-body-sm text-muted">Tautan aktif selama 30 hari. Data yang dibagikan hanya akun yang dipilih.</p></header><Card className="grid gap-3"><h2 className="text-h2 font-h2">Pilih yang dibagikan</h2>{data.data?.accounts.map((account) => <label key={account.id} className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={selected.includes(account.id)} onChange={(event) => setSelected((items) => event.target.checked ? [...items, account.id] : items.filter((id) => id !== account.id))}/>{account.name}</label>)}<label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={includeSummary} onChange={(event) => setIncludeSummary(event.target.checked)}/>Tampilkan total saldo</label><Button disabled={!selected.length || !allowed || save.isPending} onClick={() => void create()}>Buat tautan</Button><p className="text-caption text-muted">Batas paket: {planLimit(data.data?.profile.plan, "sharedMembers") ?? "tanpa batas"} tautan.</p>{!allowed && <Link href="/premium" className="inline-flex min-h-11 items-center text-primary underline">Lihat Premium</Link>}</Card><section className="grid gap-3"><h2 className="text-h2 font-h2">Tautan</h2>{active.map((link) => <Card key={link.id} className="flex flex-wrap items-center justify-between gap-3">{link.token ? <div className="grid min-w-0 gap-2"><code className="break-all">{`/shared/view/${link.token}`}</code><Link className="inline-flex min-h-11 items-center text-primary underline" href={`/shared/view/${link.token}`}>Buka tautan</Link></div> : <p className="text-caption text-muted">Token hanya ditampilkan saat tautan dibuat.</p>}<Button variant="outline" onClick={() => void revoke(link.id)}>Cabut</Button></Card>)}</section></main>;
}
