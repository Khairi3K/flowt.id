"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Page } from "@/components/layout/page";
import { Money } from "@/components/patterns/money";
import { useBusinessWorkspace, useSaveBusinessDataset } from "@/data/repositories/business-hooks";
import { lockedPeriodGuard, postFromEvent } from "@/domain/business/accounting";
import { parseMoneyInput } from "@/lib/money";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t } from "@/i18n/business";

function todayJakarta(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function dueDateFromToday(days: number): string {
  const date = new Date(`${todayJakarta()}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function BusinessQuickForm({ workspaceId, kind }: { workspaceId: string; kind: "sale" | "expense" }) {
  const locale = useLocale();
  const router = useRouter();
  const query = useBusinessWorkspace(workspaceId);
  const save = useSaveBusinessDataset();
  const [amount, setAmount] = useState("");
  const [receiptName, setReceiptName] = useState("");
  const [error, setError] = useState("");
  const amountMinor = parseMoneyInput(amount, "IDR");
  const title = kind === "sale" ? t(locale, "quickSale") : t(locale, "recordExpense");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.data || amountMinor === null || amountMinor <= 0) {
      setError(locale === "id" ? "Masukkan nominal rupiah yang valid." : "Enter a valid whole-rupiah amount.");
      return;
    }
    const period = lockedPeriodGuard(todayJakarta(), query.data.workspace.profile.lockedThrough ?? null);
    if (!period.allowed) {
      setError(locale === "id" ? "Periode ini dikunci. Ubah tanggal atau buka periode di Pengaturan." : "This period is locked. Change the date or unlock it in Settings.");
      return;
    }
    const data = structuredClone(query.data.dataset);
    const rows = data.journalsByWorkspace[workspaceId] ?? [];
    const id = crypto.randomUUID();
    const journal = postFromEvent({ kind: kind === "sale" ? "cash_sale" : "cash_expense", id, date: todayJakarta(), amountMinor });
    if (kind === "expense" && receiptName) journal.receiptName = receiptName;
    rows.push(journal);
    data.journalsByWorkspace[workspaceId] = rows;
    try {
      await save.mutateAsync(data);
      router.push(`/biz/${workspaceId}`);
    } catch {
      setError(locale === "id" ? "Transaksi belum tersimpan. Coba lagi." : "Could not save this transaction. Try again.");
    }
  }

  return <Page width="focus" className="grid gap-5">
    <Link href={`/biz/${workspaceId}`} className="inline-flex min-h-control-md items-center gap-2 text-body-sm text-primary"><ArrowLeft className="size-icon-sm" aria-hidden="true" />{query.data?.workspace.name ?? t(locale, "brand")}</Link>
    <h1 className="text-h1 font-h1">{title}</h1>
    <Card><form onSubmit={(event) => void submit(event)} className="grid gap-5">
      <Input label={t(locale, "amount")} inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder={locale === "id" ? "Contoh: 125.000" : "Example: 125,000"} />
      {amountMinor !== null && amountMinor > 0 && <Money amountMinor={amountMinor} size="body-sm" className="text-muted" />}
      {kind === "expense" && <label className="grid min-w-0 gap-2 text-body-sm font-title">{locale === "id" ? "Nota (demo, nama berkas saja)" : "Receipt (demo, filename only)"}<input type="file" accept="image/*,application/pdf" onChange={(event) => setReceiptName(event.target.files?.[0]?.name ?? "")} className="min-h-control-md w-full min-w-0 rounded-control border border-border-input bg-surface px-3 py-2 text-body-sm" /><span className="text-caption text-muted">{locale === "id" ? "Berkas tidak disimpan atau diunggah." : "The file is not stored or uploaded."}</span></label>}
      {error && <p role="alert" className="text-body-sm text-danger">{error}</p>}
      <Button type="submit" loading={save.isPending}>{t(locale, "save")}</Button>
    </form></Card>
  </Page>;
}

export function BusinessInvoiceForm({ workspaceId }: { workspaceId: string }) {
  const locale = useLocale();
  const router = useRouter();
  const query = useBusinessWorkspace(workspaceId);
  const save = useSaveBusinessDataset();
  const [contact, setContact] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const amountMinor = parseMoneyInput(amount, "IDR");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.data || !contact.trim() || amountMinor === null || amountMinor <= 0) {
      setError(locale === "id" ? "Lengkapi nama pelanggan dan nominal." : "Enter the customer and amount.");
      return;
    }
    const data = structuredClone(query.data.dataset);
    const id = crypto.randomUUID();
    const date = todayJakarta();
    const invoice = { id, contactName: contact.trim(), issueDate: date, dueDate: dueDateFromToday(query.data.workspace.profile.defaultPaymentDays), totalMinor: amountMinor, paidMinor: 0, sent: false };
    data.invoicesByWorkspace[workspaceId] = [...(data.invoicesByWorkspace[workspaceId] ?? []), invoice];
    try {
      await save.mutateAsync(data);
      router.push(`/biz/${workspaceId}/sales`);
    } catch {
      setError(locale === "id" ? "Draf faktur belum tersimpan. Coba lagi." : "Could not save the invoice draft. Try again.");
    }
  }

  return <Page width="focus" className="grid gap-5">
    <Link href={`/biz/${workspaceId}/sales`} className="inline-flex min-h-control-md items-center gap-2 text-body-sm text-primary"><ArrowLeft className="size-icon-sm" aria-hidden="true" />{t(locale, "sales")}</Link>
    <h1 className="text-h1 font-h1">{t(locale, "salesNew")}</h1>
    <Card><form onSubmit={(event) => void submit(event)} className="grid gap-5">
      <Input label={t(locale, "contact")} value={contact} onChange={(event) => setContact(event.target.value)} maxLength={120} autoComplete="organization" />
      <Input label={t(locale, "amount")} inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder={locale === "id" ? "Contoh: 850.000" : "Example: 850,000"} />
      {amountMinor !== null && amountMinor > 0 && <p className="text-body-sm text-muted">{locale === "id" ? "Total faktur" : "Invoice total"}: <Money amountMinor={amountMinor} size="body-sm" /> · {t(locale, "estimate")}</p>}
      {error && <p role="alert" className="text-body-sm text-danger">{error}</p>}
      <Button type="submit" loading={save.isPending}>{t(locale, "save")}</Button>
    </form></Card>
  </Page>;
}

export function BusinessBillForm({ workspaceId }: { workspaceId: string }) {
  const locale = useLocale();
  const router = useRouter();
  const query = useBusinessWorkspace(workspaceId);
  const save = useSaveBusinessDataset();
  const [vendor, setVendor] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const amountMinor = parseMoneyInput(amount, "IDR");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.data || !vendor.trim() || amountMinor === null || amountMinor <= 0) {
      setError(locale === "id" ? "Lengkapi nama pemasok dan nominal." : "Enter the supplier and amount.");
      return;
    }
    const data = structuredClone(query.data.dataset);
    const id = crypto.randomUUID();
    const dueDate = dueDateFromToday(query.data.workspace.profile.defaultPaymentDays);
    const bill = { id, contactName: vendor.trim(), dueDate, totalMinor: amountMinor, paidMinor: 0 };
    data.billsByWorkspace[workspaceId] = [...(data.billsByWorkspace[workspaceId] ?? []), bill];
    data.journalsByWorkspace[workspaceId] = [...(data.journalsByWorkspace[workspaceId] ?? []), postFromEvent({ kind: "purchase_bill", id: `${id}:posted`, date: todayJakarta(), amountMinor })];
    try {
      await save.mutateAsync(data);
      router.push(`/biz/${workspaceId}/purchases`);
    } catch {
      setError(locale === "id" ? "Tagihan belum tersimpan. Coba lagi." : "Could not save this bill. Try again.");
    }
  }
  return <Page width="focus" className="grid gap-5"><Link href={`/biz/${workspaceId}/purchases`} className="inline-flex min-h-control-md items-center gap-2 text-body-sm text-primary"><ArrowLeft className="size-icon-sm" aria-hidden="true" />{t(locale, "purchases")}</Link><h1 className="text-h1 font-h1">{t(locale, "expenseNew")}</h1><Card><form className="grid gap-5" onSubmit={(event) => void submit(event)}><Input label={t(locale, "contact")} value={vendor} onChange={(event) => setVendor(event.target.value)} maxLength={120} autoComplete="organization" /><Input label={t(locale, "amount")} inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} />{amountMinor && amountMinor > 0 ? <p className="text-body-sm text-muted"><Money amountMinor={amountMinor} size="body-sm" /> · {t(locale, "payable")}</p> : null}{error && <p role="alert" className="text-body-sm text-danger">{error}</p>}<Button type="submit" loading={save.isPending}>{t(locale, "save")}</Button></form></Card></Page>;
}
