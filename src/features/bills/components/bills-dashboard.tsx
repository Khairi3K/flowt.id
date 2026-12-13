"use client";
import { localizedText } from "@/i18n/inline";
import { categoryName } from "@/i18n/category-names";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock, Plus } from "lucide-react";
import { useMutateAppData, useRepositoryData } from "@/data/repositories/hooks";
import { billFormSchema, type BillFormValues } from "@/domain/schemas";
import { billsByStatus } from "@/domain/bills";
import type { Bill, BillRecurrence } from "@/domain/types";
import { jakartaDate, formatLocalDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select-field";
import { DateField } from "@/components/ui/date-field";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { AmountInput } from "@/components/patterns/amount-input";
import { EmptyState } from "@/components/patterns/empty-state";
import { translate } from "@/i18n/use-t";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);
const titles = { overdue: t("billOverdue"), today: t("billToday"), soon: t("billSoon"), upcoming: t("billUpcoming"), paid: t("billPaid") } as const;
const recurrenceLabels: Record<BillRecurrence, string> = { once: t("billOnce"), weekly: t("billWeekly"), monthly: t("billMonthly"), yearly: t("billYearly") };

export function BillsDashboard() {
  const query = useRepositoryData(); const mutate = useMutateAppData(); const today = jakartaDate();
  const [open, setOpen] = useState(false); const [editing, setEditing] = useState<Bill | null>(null);
  const form = useForm<BillFormValues>({ resolver: zodResolver(billFormSchema), defaultValues: { name: "", amountMinor: 0, currency: "IDR", dueDate: today, recurrence: "monthly", categoryId: "exp-utilities", accountId: "", reminderDaysBefore: 3 } });
  const data = query.data;
  const groups = useMemo(() => data ? billsByStatus(data, today) : null, [data, today]);
  function create() { setEditing(null); form.reset({ name: "", amountMinor: 0, currency: data?.accounts[0]?.currency ?? "IDR", dueDate: today, recurrence: "monthly", categoryId: data?.categories.find((c) => c.id === "exp-utilities")?.id ?? data?.categories.find((c) => c.kind === "expense")?.id ?? "", accountId: data?.accounts[0]?.id ?? "", reminderDaysBefore: 3 }); setOpen(true); }
  function edit(bill: Bill) { setEditing(bill); form.reset({ name: bill.name, amountMinor: bill.amountMinor, currency: bill.currency, dueDate: bill.dueDate, recurrence: bill.recurrence, categoryId: bill.categoryId, accountId: bill.accountId, reminderDaysBefore: bill.reminderDaysBefore }); setOpen(true); }
  async function save(values: BillFormValues) {
    const account = data?.accounts.find((item) => item.id === values.accountId); if (!account) return;
    const dateChanged = editing?.dueDate !== values.dueDate;
    const bill: Bill = { id: editing?.id ?? crypto.randomUUID(), ...values, currency: account.currency, anchorDay: dateChanged ? Number(values.dueDate.slice(8, 10)) : editing?.anchorDay ?? Number(values.dueDate.slice(8, 10)), anchorMonth: dateChanged ? Number(values.dueDate.slice(5, 7)) - 1 : editing?.anchorMonth ?? Number(values.dueDate.slice(5, 7)) - 1 };
    await mutate.mutateAsync((current) => ({ ...current, bills: editing ? current.bills.map((item) => item.id === bill.id ? bill : item) : [...current.bills, bill] })); setOpen(false);
  }
  async function remove(billId: string) { if (!window.confirm(t("billDeleteConfirm"))) return; await mutate.mutateAsync((current) => ({ ...current, bills: current.bills.filter((bill) => bill.id !== billId) })); }
  if (query.isPending) return <main className="mx-auto max-w-4xl p-4"><div className="h-48 flowt-skeleton rounded-card bg-surface" /></main>;
  if (!data || !groups) return <main className="mx-auto max-w-4xl p-4"><p role="alert">{localizedText("Tagihan belum bisa dimuat." )}</p></main>;
  return <main className="mx-auto grid max-w-4xl gap-4 p-4 pb-24 lg:pb-8">
    <header className="grid min-w-0 gap-3 sm:flex sm:items-start sm:justify-between"><div className="min-w-0"><p className="text-caption text-muted">{t("reportSummary")}</p><h1 className="text-h1 font-title">{t("reportBills")}</h1><p className="mt-1 text-body-sm text-muted">{t("billsSubtitle")}</p></div><Button className="justify-self-start" onClick={create}><Plus size={18} />{t("billAdd")}</Button></header>
    {!data.bills.length ? <Card><EmptyState title={t("billEmpty")} description={t("billEmptyHint")} actionLabel={t("billAdd")} onAction={create} /></Card> : <div className="grid gap-4">{(Object.keys(titles) as (keyof typeof titles)[]).map((status) => groups[status].length > 0 && <section key={status} className="grid gap-2"><h2 className="text-h2 font-title">{titles[status]} <span className="text-body-sm text-muted">({groups[status].length})</span></h2>{groups[status].map((bill) => <Card key={bill.id} className="flex min-w-0 flex-wrap items-center gap-3"><CalendarClock className="text-primary shrink-0" size={20} /><div className="min-w-0 flex-1"><Link href={`/bills/${bill.id}`} className="font-title text-ink inline-flex min-h-control-sm items-center underline-offset-2 hover:underline">{bill.name}</Link><p className="text-body-sm text-muted">{formatLocalDate(bill.dueDate, "d MMM yyyy")} · {recurrenceLabels[bill.recurrence]}</p><p className="text-caption text-muted">{data.accounts.find((item) => item.id === bill.accountId)?.name ?? t("accountDeleted")}</p></div><strong className="shrink-0 tabular-nums">{formatMoney(bill.amountMinor, bill.currency)}</strong><div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:flex sm:w-auto">{status !== "paid" && <Link href={`/add?billId=${encodeURIComponent(bill.id)}`} className="col-span-2 inline-flex min-h-control-md min-w-0 items-center justify-center rounded-control bg-primary px-4 text-body-sm font-title text-on-primary sm:col-span-1 sm:flex-none">{t("billPay")}</Link>}<Button variant="outline" onClick={() => edit(bill)}>{t("billEdit")}</Button><Button variant="ghost" onClick={() => remove(bill.id)}>{t("billDelete")}</Button></div></Card>)}</section>)}</div>}
    <ResponsiveDialog open={open} onOpenChange={setOpen} title={editing ? t("billEdit") : t("billAdd")} description={t("billPaymentStatusHint")}>
      <form onSubmit={form.handleSubmit(save)} className="grid gap-4"><Input label={t("billName")} {...form.register("name")} /><Controller control={form.control} name="amountMinor" render={({ field }) => <AmountInput label={t("billAmount")} valueMinor={field.value} onValueChange={field.onChange} />} />
        <DateField label={t("billDueDate")} allowFuture {...form.register("dueDate")} />
        <SelectField label={t("billRepeat")} defaultValue={form.getValues("recurrence")} {...form.register("recurrence")}>{Object.entries(recurrenceLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</SelectField>
        <SelectField label={t("billCategory")} defaultValue={form.getValues("categoryId")} {...form.register("categoryId")}>{data.categories.filter((item) => item.kind === "expense").map((item) => <option key={item.id} value={item.id}>{categoryName(item.id, item.name)}</option>)}</SelectField>
        <SelectField label={t("billDefaultAccount")} defaultValue={form.getValues("accountId")} {...form.register("accountId", { onChange: (event) => { const account = data.accounts.find((item) => item.id === event.target.value); if (account) form.setValue("currency", account.currency); } })}>{data.accounts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</SelectField>
        <SelectField label={t("billReminder")} defaultValue={String(form.getValues("reminderDaysBefore"))} {...form.register("reminderDaysBefore", { valueAsNumber: true })}>{[0, 1, 2, 3, 7, 14, 30].map((day) => <option key={day} value={day}>{day === 0 ? t("billTodayReminder") : `${day} hari`}</option>)}</SelectField>
        {form.formState.errors.name && <p role="alert" className="text-body-sm text-danger">{form.formState.errors.name.message}</p>}
        <div className="grid grid-cols-2 gap-3"><Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("billCancel")}</Button><Button type="submit" loading={mutate.isPending}>{t("billSave")}</Button></div>
      </form>
    </ResponsiveDialog>
  </main>;
}
