"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRepositoryData, useSaveSharedLinks, useSharedLinks } from "@/data/repositories/hooks";
import { canUsePlanFeature, planLimit } from "@/domain/plan";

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
    const link = { id: crypto.randomUUID(), token: crypto.randomUUID(), accountIds: selected, includeSummary, revoked: false, createdAt: new Date().toISOString() };
    await save.mutateAsync([...(links.data ?? []), link]);
  }
  async function revoke(id: string) {
    await save.mutateAsync((links.data ?? []).map((link) => link.id === id ? { ...link, revoked: true } : link));
  }
  return <main className="flowt-page flowt-page--wide grid gap-5" data-sharing-mode="mock"><header><h1 className="text-h1 font-h1">Tampilan bersama</h1><p className="text-body-sm text-muted">Bagikan ringkasan baca-saja. Tautan belum terlindungi otorisasi server.</p></header><Card className="grid gap-3"><h2 className="text-h2 font-h2">Pilih yang dibagikan</h2>{data.data?.accounts.map((account) => <label key={account.id} className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={selected.includes(account.id)} onChange={(event) => setSelected((items) => event.target.checked ? [...items, account.id] : items.filter((id) => id !== account.id))}/>{account.name}</label>)}<label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={includeSummary} onChange={(event) => setIncludeSummary(event.target.checked)}/>Tampilkan total saldo</label><Button disabled={!selected.length || !allowed || save.isPending} onClick={() => void create()}>Buat tautan</Button><p className="text-caption text-muted">Batas paket: {planLimit(data.data?.profile.plan, "sharedMembers") ?? "tanpa batas"} tautan.</p>{!allowed && <Link href="/premium" className="text-primary underline">Lihat Premium</Link>}</Card><section className="grid gap-3"><h2 className="text-h2 font-h2">Tautan</h2>{active.map((link) => <Card key={link.id} className="flex flex-wrap items-center justify-between gap-3"><code className="break-all">{`/shared/view/${link.token}`}</code><div className="flex gap-2"><Link className="text-primary underline" href={`/shared/view/${link.token}`}>Pratinjau penerima</Link><Button variant="outline" onClick={() => void revoke(link.id)}>Cabut</Button></div></Card>)}</section></main>;
}
