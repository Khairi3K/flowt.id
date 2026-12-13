"use client";
import { localizedText } from "@/i18n/inline";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { AppData, Transaction, TransactionType } from "@/domain/types";
import { manualTransactionSchema, type ManualTransactionForm } from "@/domain/schemas";
import { useMutateAppData, useSaveManualTransaction, useUpdateTransaction } from "@/data/repositories/hooks";
import { queryKeys } from "@/data/repositories/query-keys";
import { formatLocalDate } from "@/lib/dates";
import { AmountInput } from "@/components/patterns/amount-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select-field";
import { DateField } from "@/components/ui/date-field";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { translate } from "@/i18n/use-t";
import { formatMoney } from "@/lib/money";
import { isBillPaidForDueDate } from "@/domain/bills";
import { useManualDraftStore } from "@/features/transactions/manual-draft-store";
import { categoryGroup } from "@/data/seed/categories";
import { categoryName } from "@/i18n/category-names";

const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate("id", key, values);

const types: { value: TransactionType; labelKey: Parameters<typeof translate>[1] }[] = [
  { value: "expense", labelKey: "transactionExpense" },
  { value: "income", labelKey: "transactionIncome" },
  { value: "transfer", labelKey: "transactionTransfer" },
];

export function ManualTransactionForm({ data, today, transaction, relatedFee, onSaved, onCancel, embedded = false }: { data: AppData; today: string; transaction?: Transaction; relatedFee?: Transaction; onSaved?: () => void; onCancel?: () => void; embedded?: boolean }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const saveTransaction = useSaveManualTransaction();
  const updateTransaction = useUpdateTransaction();
  const mutateData = useMutateAppData();
  const assistantDraft = useManualDraftStore((state) => state.draft);
  const assistantServerDraftId = useManualDraftStore((state) => state.serverDraftId);
  const [assistantDraftApplied, setAssistantDraftApplied] = useState(false);
  const [serverDraftId, setServerDraftId] = useState<string | null>(null);
  const categoriesFor = (type: "expense" | "income") => data.categories.filter((category) => category.kind === type);
  const defaultCategory = categoriesFor("expense")[0]?.id ?? "";
  const prefilledBill = !transaction ? data.bills.find((bill) => bill.id === searchParams.get("billId")) : undefined;
  const initialValues: ManualTransactionForm = transaction?.type === "transfer"
    ? { type: "transfer", amountMinor: transaction.amountMinor, fromAccountId: transaction.fromAccountId ?? transaction.accountId, toAccountId: transaction.toAccountId ?? "", feeAmountMinor: relatedFee?.amountMinor ?? 0, date: transaction.date, note: transaction.note }
    : transaction
      ? { type: transaction.type, amountMinor: transaction.amountMinor, accountId: transaction.accountId, categoryId: transaction.categoryId ?? "", merchant: transaction.merchant, ...(transaction.type === "expense" ? { billId: transaction.billId ?? "" } : {}), date: transaction.date, note: transaction.note }
      : assistantDraft ?? (prefilledBill
        ? { type: "expense", amountMinor: prefilledBill.amountMinor, accountId: prefilledBill.accountId, categoryId: prefilledBill.categoryId, merchant: prefilledBill.name, billId: prefilledBill.id, date: today, note: "" }
        : { type: "expense", amountMinor: 0, accountId: data.accounts[0]?.id ?? "", categoryId: defaultCategory, merchant: "", billId: "", date: today, note: "" });
  const form = useForm<ManualTransactionForm>({
    resolver: zodResolver(manualTransactionSchema),
    mode: "onChange",
    defaultValues: initialValues,
  });
  useEffect(() => {
    if (!transaction && assistantDraft) {
      form.reset(assistantDraft);
      queueMicrotask(() => { setAssistantDraftApplied(true); setServerDraftId(assistantServerDraftId); });
      useManualDraftStore.getState().clear();
    }
  }, [assistantDraft, assistantServerDraftId, form, transaction]);
  const type = useWatch({ control: form.control, name: "type" });
  const merchantValue = useWatch({ control: form.control, name: "merchant" });
  const recentCategories = [...new Set(data.transactions.filter((item) => !item.ownerFlow && !item.movedToWorkspaceId && item.type === type && item.categoryId).toSorted((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)).map((item) => item.categoryId!))].slice(0, 6);
  const suggestedCategoryId = type === "expense" && merchantValue.trim() ? data.transactions.filter((item) => !item.ownerFlow && !item.movedToWorkspaceId && item.type === "expense" && item.categoryId && item.merchant.trim().toLocaleLowerCase() === merchantValue.trim().toLocaleLowerCase()).toSorted((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))[0]?.categoryId : null;
  const suggestedCategory = suggestedCategoryId ? categoriesFor("expense").find((item) => item.id === suggestedCategoryId) : undefined;
  async function createCategory(name: string, icon: string, colorGroup: "food" | "transport" | "homeBills" | "shopping" | "healthEducation" | "lifestyle" | "familySocial" | "finance" | "other" | "income") {
    const id = crypto.randomUUID();
    await mutateData.mutateAsync((current) => ({ ...current, categories: [...current.categories, { id, name, kind: type === "income" ? "income" : "expense", icon, colorGroup: type === "income" ? "income" : colorGroup }] }));
    return id;
  }
  const fromAccountId = useWatch({ control: form.control, name: "fromAccountId" });
  const toAccountId = useWatch({ control: form.control, name: "toAccountId" });
  const selectedAccountId = useWatch({ control: form.control, name: "accountId" });
  const selectedBillId = useWatch({ control: form.control, name: "billId" });
  const selectedCategoryId = useWatch({ control: form.control, name: "categoryId" });
  const selectedDate = useWatch({ control: form.control, name: "date" });
  const accountId = type === "transfer" ? fromAccountId : selectedAccountId;
  const account = data.accounts.find((item) => item.id === accountId);
  const currency = account?.currency ?? "IDR";
  const availableBills = data.bills.filter((bill) => !isBillPaidForDueDate(bill, data.transactions) || bill.id === transaction?.billId);
  const error = form.formState.errors.root?.server?.message;
  const errors = form.formState.errors as Record<string, { message?: string } | undefined>;
  const toAccount = type === "transfer" ? data.accounts.find((item) => item.id === toAccountId) : undefined;
  const currencyMismatch = Boolean(type === "transfer" && toAccount && toAccount.currency !== currency);

  function changeType(nextType: TransactionType) {
    const common = { amountMinor: 0, date: today, note: "" };
    if (nextType === "transfer") {
      form.reset({
        type: "transfer", ...common,
        fromAccountId: data.accounts[0]?.id ?? "",
        toAccountId: data.accounts[1]?.id ?? data.accounts[0]?.id ?? "",
        feeAmountMinor: 0,
      });
    } else {
      form.reset({
        type: nextType, ...common,
        accountId: data.accounts[0]?.id ?? "",
        categoryId: categoriesFor(nextType)[0]?.id ?? "",
        merchant: "",
        ...(nextType === "expense" ? { billId: "" } : {}),
      });
    }
  }

  async function onSubmit(values: ManualTransactionForm) {
    try {
      let thresholdNotice: { message: string; month: string } | null = null;
      let result: Awaited<ReturnType<typeof saveTransaction.mutateAsync>> | undefined;
      if (serverDraftId && process.env.NEXT_PUBLIC_REPOSITORY_MODE === "api") {
        const path = `/api/assistant/drafts/${encodeURIComponent(serverDraftId)}`;
        const edited = await fetch(path, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
        if (!edited.ok) throw new Error(localizedText("Perubahan draf tidak dapat disimpan. Muat ulang lalu coba lagi."));
        const confirmed = await fetch(`${path}/confirm`, { method: "POST" });
        if (!confirmed.ok) throw new Error(localizedText("Draf tidak dapat dikonfirmasi. Muat ulang lalu coba lagi."));
        await queryClient.invalidateQueries({ queryKey: queryKeys.data() });
      } else result = transaction
        ? await updateTransaction.mutateAsync({ id: transaction.id, input: values })
      : await saveTransaction.mutateAsync(assistantDraftApplied ? { input: values, source: "assistant" } : values);
      const crossing = result?.thresholdCrossings?.toSorted((a, b) => b.threshold - a.threshold)[0];
      if (crossing) {
        const budgetName = crossing.categoryId
          ? data.categories.find((category) => category.id === crossing.categoryId)?.name ?? t("budgetUncategorized")
          : t("budgetTitle");
        const amount = crossing.threshold === 100
          ? formatMoney(Math.max(0, crossing.spentMinor - crossing.limitMinor))
          : formatMoney(Math.max(0, crossing.limitMinor - crossing.spentMinor));
        thresholdNotice = { month: crossing.month, message: t("budgetThresholdToast", { name: budgetName, threshold: crossing.threshold, amount }) };
      }
      if (!thresholdNotice) toast.success(transaction ? localizedText("Perubahan transaksi disimpan.") : localizedText("Transaksi berhasil disimpan."));
      if (onSaved) onSaved();
      else {
        if (thresholdNotice) sessionStorage.setItem("flowt:budget-warning", JSON.stringify(thresholdNotice));
        router.back();
      }
    } catch (submitError) {
      form.setError("root.server", {
        type: "server",
        message: submitError instanceof Error ? submitError.message : localizedText("Transaksi belum bisa disimpan."),
      });
    }
  }

  if (data.accounts.length === 0) {
    return (
      <section className="grid min-h-dvh place-items-center p-4">
        <div className="grid max-w-sm justify-items-center gap-3 rounded-card bg-surface p-6 text-center shadow-card">
          <h1 className="text-h2 font-h2 text-ink">{localizedText("Tambah akun dulu" )}</h1>
          <p className="text-body-sm text-muted">{localizedText("Transaksi perlu akun untuk menghitung saldo." )}</p>
          <Button asChild><Link href="/accounts/new?returnTo=%2Fadd">{localizedText("Tambah akun" )}</Link></Button>
        </div>
      </section>
    );
  }

  return (
    <div className={embedded ? "w-full" : "min-h-dvh w-full bg-canvas"}>
      {!embedded && <header className="bg-primary text-on-primary px-4 pb-8 pt-3 sm:mx-auto sm:max-w-2xl sm:rounded-b-card sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link href="/home" className="inline-flex min-h-11 items-center rounded-row px-3 font-title text-on-primary focus-visible:outline-on-primary focus-visible:outline-2">{t("transactionBackHome")}</Link>
          <h1 className="text-title font-title">{transaction ? t("transactionEditTitle") : t("transactionAddTitle")}</h1>
          <span aria-hidden="true" className="size-11" />
        </div>
      </header>}
      <form id={embedded ? "manual-transaction-form" : undefined} onSubmit={form.handleSubmit(onSubmit)} noValidate className={embedded ? "manual-transaction-form manual-transaction-form--sticky grid gap-4" : "relative mx-auto -mt-4 grid w-full max-w-2xl gap-5 rounded-t-panel bg-surface px-4 pb-8 pt-5 shadow-card sm:rounded-panel sm:p-6"}>
        {!transaction && <div role="group" aria-label={t("addTransactionTabs")} className="grid grid-cols-3 gap-2 rounded-control bg-canvas p-1">
          {types.map(({ value, labelKey }) => (
            <button
              key={value}
              type="button"
              aria-pressed={type === value}
              onClick={() => changeType(value)}
              className={`min-h-control-md rounded-control px-2 text-body-sm font-title focus-visible:outline-focus focus-visible:outline-2 ${type === value ? "bg-primary text-on-primary" : "text-muted hover:bg-surface"}`}
            >
              {t(labelKey)}
            </button>
          ))}
        </div>}
        {transaction && <p className="text-body-sm text-muted">{t("transactionImmutableType")}</p>}

        <Controller
          control={form.control}
          name="amountMinor"
          render={({ field }) => (
            <div>
              <AmountInput label={t("transactionAmount")} currency={currency} valueMinor={field.value} onValueChange={field.onChange} disabled={Boolean(selectedBillId)} error={errors.amountMinor?.message} />
            </div>
          )}
        />

        {type === "transfer" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label={t("transactionFromAccount")} error={errors.fromAccountId?.message} {...form.register("fromAccountId")} value={fromAccountId}>
              <option value="">{t("transactionChooseFromAccount")}</option>
              {data.accounts.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.currency})</option>)}
            </SelectField>
            <SelectField label={t("transactionToAccount")} error={errors.toAccountId?.message} {...form.register("toAccountId")} value={toAccountId}>
              <option value="">{t("transactionChooseToAccount")}</option>
              {data.accounts.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.currency})</option>)}
            </SelectField>
            {errors.toAccountId?.message && <p role="alert" className="text-body-sm text-danger sm:col-span-2">{errors.toAccountId.message}</p>}
            {currencyMismatch && <p role="alert" className="text-body-sm text-danger sm:col-span-2">{t("transactionCurrencyTransferUnavailable")}</p>}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label={t("transactionAccount")} error={errors.accountId?.message} {...form.register("accountId", {
              onChange: (event) => {
                const selected = data.accounts.find((item) => item.id === event.target.value);
                const bill = selectedBillId ? data.bills.find((item) => item.id === selectedBillId) : undefined;
                if (bill && bill.accountId !== selected?.id) form.setValue("billId", "", { shouldValidate: true });
              },
            })} value={selectedAccountId}>
              <option value="">{t("transactionChooseAccount")}</option>
              {data.accounts.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.currency})</option>)}
            </SelectField>
            <SelectField label={t("transactionCategory")} error={errors.categoryId?.message} recentValues={recentCategories} onCreateOption={createCategory} {...form.register("categoryId")} value={selectedCategoryId}>
              <option value="">{t("transactionChooseCategory")}</option>
              {categoriesFor(type).map((category) => <option key={category.id} value={category.id} data-icon={category.icon} data-kind={category.kind} data-group={categoryGroup(category.id) ?? "other"}>{categoryName(category.id, category.name)}</option>)}
            </SelectField>
            <Input
              label={type === "income" ? t("transactionIncomeSource") : t("transactionMerchant")}
              placeholder={type === "income" ? t("transactionExampleFreelance") : t("transactionExampleMerchant")}
              autoComplete="off"
              error={errors.merchant?.message}
              {...form.register("merchant")}
            />
            {suggestedCategory && suggestedCategory.id !== selectedCategoryId && <button type="button" onClick={() => form.setValue("categoryId", suggestedCategory.id, { shouldDirty: true, shouldValidate: true })} className="-mt-3 min-h-11 w-fit text-left text-body-sm font-title text-primary underline-offset-2 hover:underline">{t("categorySuggestionUse", { category: categoryName(suggestedCategory.id, suggestedCategory.name), merchant: merchantValue.trim() })}</button>}
            {type === "expense" && availableBills.length > 0 && (
              <SelectField label={t("transactionBillOptional")} {...form.register("billId", {
                onChange: (event) => {
                  const bill = data.bills.find((item) => item.id === event.target.value);
                  if (bill) {
                    form.setValue("accountId", bill.accountId, { shouldValidate: true });
                    form.setValue("amountMinor", bill.amountMinor, { shouldValidate: true });
                    form.setValue("categoryId", data.categories.find((item) => item.id === "exp-utilities")?.id ?? "", { shouldValidate: true });
                    form.setValue("merchant", bill.name, { shouldValidate: true });
                  }
                },
              })} value={selectedBillId}>
                <option value="">{t("transactionNoBill")}</option>
                {availableBills.map((bill) => <option key={bill.id} value={bill.id}>{bill.name} · {formatLocalDate(bill.dueDate, "d MMM")} · {bill.currency}</option>)}
              </SelectField>
            )}
          </div>
        )}

        {type === "transfer" && (
          <Controller
            control={form.control}
            name="feeAmountMinor"
            render={({ field }) => (
              <div>
              <AmountInput label={t("transactionAdminFeeOptional")} currency={currency} valueMinor={field.value} onValueChange={field.onChange} error={errors.feeAmountMinor?.message} />
              </div>
            )}
          />
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <DateField label={t("transactionDate")} error={form.formState.errors.date?.message} {...form.register("date")} value={selectedDate} />
          <Textarea label={t("transactionNoteOptional")} placeholder={t("transactionAddNote")} rows={2} error={form.formState.errors.note?.message} {...form.register("note")} />
        </div>
        {error && <p role="alert" className="text-body-sm text-danger">{error}</p>}
        <div className={embedded ? "transaction-sticky-actions" : "grid grid-cols-2 gap-3"}>
          <Button type="button" variant="outline" onClick={() => onCancel ? onCancel() : router.back()}>{t("commonCancel")}</Button>
          <Button type="submit" form={embedded ? "manual-transaction-form" : undefined} loading={saveTransaction.isPending || updateTransaction.isPending} disabled={!form.formState.isValid || currencyMismatch}>{transaction ? t("transactionSaveChanges") : t("transactionSave")}</Button>
        </div>
        {type !== "transfer" && !account && <p className="text-caption text-danger">{t("transactionChooseAccountCurrency")}</p>}
        {type === "transfer" && fromAccountId && toAccountId && <p className="sr-only">{localizedText("Akun transfer harus memakai mata uang yang sama." )}</p>}
      </form>
      {account && <p className="text-caption text-muted text-center">{t("transactionAmountDateHelp", { currency, date: formatLocalDate(today, "d MMMM yyyy") })}</p>}
    </div>
  );
}
