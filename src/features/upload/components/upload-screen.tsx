"use client";
import { localizedText } from "@/i18n/inline";
import { useRef, useState, type ClipboardEvent, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Camera, FileSpreadsheet, Image as ImageIcon, Upload } from "lucide-react";
import { ActionCard } from "@/components/patterns/action-card";
import { PromoBanner } from "@/components/patterns/promo-banner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { Input } from "@/components/ui/input";
import { DateField } from "@/components/ui/date-field";
import { useRepositoryData } from "@/data/repositories/hooks";
import { jakartaDate } from "@/lib/dates";
import { translate } from "@/i18n/use-t";
import { LocalDocumentParser, MAX_UPLOAD_BYTES, type ColumnMapping, type ParseResult } from "../parser";
import { useImportDraftStore } from "../draft-store";
const t = (key: Parameters<typeof translate>[1]) => translate("id", key);
export function UploadScreen() {
  const query = useRepositoryData(), input = useRef<HTMLInputElement>(null), camera = useRef<HTMLInputElement>(null), gallery = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ParseResult | null>(null), [fileName, setFileName] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [receipt, setReceipt] = useState<{ merchant: string; date: string; amountMinor: string; currency: string; confidence: number } | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>();
  const setDraft = useImportDraftStore((s) => s.set);
  const parser = useRef(new LocalDocumentParser());
  const today = useState(() => jakartaDate())[0];
  async function parseFile(file?: File, chosen?: ColumnMapping) {
    if (!file) return;
    setFile(file);
    setError(""); setFileName(file.name); setReceipt(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined);
    if (file.size > (/\.pdf$/i.test(file.name) ? 15 * 1024 * 1024 : /\.(?:jpe?g|png|webp)$/i.test(file.name) ? 8 * 1024 * 1024 : MAX_UPLOAD_BYTES)) { setError(t("uploadTooLarge")); return; }
    setBusy(true);
    try {
      if (!query.data) throw new Error(t("assistantError"));
      if (process.env.NEXT_PUBLIC_REPOSITORY_MODE === "api" && /\.(?:pdf|jpe?g|png|webp)$/i.test(file.name)) {
        const form = new FormData(); form.set("file", file);
        const response = await fetch("/api/assistant/upload", { method: "POST", body: form });
        const payload = await response.json() as { kind?: string; fileName?: string; receipt?: { merchant: string | null; date: string | null; totalMinor: number | null; currency: string; confidence: number }; drafts?: Array<{ id: string; date: string; type: "income" | "expense"; amountMinor: number; merchant: string; categoryId: string | null; note: string; selected: boolean }>; reconciliation?: { reconciled: boolean }; statement?: { bankName: string; accountLast4: string | null }; error?: { code?: string } };
        if (!response.ok) throw new Error(payload.error?.code === "PDF_ENCRYPTED" ? localizedText("PDF terkunci atau berpassword. Buka kunci file lalu coba lagi.") : payload.error?.code === "UPLOAD_TOO_LARGE" ? t("uploadTooLarge") : payload.error?.code === "AI_UPLOAD_LIMIT" || payload.error?.code === "AI_UPLOAD_PLAN_LIMIT" ? "Kuota unggah Flowt AI tercapai. Lanjutkan dengan input manual atau lihat pilihan Premium." : payload.error?.code === "AI_INVALID_OUTPUT" || payload.error?.code === "AI_EMPTY_RESPONSE" ? localizedText("Flowt AI belum bisa membaca file ini. Kamu tetap bisa mencatat transaksi secara manual.") : t("uploadUnsupported"));
        if (payload.kind === "receipt" && payload.receipt) {
          setReceipt({ merchant: payload.receipt.merchant ?? "", date: payload.receipt.date ?? "", amountMinor: payload.receipt.totalMinor?.toString() ?? "", currency: payload.receipt.currency, confidence: payload.receipt.confidence });
          setFileName(payload.fileName ?? file.name);
          return;
        }
        if (payload.kind === "statement" && payload.drafts) {
          setDraft({ fileName: payload.fileName ?? file.name, isDemo: false, drafts: payload.drafts, requiresAccountSelection: true, warnings: [payload.reconciliation?.reconciled ? localizedText("Rekonsiliasi saldo sesuai.") : localizedText("Saldo awal + kredit − debit tidak sama dengan saldo akhir. Baris tidak dipilih otomatis.")], ...(previewUrl ? { previewUrl } : {}) });
          router.push("/add/review");
          return;
        }
      }
      const parsed = await parser.current.parse(file, { mapping: chosen, accounts: query.data.accounts, categories: query.data.categories, today, existing: query.data.transactions.map((tx) => ({ date: tx.date, amountMinor: tx.amountMinor, accountId: tx.accountId })) });
      if (parsed.needsMapping) { setResult(parsed); return; }
      setDraft({ fileName: file.name, isDemo: parsed.isDemo, drafts: parsed.drafts, warnings: [] });
      if (!parsed.drafts.length) throw new Error(parsed.warnings[0] ?? t("uploadNoRows"));
      router.push("/add/review");
    } catch (e) { setError(e instanceof Error ? e.message : t("uploadUnsupported")); }
    finally { setBusy(false); }
  }
  function handleDrop(event: DragEvent<HTMLDivElement>) { event.preventDefault(); void parseFile(event.dataTransfer.files[0]); }
  function handlePaste(event: ClipboardEvent<HTMLDivElement>) { const file = event.clipboardData?.files[0]; if (file) { event.preventDefault(); void parseFile(file); } }
  const columns = result?.columns ?? [];
  const mappingReady = Boolean(mapping.date && mapping.description && (mapping.amount || mapping.debit || mapping.credit));
  return <section className="mx-auto grid w-full max-w-2xl gap-4 p-4 sm:p-6">
    <PromoBanner title={t("uploadPromoTitle")} description={t("uploadPromoDescription")} href="/help#shortcuts" actionLabel={t("uploadCheckNow")} />
    <div className="grid gap-3">
      <ActionCard title={t("uploadFile")} description={t("uploadFileHint")} icon={<FileSpreadsheet />} onClick={() => input.current?.click()} />
      <div className="grid gap-3 sm:grid-cols-2"><ActionCard title={t("uploadCamera")} description={t("uploadCameraHint")} icon={<Camera />} onClick={() => camera.current?.click()} /><ActionCard title={t("uploadGallery")} description={t("uploadGalleryHint")} icon={<ImageIcon />} onClick={() => gallery.current?.click()} /></div>
    </div>
    <input ref={input} hidden type="file" accept=".pdf,.xlsx,.xls,.csv" onChange={(e) => void parseFile(e.target.files?.[0])} />
    <input ref={camera} hidden type="file" accept="image/*" capture="environment" onChange={(e) => void parseFile(e.target.files?.[0])} />
    <input ref={gallery} hidden type="file" accept="image/*" onChange={(e) => void parseFile(e.target.files?.[0])} />
    <div data-testid="upload-dropzone" onDrop={handleDrop} onDragOver={(e) => e.preventDefault()} onPaste={handlePaste} tabIndex={0} className="grid min-h-36 place-items-center rounded-card border-2 border-dashed border-line bg-surface p-4 text-center focus-visible:outline-2 focus-visible:outline-focus">
      <div className="grid justify-items-center gap-2"><span className="grid size-11 place-items-center rounded-full bg-surface-tint text-primary"><Upload aria-hidden="true" /></span><p className="text-title font-title text-ink">{t("uploadPasteTitle")}</p><p className="text-caption text-muted">{fileName}</p></div>
    </div>
    <p className="text-caption text-muted">{t("uploadPrivacy")}</p>
    {receipt && <Card className="grid gap-3"><h2 className="text-title font-title">{localizedText("Periksa hasil baca struk" )}</h2><p className="text-caption text-muted">{localizedText("Keyakinan model: " )}{Math.round(receipt.confidence * 100)}{localizedText("%. Mata uang: " )}{receipt.currency}{localizedText(". Pastikan tanggal dan nominal terisi dengan benar." )}</p>{previewUrl && <Image src={previewUrl} alt={localizedText("Pratinjau struk")} width={640} height={480} unoptimized className="max-h-56 w-auto rounded-control object-contain" />}<Input label={t("assistantDescription")} value={receipt.merchant} onChange={(e) => setReceipt({ ...receipt, merchant: e.target.value })} /><DateField label={t("assistantDate")} value={receipt.date} onChange={(e) => setReceipt({ ...receipt, date: e.target.value })} /><Input label={t("assistantAmount")} type="number" min="1" value={receipt.amountMinor} onChange={(e) => setReceipt({ ...receipt, amountMinor: e.target.value })} /><Button disabled={!receipt.date || !Number(receipt.amountMinor) || receipt.currency === "OTHER"} onClick={() => { if (!query.data || !receipt) return; const draft = { id: crypto.randomUUID(), date: receipt.date, type: "expense" as const, amountMinor: Number(receipt.amountMinor), merchant: receipt.merchant, categoryId: null, note: localizedText("Dibaca dari struk"), selected: true }; setDraft({ fileName, isDemo: false, drafts: [draft], warnings: [receipt.confidence < 0.7 ? localizedText("Hasil baca kurang yakin. Periksa detail sebelum impor.") : localizedText("Periksa transaksi sebelum menyimpan.")], ...(previewUrl ? { previewUrl } : {}) }); router.push("/add/review"); }}>{localizedText("Tinjau transaksi" )}</Button></Card>}
    {busy && <p role="status" className="text-body-sm text-muted">{t("uploadParsing")}</p>}
    {error && <p role="alert" className="text-body-sm text-danger">{error}</p>}
    {result?.needsMapping && <Card className="grid gap-4"><h2 className="text-title font-title">{t("uploadMapping")}</h2><div className="grid gap-3 sm:grid-cols-2"><SelectField label={t("uploadMapDate")} value={mapping.date ?? ""} onChange={(e) => setMapping({ ...mapping, date: e.target.value })}><option value="">{localizedText("Pilih kolom" )}</option>{columns.map((c) => <option key={c}>{c}</option>)}</SelectField><SelectField label={t("uploadMapDescription")} value={mapping.description ?? ""} onChange={(e) => setMapping({ ...mapping, description: e.target.value })}><option value="">{localizedText("Pilih kolom" )}</option>{columns.map((c) => <option key={c}>{c}</option>)}</SelectField><SelectField label={t("uploadMapAmount")} value={mapping.amount ?? ""} onChange={(e) => setMapping({ ...mapping, amount: e.target.value, debit: undefined, credit: undefined })}><option value="">{localizedText("Gunakan debit/kredit" )}</option>{columns.map((c) => <option key={c}>{c}</option>)}</SelectField><SelectField label={t("uploadMapDebit")} value={mapping.debit ?? ""} onChange={(e) => setMapping({ ...mapping, debit: e.target.value, amount: undefined })}><option value="">{localizedText("Opsional" )}</option>{columns.map((c) => <option key={c}>{c}</option>)}</SelectField><SelectField label={t("uploadMapCredit")} value={mapping.credit ?? ""} onChange={(e) => setMapping({ ...mapping, credit: e.target.value, amount: undefined })}><option value="">{localizedText("Opsional" )}</option>{columns.map((c) => <option key={c}>{c}</option>)}</SelectField></div><h3 className="font-title">{t("uploadPreview")}</h3>{result.rows?.map((row, i) => <p key={i} className="truncate text-caption text-muted">{Object.values(row).join(" · ")}</p>)}<Button disabled={!mappingReady || busy || !file} onClick={() => void parseFile(file ?? undefined, mapping)}>{t("uploadReview")}</Button></Card>}
  </section>;
}
