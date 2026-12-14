"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Page } from "@/components/layout/page";
import { Money } from "@/components/patterns/money";
import { useBusinessWorkspace, useSaveBusinessDataset } from "@/data/repositories/business-hooks";
import { lockedPeriodGuard, postFromEvent } from "@/domain/business/accounting";
import { formatMoney, parseMoneyInput } from "@/lib/money";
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

const rupiahInputFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

function formatRupiahInput(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits ? rupiahInputFormatter.format(BigInt(digits)) : "";
}

export function BusinessAmountInput({ value, onChange, locale, placeholder = "125.000", preview = true }: { value: string; onChange: (value: string) => void; locale: "id" | "en"; placeholder?: string; preview?: boolean }) {
  const amountMinor = parseMoneyInput(value, "IDR");
  return <div className="biz-amount-field"><Input label={t(locale, "amount")} inputMode="numeric" value={value} onChange={(event) => onChange(formatRupiahInput(event.target.value))} placeholder={placeholder} />{preview && amountMinor !== null && amountMinor > 0 && <p aria-live="polite" className="biz-amount-field__preview">{formatMoney(amountMinor, "IDR")}</p>}</div>;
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

  return <Page width="focus" className="biz-composer-page">
    <Card className="biz-composer-card"><form onSubmit={(event) => void submit(event)} className="grid gap-5">
      <BusinessAmountInput locale={locale} value={amount} onChange={setAmount} />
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

  return <Page width="focus" className="biz-composer-page">
    <Card className="biz-composer-card"><form onSubmit={(event) => void submit(event)} className="grid gap-5">
      <Input label={t(locale, "contact")} value={contact} onChange={(event) => setContact(event.target.value)} maxLength={120} autoComplete="organization" />
      <BusinessAmountInput locale={locale} value={amount} onChange={setAmount} placeholder="850.000" preview={false} />
      {amountMinor !== null && amountMinor > 0 && <p className="biz-composer-summary">{locale === "id" ? "Total faktur" : "Invoice total"}: <Money amountMinor={amountMinor} size="body-sm" /> · {t(locale, "estimate")}</p>}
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
  return <Page width="focus" className="biz-composer-page"><Card className="biz-composer-card"><form className="grid gap-5" onSubmit={(event) => void submit(event)}><Input label={t(locale, "contact")} value={vendor} onChange={(event) => setVendor(event.target.value)} maxLength={120} autoComplete="organization" /><BusinessAmountInput locale={locale} value={amount} onChange={setAmount} /><p className="biz-composer-summary">{amountMinor !== null && amountMinor > 0 ? <><Money amountMinor={amountMinor} size="body-sm" /> · {t(locale, "payable")}</> : (locale === "id" ? "Nominal dibayar ke pemasok" : "Amount payable to supplier")}</p>{error && <p role="alert" className="text-body-sm text-danger">{error}</p>}<Button type="submit" loading={save.isPending}>{t(locale, "save")}</Button></form></Card></Page>;
}
