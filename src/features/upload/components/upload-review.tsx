"use client";
import { localizedText } from "@/i18n/inline";
import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/ui/select-field";
import { DateField } from "@/components/ui/date-field";
import { Money } from "@/components/patterns/money";
import { useRepositoryData, useImportTransactions, useUndoImport } from "@/data/repositories/hooks";
import { useImportDraftStore, markImportDuplicates } from "../draft-store";
import { transactionDraftToForm, type TransactionDraft } from "../parser";
import { toast } from "@/components/ui/toast";
import { translate } from "@/i18n/use-t";
import { canUsePlanFeature, getImportUsage } from "@/domain/plan";
import { jakartaDate } from "@/lib/dates";
const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate("id", key, values);
export function UploadReview() {
  const router = useRouter(), query = useRepositoryData(), importer = useImportTransactions(), undo = useUndoImport();
  const stored = useImportDraftStore((s) => s);
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const accountId = selectedAccountId || (!stored.requiresAccountSelection ? query.data?.accounts[0]?.id ?? "" : "");
  const [edits, setEdits] = useState<Record<string, Partial<TransactionDraft>>>({});
  const existing = query.data?.transactions.map((tx) => ({ date: tx.date, amountMinor: tx.amountMinor, accountId: tx.accountId, type: tx.type === "transfer" ? undefined : tx.type, merchant: tx.merchant })) ?? [];
  const drafts = markImportDuplicates(stored.drafts, accountId, existing).map((row) => ({ ...row, ...edits[row.id], duplicate: row.duplicate, selected: edits[row.id]?.selected ?? row.selected }));
  const [savedBatch, setSavedBatch] = useState("");
  const batchId = useRef<string | null>(null);
  if (!stored.drafts.length) return <main className="mx-auto grid min-h-dvh max-w-lg place-items-center p-4"><Card className="grid justify-items-center gap-3 text-center"><h1 className="text-h2 font-h2">{t("uploadNoRows")}</h1><Button asChild><Link href="/add?tab=upload">{t("uploadReview")}</Link></Button></Card></main>;
  const picked = drafts.filter((item) => item.selected);
  function update(index: number, change: Partial<TransactionDraft>) { const id = drafts[index]?.id; if (id) setEdits((rows) => ({ ...rows, [id]: { ...rows[id], ...change } })); }
  async function save() {
    if (!accountId || picked.length === 0) return;
    const importCount = getImportUsage(query.data?.transactions ?? [], jakartaDate().slice(0, 7));
    if (!canUsePlanFeature(query.data?.profile.plan, "monthlyImports", importCount)) {
      router.push("/premium?from=import");
      return;
    }
    batchId.current ??= crypto.randomUUID();
    try {
      await importer.mutateAsync({ batchId: batchId.current, inputs: picked.map((draft) => transactionDraftToForm(draft, accountId)) });
      setSavedBatch(batchId.current);
      toast.success(t("uploadSavedToast", { count: picked.length }), { action: { label: t("uploadUndo"), onClick: () => { void undo.mutateAsync(batchId.current!); } } });
      stored.clear();
      router.push("/transactions?importBatchId=" + encodeURIComponent(batchId.current!));
    } catch { toast.error(t("assistantError")); }
  }
  const expenses = picked.filter((row) => row.type === "expense").reduce((sum, row) => sum + row.amountMinor, 0);
  const incomes = picked.filter((row) => row.type === "income").reduce((sum, row) => sum + row.amountMinor, 0);
  return <main className="mx-auto grid w-full max-w-3xl gap-4 p-4 pb-8 sm:p-6">
    <header className="flex items-center justify-between"><Link href="/add?tab=upload" className="grid size-11 place-items-center rounded-full text-primary" aria-label={t("assistantBack")}><ArrowLeft /></Link><h1 className="text-h2 font-h2 text-ink">{t("uploadReview")}</h1><span className="size-11" /></header>
    <Card className="grid gap-2"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-title font-title">{stored.fileName}</h2></div><p className="text-body-sm">{t("uploadSummary", { count: picked.length })}</p><p className="text-caption text-muted">{t("uploadReviewReminder")}</p>{stored.warnings.map((warning) => <p key={warning} role="alert" className="text-body-sm text-warning">{warning}</p>)}{stored.previewUrl && <Image src={stored.previewUrl} alt={localizedText("Pratinjau struk yang diunggah")} width={640} height={480} unoptimized className="max-h-64 w-auto rounded-control object-contain" />}<div className="flex gap-4 text-body-sm"><span>{t("reportIncome")}: <Money amountMinor={incomes} /></span><span>{t("reportExpense")}: <Money amountMinor={expenses} /></span></div></Card>
    <SelectField label={t("uploadAccountRequired")} value={accountId} onChange={(e) => setSelectedAccountId(e.target.value)}><option value="">{localizedText("Pilih akun" )}</option>{query.data?.accounts.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>)}</SelectField>
    <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => setEdits(Object.fromEntries(drafts.map((draft) => [draft.id, { ...edits[draft.id], selected: true }]))) }>{localizedText("Pilih semua" )}</Button><Button variant="outline" size="sm" onClick={() => setEdits(Object.fromEntries(drafts.map((draft) => [draft.id, { ...edits[draft.id], selected: false }]))) }>{localizedText("Pilih tidak sama sekali" )}</Button></div>
    <ul className="grid gap-3">{drafts.map((draft, index) => <li key={draft.id}><Card className="grid gap-3">
      <div className="flex items-center justify-between gap-3"><label className="flex min-h-11 items-center gap-2 text-body-sm"><input type="checkbox" checked={draft.selected} onChange={(e) => update(index, { selected: e.target.checked })} aria-label={t("uploadSelectRow", { number: index + 1 })} />{draft.selected && <Check size={16} aria-hidden="true" />}{draft.duplicate && <span className="text-warning">{t("uploadDuplicate")}</span>}</label><span className="text-caption text-muted">{draft.type === "income" ? t("transactionIncome") : t("transactionExpense")}</span></div>
      <div className="grid gap-3 sm:grid-cols-2"><DateField label={t("assistantDate")} value={draft.date} onChange={(e) => update(index, { date: e.target.value })} /><Input label={t("assistantAmount")} type="number" min="1" value={draft.amountMinor} onChange={(e) => update(index, { amountMinor: Number(e.target.value) })} /><SelectField label={t("uploadType")} value={draft.type} onChange={(e) => update(index, { type: e.target.value as "income" | "expense" })}><option value="expense">{t("transactionExpense")}</option><option value="income">{t("transactionIncome")}</option></SelectField><SelectField label={t("assistantCategory")} value={draft.categoryId ?? ""} onChange={(e) => update(index, { categoryId: e.target.value || null })}><option value="">{localizedText("Tanpa kategori" )}</option>{query.data?.categories.filter((c) => c.kind === draft.type).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</SelectField><Input className="sm:col-span-2" label={t("assistantDescription")} value={draft.merchant} onChange={(e) => update(index, { merchant: e.target.value })} /></div>
    </Card></li>)}</ul>
    {savedBatch && <p role="status">{t("uploadSavedToast", { count: picked.length })}</p>}
    <Button fullWidth disabled={!accountId || picked.length === 0 || importer.isPending} loading={importer.isPending} onClick={() => void save()}>{t("uploadSaveCount", { count: picked.length })}</Button>
  </main>;
}
