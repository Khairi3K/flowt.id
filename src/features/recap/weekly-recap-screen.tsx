"use client";

import { useMemo, useState } from "react";
import { addDays, format, subDays } from "date-fns";
import { id } from "date-fns/locale";
import { useRepositoryData } from "@/data/repositories/hooks";
import { weeklyRecap, weekBounds } from "@/domain/weekly-recap";
import { formatMoney } from "@/lib/money";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { planLimit } from "@/domain/plan";

function todayJakarta() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export function WeeklyRecapScreen() {
  const query = useRepositoryData();
  const today = todayJakarta();
  const currentStart = weekBounds(today).start;
  const [start, setStart] = useState(() => weekBounds(subDays(new Date(`${today}T12:00:00+07:00`), 7).toISOString().slice(0, 10)).start);
  const report = useMemo(() => query.data ? weeklyRecap(query.data, start) : null, [query.data, start]);
  const freeArchiveWeeks = planLimit(query.data?.profile.plan, "recapWeeks") ?? Number.POSITIVE_INFINITY;
  const weeksBack = Math.floor((new Date(`${currentStart}T12:00:00+07:00`).getTime() - new Date(`${start}T12:00:00+07:00`).getTime()) / (7 * 24 * 60 * 60 * 1000));
  const label = report ? `${format(new Date(`${report.start}T12:00:00+07:00`), "d MMM", { locale: id })}–${format(new Date(`${report.end}T12:00:00+07:00`), "d MMM yyyy", { locale: id })}` : "";
  if (!report) return <main className="flowt-page"><h1 className="text-h1 font-h1">Rekap mingguan</h1><Card>Memuat rekap…</Card></main>;
  const empty = report.transactionCount === 0;
  return <main className="flowt-page flowt-page--wide grid gap-5">
    <header className="grid gap-1"><p className="text-caption text-muted">Ringkasan keuangan</p><h1 className="text-h1 font-h1">Rekap mingguan</h1><p className="text-body-sm text-muted">Pekan {label}{start === currentStart ? " · Berjalan" : ""}</p></header>
    <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setStart((value) => weekBounds(subDays(new Date(`${value}T12:00:00+07:00`), 7).toISOString().slice(0, 10)).start)}>Pekan sebelumnya</Button><Button variant="outline" disabled={start >= currentStart} onClick={() => setStart((value) => weekBounds(addDays(new Date(`${value}T12:00:00+07:00`), 7).toISOString().slice(0, 10)).start)}>Pekan berikutnya</Button></div>
    {weeksBack > freeArchiveWeeks ? <Card className="grid gap-3"><h2 className="text-title font-title">Arsip pekan ini termasuk Premium</h2><p className="text-body-sm text-muted">Pekan terbaru tetap bisa dibuka. Riwayat lebih lama memerlukan paket Premium.</p><Link href="/premium?from=recap" className="min-h-11 text-primary underline">Lihat Premium</Link></Card> : <>
    {empty ? <Card className="grid gap-2"><h2 className="text-title font-title">Belum ada transaksi pekan ini</h2><p className="text-body-sm text-muted">Rekap akan terisi setelah ada pemasukan atau pengeluaran.</p></Card> : <>
      <section aria-label="Ringkasan" className="grid gap-3 sm:grid-cols-3"><Card><p className="text-caption text-muted">Pemasukan</p><p className="text-title font-title tabular-nums">{formatMoney(report.incomeMinor, "IDR")}</p></Card><Card><p className="text-caption text-muted">Pengeluaran</p><p className="text-title font-title tabular-nums">{formatMoney(report.expenseMinor, "IDR")}</p></Card><Card><p className="text-caption text-muted">Selisih</p><p className="text-title font-title tabular-nums">{formatMoney(report.netMinor, "IDR")}</p></Card></section>
      <Card className="grid gap-3"><h2 className="text-h2 font-h2">Sorotan pekan ini</h2><p className="text-body-sm">{report.transactionCount} transaksi · {report.expenseChangePercent === null ? "Belum ada pembanding dari pekan lalu" : `${report.expenseChangePercent > 0 ? "Naik" : "Turun"} ${Math.abs(Math.round(report.expenseChangePercent))}% dari pekan lalu`}</p>{report.topCategory && <p className="text-body-sm">Kategori terbesar: {report.topCategory.name} · {formatMoney(report.topCategory.amountMinor, "IDR")}</p>}{report.topMerchant && <p className="text-body-sm">Merchant terbesar: {report.topMerchant.name} · {formatMoney(report.topMerchant.amountMinor, "IDR")}</p>}</Card>
    </>}
    </>}
    {report.dueBills.length > 0 && <Card><h2 className="text-h2 font-h2">Tagihan pekan ini</h2><p className="mt-2 text-body-sm">{report.dueBills.map((bill) => bill.name).join(", ")}</p></Card>}
    {report.goalContributionsMinor > 0 && <Card><h2 className="text-h2 font-h2">Setoran target pekan ini</h2><p className="mt-2 text-body-sm tabular-nums">{formatMoney(report.goalContributionsMinor, "IDR")}</p></Card>}
  </main>;
}
