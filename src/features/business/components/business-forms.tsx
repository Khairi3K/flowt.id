"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Page } from "@/components/layout/page";
import { Money } from "@/components/patterns/money";
import { useBusinessWorkspace, useSaveBusinessDataset } from "@/data/repositories/business-hooks";
import { lockedPeriodGuard, postFromEvent } from "@/domain/business/accounting";
import { formatMoney, parseMoneyInput } from "@/lib/money";
import { formatLocalDate } from "@/lib/dates";
import { useLocale } from "@/i18n/use-locale";
import { translateBusiness as t } from "@/i18n/business";
import { businessHomeCopy } from "@/i18n/business-home";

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

export function BusinessAmountInput({ value, onChange, locale, placeholder = "125.000", preview = true, display = "standard" }: { value: string; onChange: (value: string) => void; locale: "id" | "en"; placeholder?: string; preview?: boolean; display?: "standard" | "hero" }) {
  const amountMinor = parseMoneyInput(value, "IDR");
  const inputId = useId();
  if (display === "hero") {
    const copy = businessHomeCopy[locale];
    const pressKey = (key: string) => {
      navigator.vibrate?.(6);
      const digits = value.replace(/\D/g, "");
      if (key === "clear") onChange("");
      else if (key === "delete") onChange(formatRupiahInput(digits.slice(0, -1)));
      else if (digits.length < 15) onChange(formatRupiahInput(`${digits}${key}`));
    };
    return <div className="biz-amount-field biz-amount-field--hero"><label htmlFor={inputId}>{t(locale, "amount")}</label><div className="biz-money-input"><span aria-hidden="true">Rp</span><input id={inputId} aria-label={t(locale, "amount")} inputMode="none" autoFocus value={value} onChange={(event) => onChange(formatRupiahInput(event.target.value))} placeholder={placeholder} /></div><div className="biz-amount-keypad" role="group" aria-label={copy.keypad}>{["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "delete"].map((key) => <button key={key} type="button" aria-label={key === "clear" ? copy.clearAmount : key === "delete" ? copy.deleteDigit : key} onClick={() => pressKey(key)}>{key === "clear" ? "C" : key === "delete" ? "⌫" : key}</button>)}</div></div>;
  }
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
  const defaultAccount = query.data?.dataset.accountsByWorkspace[workspaceId]?.find((account) => account.code === "1-1000");
  const today = todayJakarta();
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
      navigator.vibrate?.(6);
      const savedLabel = kind === "sale"
        ? locale === "id" ? `Penjualan ${formatMoney(amountMinor, "IDR")} tersimpan di ${defaultAccount?.name ?? "Kas utama"}.` : `Sale ${formatMoney(amountMinor, "IDR")} saved to ${defaultAccount?.name ?? "Main cash"}.`
        : locale === "id" ? `Biaya ${formatMoney(amountMinor, "IDR")} tersimpan.` : `Expense ${formatMoney(amountMinor, "IDR")} saved.`;
      window.sessionStorage.setItem("flowt:biz:save-notice", JSON.stringify({ message: savedLabel, journalId: id }));
      router.push(`/biz/${workspaceId}`);
    } catch {
      setError(locale === "id" ? "Transaksi belum tersimpan. Coba lagi." : "Could not save this transaction. Try again.");
    }
  }

  return <Page width="focus" className="biz-composer-page biz-composer-page--money">
    <form onSubmit={(event) => void submit(event)} className="biz-composer-form">
      <BusinessAmountInput locale={locale} value={amount} onChange={setAmount} display="hero" />
      <div className="biz-composer-defaults"><span>{locale === "id" ? (kind === "sale" ? "Masuk ke" : "Keluar dari") : (kind === "sale" ? "To account" : "From account")}<strong>{defaultAccount?.name ?? (locale === "id" ? "Kas utama" : "Main cash")}</strong></span><span>{locale === "id" ? "Tanggal" : "Date"}<strong>{formatLocalDate(today, "d MMM yyyy", locale)}</strong></span></div>
      {kind === "expense" && <label className="grid min-w-0 gap-2 text-body-sm font-title">{locale === "id" ? "Lampiran (nama berkas saja)" : "Attachment (filename only)"}<input type="file" accept="image/*,application/pdf" onChange={(event) => setReceiptName(event.target.files?.[0]?.name ?? "")} className="min-h-control-md w-full min-w-0 rounded-control border border-border-input bg-surface px-3 py-2 text-body-sm" /><span className="text-caption text-muted">{locale === "id" ? "Berkas tidak disimpan atau diunggah." : "The file is not stored or uploaded."}</span></label>}
      {error && <p role="alert" className="text-body-sm text-danger">{error}</p>}
      <div className="biz-composer-actions"><Button type="submit" disabled={!query.data || amountMinor === null || amountMinor <= 0 || save.isPending} loading={save.isPending}>{locale === "id" ? (kind === "sale" ? "Simpan penjualan" : "Simpan biaya") : (kind === "sale" ? "Save sale" : "Save expense")}</Button></div>
    </form>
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

  return <Page width="focus" className="biz-composer-page biz-composer-page--money"><form onSubmit={(event) => void submit(event)} className="biz-composer-form"><BusinessAmountInput locale={locale} value={amount} onChange={setAmount} placeholder="850.000" preview={false} display="hero" /><Input label={t(locale, "contact")} value={contact} onChange={(event) => setContact(event.target.value)} maxLength={120} autoComplete="organization" />{amountMinor !== null && amountMinor > 0 && <p className="biz-composer-summary">{locale === "id" ? "Total faktur" : "Invoice total"}: <Money amountMinor={amountMinor} size="body-sm" /></p>}{error && <p role="alert" className="text-body-sm text-danger">{error}</p>}<div className="biz-composer-actions"><Button type="submit" disabled={!query.data || !contact.trim() || amountMinor === null || amountMinor <= 0 || save.isPending} loading={save.isPending}>{locale === "id" ? "Terbitkan faktur" : "Issue invoice"}</Button></div></form></Page>;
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
  return <Page width="focus" className="biz-composer-page biz-composer-page--money"><form className="biz-composer-form" onSubmit={(event) => void submit(event)}><BusinessAmountInput locale={locale} value={amount} onChange={setAmount} display="hero" /><Input label={t(locale, "contact")} value={vendor} onChange={(event) => setVendor(event.target.value)} maxLength={120} autoComplete="organization" /><p className="biz-composer-summary">{amountMinor !== null && amountMinor > 0 ? <><Money amountMinor={amountMinor} size="body-sm" /> · {t(locale, "payable")}</> : (locale === "id" ? "Nominal dibayar ke pemasok" : "Amount payable to supplier")}</p>{error && <p role="alert" className="text-body-sm text-danger">{error}</p>}<div className="biz-composer-actions"><Button type="submit" disabled={!query.data || !vendor.trim() || amountMinor === null || amountMinor <= 0 || save.isPending} loading={save.isPending}>{locale === "id" ? "Simpan tagihan" : "Save bill"}</Button></div></form></Page>;
}
