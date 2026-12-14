"use client";
import { localizedText } from "@/i18n/inline";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, Fragment, type FormEvent, type KeyboardEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowUp, Camera, ChartNoAxesCombined, Copy, Ellipsis, FileUp, Image as ImageIcon, Plus, Square, X, ReceiptText, WalletCards, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { IconButton } from "@/components/ui/icon-button";
import { toast } from "@/components/ui/toast";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { Money } from "@/components/patterns/money";
import { CategoryIcon } from "@/components/patterns/category-icon";
import { ChatMessage } from "@/components/patterns/chat-message";
import { ListGroup } from "@/components/patterns/list-group";
import { TransactionRow } from "@/features/transactions/components/transaction-row";
import { useDeleteTransaction, useMutateAppData, useRepositoryData, useSaveBudget, useSaveManualTransaction, useUserSettings } from "@/data/repositories/hooks";
import { useAssistantQuota, useConsumeAssistantQuota, useConversations, useRemoveConversation, useRenameConversation, useSaveConversation, assistantQuotaLimit } from "../hooks";
import { queryKeys } from "@/data/repositories/query-keys";
import { useAssistantClient } from "../provider";
import type { Account, Category, Transaction } from "@/domain/types";
import type { AssistantMessage, AssistantPart, ConversationRecord } from "../types";
import { ModelPicker } from "./model-picker";
import { resolveFlowtModel, type FlowtModelId } from "../models";
import { useManualDraftStore } from "@/features/transactions/manual-draft-store";
import { formatLocalDate, jakartaDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { translate } from "@/i18n/use-t";
import { useUiStore } from "@/stores/ui-store";
import { accountBalance } from "@/domain/balances";
import { canUsePlanFeature } from "@/domain/plan";
import { FlowPattern } from "@/components/illustrations/flow-pattern";
import { Logo } from "@/components/layout/logo";

const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate("id", key, values);
const suggestions = [
  ["assistantSuggestionTransaction", "assistantPromptTransaction"],
  ["assistantSuggestionHistory", "assistantPromptHistory"],
  ["assistantSuggestionSavings", "assistantPromptSavings"],
  ["assistantSuggestionBudget", "assistantPromptBudget"],
  ["assistantSuggestionBills", "assistantPromptBills"],
  ["assistantSuggestionGoals", "assistantPromptGoals"],
] as const;
const assistantCapabilities = [
  { icon: ReceiptText, title: "assistantCapabilityTransaction", hint: "assistantCapabilityTransactionHint", prompt: "assistantPromptTransaction" },
  { icon: ChartNoAxesCombined, title: "assistantCapabilityExpenses", hint: "assistantCapabilityExpensesHint", prompt: "assistantPromptHistory" },
  { icon: WalletCards, title: "assistantCapabilityBudget", hint: "assistantCapabilityBudgetHint", prompt: "assistantPromptBudget" },
  { icon: Target, title: "assistantCapabilitySavings", hint: "assistantCapabilitySavingsHint", prompt: "assistantPromptSavings" },
] as const;
const uuid = () => crypto.randomUUID();
function TextContent({ text }: { text: string }) {
  return <p className="whitespace-pre-wrap break-words text-body">{text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>)}</p>;
}
function CardPart({ part, accounts, categories, onSave, onEdit, onCancel, onUndo }: { part: AssistantPart; accounts: readonly Account[]; categories: readonly Category[]; onSave?: () => void; onEdit?: () => void; onCancel?: () => void; onUndo?: () => void }) {
  if (part.type === "draft") {
    const p = part.payload; const saved = part.status === "saved";
    return <Card className="grid gap-3">
      {part.kind === "transaction" && categories.find((item) => item.id === String(p.categoryId ?? "")) && <CategoryIcon category={categories.find((item) => item.id === String(p.categoryId ?? ""))!} size="sm" />}
      <h3 className="text-title font-title text-ink">{saved ? t("assistantSaved") : part.kind === "budget" ? t("assistantBudgetDraft") : part.kind === "bill" ? t("reportBills") : t("assistantTransactionDraft")}</h3>
      {part.kind === "transaction" ? <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-body-sm"><dt>{t("assistantAmount")}</dt><dd className="font-title tabular-nums">{formatMoney(Number(p.amountMinor ?? 0))}</dd><dt>{t("assistantAccount")}</dt><dd>{p.type === "transfer" ? `${accounts.find((account) => account.id === String(p.accountId ?? p.fromAccountId ?? ""))?.name ?? t("accountDeleted")} → ${accounts.find((account) => account.id === String(p.toAccountId ?? ""))?.name ?? t("accountDeleted")}` : accounts.find((account) => account.id === String(p.accountId ?? ""))?.name ?? t("accountDeleted")}</dd><dt>{t("assistantCategory")}</dt><dd>{categories.find((category) => category.id === String(p.categoryId ?? ""))?.name ?? t("budgetUncategorized")}</dd><dt>{t("assistantDate")}</dt><dd>{p.date ? formatLocalDate(String(p.date), "d MMM yyyy") : "—"}</dd>{p.merchant !== undefined && <><dt>{t("assistantDescription")}</dt><dd>{String(p.merchant)}</dd></>}</dl> : part.kind === "bill" ? <p>{String(p.name ?? "")} · {p.dueDate ? formatLocalDate(String(p.dueDate), "d MMM yyyy") : "—"} · {formatMoney(Number(p.amountMinor ?? 0))}</p> : part.kind === "goal_contribution" ? <p>{localizedText("Setoran " )}{formatMoney(Number(p.amountMinor ?? 0))} · {p.date ? formatLocalDate(String(p.date), "d MMM yyyy") : "—"}</p> : <p>{categories.find((category) => category.id === String(p.categoryId))?.name ?? t("assistantTotalBudget")} · {formatMoney(Number(p.amountMinor ?? 0))}</p>}
      {p.amountWarning === true && <p className="text-body-sm text-warning-ink">{localizedText("Cek nominalnya sebelum menyimpan." )}</p>}
      {p.dateWarning === true && <p className="text-body-sm text-warning-ink">{localizedText("Tanggalnya perlu diperiksa." )}</p>}
      {saved && part.kind === "bill" ? <p role="status">{t("assistantSaved")}</p> : saved && p.savedId ? <div className="flex items-center justify-between gap-2"><Link href={"/transactions/" + String(p.savedId)} className="min-h-11 text-primary underline">{t("assistantViewSaved")}</Link><Button variant="outline" size="sm" onClick={onUndo}>{t("assistantUndo")}</Button></div> : saved ? <p role="status">{t("assistantSaved")}</p> : <div className="grid grid-cols-3 gap-2"><Button size="sm" onClick={onSave}>{t("assistantSave")}</Button><Button size="sm" variant="outline" onClick={onEdit}>{t("assistantEdit")}</Button><Button size="sm" variant="ghost" onClick={onCancel}>{t("assistantCancel")}</Button></div>}
    </Card>;
  }
  if (part.type !== "data") return null;
  const p = part.payload;
  if (part.kind === "transactions") {
    const rows = p.transactions as Transaction[] ?? [];
    const filterParams = new URLSearchParams(Object.entries((p.filters ?? {}) as Record<string, string | undefined>).filter((entry): entry is [string, string] => Boolean(entry[1]))).toString();
    return <Card className="grid min-w-0 gap-2"><h3 className="font-title">{t("assistantRecentTransactions")}</h3>{rows.length ? <ListGroup className="w-full min-w-0">{rows.slice(0, 5).map((row) => <TransactionRow key={row.id} transaction={row} accounts={accounts} categories={categories} />)}</ListGroup> : <p className="text-body-sm text-muted">{t("assistantNoResults")}</p>}<Link href={filterParams ? "/transactions?" + filterParams : "/transactions"} className="min-h-11 text-primary underline">{t("assistantViewAll")}</Link></Card>;
  }
  if (part.kind === "bills") {
    const rows = p.bills as Array<{ id: string; name: string; dueDate: string; amountMinor: number; currency: string }> ?? [];
    return <Card className="grid gap-2"><h3 className="font-title">{t("assistantBillsReady")}</h3>{rows.length ? rows.slice(0, 5).map((row) => <Link key={row.id} href={"/bills/" + row.id} className="flex min-h-11 items-center justify-between gap-3 border-b border-line py-2 text-body-sm"><span className="min-w-0 truncate">{row.name}{" \u00b7 "}{formatLocalDate(row.dueDate, "d MMM yyyy")}</span><Money amountMinor={row.amountMinor} currency={row.currency as never} size="body-sm" /></Link>) : <p className="text-body-sm text-muted">{t("assistantNoResults")}</p>}</Card>;
  }
  if (part.kind === "goals") {
    const rows = p.goals as Array<{ id: string; name: string; targetAmountMinor: number; currency: string }> ?? [];
    return <Card className="grid gap-2"><h3 className="font-title">{t("assistantGoalsReady")}</h3>{rows.length ? rows.slice(0, 5).map((row) => <Link key={row.id} href="/targets" className="flex min-h-11 items-center justify-between gap-3 border-b border-line py-2 text-body-sm"><span className="min-w-0 truncate">{row.name}</span><Money amountMinor={row.targetAmountMinor} currency={row.currency as never} size="body-sm" /></Link>) : <p className="text-body-sm text-muted">{t("assistantNoResults")}</p>}</Card>;
  }
  if (part.kind === "simulation") { const scenarios = p.scenarios as number[] | undefined; return <Card className="grid gap-2"><h3 className="font-title">{t("assistantSavingsSimulation")}</h3><p>{t("assistantTarget")}: {formatMoney(Number(p.targetAmountMinor))}</p><p>{t("assistantMonthsNeeded")}: {Number(p.months)}</p>{scenarios && <div className="grid gap-2 border-t border-line pt-2 text-body-sm"><p>{t("assistantScenarioSlow")}: {scenarios[0]} {t("assistantScenarioMonths")}</p><p>{t("assistantScenarioFast")}: {scenarios[1]} {t("assistantScenarioMonths")}</p></div>}</Card>; }
  const summary = p as { incomeMinor?: number; expenseMinor?: number; netMinor?: number; expenseByCategory?: Array<{ name: string; amountMinor: number }> };
  return <Card className="grid gap-2"><h3 className="font-title">{t("assistantPeriodSummary")}</h3><p className="flex items-center justify-between gap-2">{t("reportIncome")}: <Money amountMinor={summary.incomeMinor ?? 0} tone="income" showSign /></p><p className="flex items-center justify-between gap-2">{t("reportExpense")}: <Money amountMinor={summary.expenseMinor ?? 0} tone="expense" /></p><p className="flex items-center justify-between gap-2">{t("assistantNet")}: <Money amountMinor={summary.netMinor ?? 0} showSign /></p>{summary.expenseByCategory?.slice(0, 3).map((c) => <p key={c.name} className="flex items-center justify-between gap-2 text-body-sm"><span>{c.name}</span><Money amountMinor={c.amountMinor} size="body-sm" /></p>)}</Card>;
}
export function AssistantChat({ embedded = false }: { embedded?: boolean }) {
  const router = useRouter(), search = useSearchParams(), client = useAssistantClient();
  const queryClient = useQueryClient();
  const dataQuery = useRepositoryData(), conversations = useConversations(), saveConversation = useSaveConversation(), removeConversation = useRemoveConversation(), renameConversation = useRenameConversation(), settings = useUserSettings();
  const saveTransaction = useSaveManualTransaction(), saveBudget = useSaveBudget(), deleteTransaction = useDeleteTransaction(), mutateData = useMutateAppData();
  const [today, setToday] = useState(() => jakartaDate());
  const quota = useAssistantQuota(today);
  const consumeQuota = useConsumeAssistantQuota(today);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [conversationId, setConversationId] = useState(uuid);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [attachmentOpen, setAttachmentOpen] = useState(false);
  const [activeConversation, setActiveConversation] = useState<ConversationRecord | null>(null);
  const defaultModelId = useUiStore((state) => state.assistantModelId);
  const setDefaultModelId = useUiStore((state) => state.setAssistantModelId);
  const [selectedModelId, setSelectedModelId] = useState<FlowtModelId>(defaultModelId as FlowtModelId);
  const [announcement, setAnnouncement] = useState("");
  const [online, setOnline] = useState(true), [showLatest, setShowLatest] = useState(false);
  const listRef = useRef<HTMLDivElement>(null), inputRef = useRef<HTMLTextAreaElement>(null), menuRef = useRef<HTMLDivElement>(null), menuTriggerRef = useRef<HTMLButtonElement>(null), controller = useRef<AbortController | null>(null), promptSent = useRef(false), atBottom = useRef(true);
  const premium = canUsePlanFeature(dataQuery.data?.profile.plan, "advancedModels");
  const requestedModel = resolveFlowtModel(selectedModelId);
  const activeModel = !premium && requestedModel.tier === "premium" ? resolveFlowtModel("flowt-4-5") : requestedModel;
  const remaining = premium || activeModel.id !== "flowt-4-5" ? Number.POSITIVE_INFINITY : Math.max(0, assistantQuotaLimit - (quota.data ?? 0));
  const assistantName = dataQuery.data?.profile.name.trim().replace(/^(?:kak|ibu|bapak|pak|bu)\s+/i, "").split(/\s+/)[0] ?? "";
  useEffect(() => { const timer = window.setInterval(() => setToday(jakartaDate()), 60_000); return () => window.clearInterval(timer); }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const outside = (event: PointerEvent) => { if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false); };
    const escape = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") { setMenuOpen(false); menuTriggerRef.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [menuOpen]);
  useEffect(() => {
    const viewport = window.visualViewport;
    const updateHeight = () => document.documentElement.style.setProperty("--chat-viewport-height", `${viewport?.height ?? window.innerHeight}px`);
    const updateNetwork = () => setOnline(navigator.onLine);
    updateHeight(); updateNetwork();
    viewport?.addEventListener("resize", updateHeight); viewport?.addEventListener("scroll", updateHeight);
    window.addEventListener("online", updateNetwork); window.addEventListener("offline", updateNetwork);
    return () => { viewport?.removeEventListener("resize", updateHeight); viewport?.removeEventListener("scroll", updateHeight); window.removeEventListener("online", updateNetwork); window.removeEventListener("offline", updateNetwork); document.documentElement.style.removeProperty("--chat-viewport-height"); };
  }, []);
  const persist = useCallback((items: AssistantMessage[], id: string) => {
    const first = items.find((m) => m.role === "user")?.content ?? t("assistantNewChat");
    void saveConversation.mutateAsync({ id, title: first.slice(0, 40), messages: items, createdAt: items[0]?.createdAt ?? new Date().toISOString(), updatedAt: new Date().toISOString(), modelId: activeModel.id });
  }, [saveConversation, activeModel.id]);
  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || busy || (remaining <= 0 && !premium) || !dataQuery.data) return;
    if (process.env.NEXT_PUBLIC_REPOSITORY_MODE !== "api") {
      const count = await consumeQuota.mutateAsync();
      if (count === null) return;
    }
    const now = new Date().toISOString();
    const user: AssistantMessage = { id: uuid(), role: "user", content: text, parts: [{ type: "text", text }], status: "done", createdAt: now };
    const assistant: AssistantMessage = { id: uuid(), role: "assistant", content: "", parts: [], status: "streaming", createdAt: now };
    const base = [...messages, user, assistant]; setMessages(base); setInput(""); setBusy(true);
    const abort = new AbortController(); controller.current = abort;
    let answer = "";
    try {
      for await (const event of client.send({ conversationId, messages: [...messages, user], context: { data: dataQuery.data, today }, signal: abort.signal, modelId: activeModel.id, locale: settings.data?.locale ?? "id" })) {
        if (abort.signal.aborted) break;
        if (event.type === "text-delta") { answer += event.text; setMessages((current) => current.map((m) => m.id === assistant.id ? { ...m, content: answer, parts: [{ type: "text", text: answer }] } : m)); }
        else if (event.type === "card") { setMessages((current) => current.map((m) => m.id === assistant.id ? { ...m, parts: [...m.parts, event.part] } : m)); }
        else if (event.type === "error") { setMessages((current) => current.map((m) => m.id === assistant.id ? { ...m, status: "error", content: event.message, parts: [{ type: "text" as const, text: event.message }] } : m)); }
        else if (event.type === "done") { setAnnouncement(t("assistantReplyDone")); void queryClient.invalidateQueries({ queryKey: ["assistant-quota", today] }); void queryClient.invalidateQueries({ queryKey: queryKeys.data() }); }
      }
      setMessages((current) => { const next = current.map((m) => m.id === assistant.id ? { ...m, status: abort.signal.aborted ? "done" as const : m.status === "error" ? "error" as const : "done" as const } : m); persist(next, conversationId); return next; });
    } catch {
      setMessages((current) => { const next = current.map((m) => m.id === assistant.id ? abort.signal.aborted ? { ...m, status: "done" as const } : { ...m, status: "error" as const, content: t("assistantError"), parts: [{ type: "text" as const, text: t("assistantError") }] } : m); persist(next, conversationId); return next; });
    } finally { setBusy(false); controller.current = null; inputRef.current?.focus(); }
  }, [busy, remaining, premium, activeModel.id, dataQuery.data, messages, client, conversationId, today, persist, queryClient, consumeQuota, settings.data?.locale]);
  useEffect(() => { if (!listRef.current || !atBottom.current) return; listRef.current.scrollTop = listRef.current.scrollHeight; setShowLatest(false); }, [messages]);
  useEffect(() => {
    const prompt = search.get("prompt");
    if (prompt && dataQuery.data && !busy && !promptSent.current) { promptSent.current = true; setInput(prompt); router.replace(embedded ? "/add?tab=ai" : "/assistant", { scroll: false }); void send(prompt); }
  }, [search, send, router, embedded, dataQuery.data, busy]);
  function submit(event: FormEvent) { event.preventDefault(); void send(input); }
  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) { if (event.key === "Enter" && !event.shiftKey && window.matchMedia("(pointer: fine)").matches) { event.preventDefault(); void send(input); } }
  function newChat() { controller.current?.abort(); setMessages([]); setConversationId(uuid()); setSelectedModelId(premium ? defaultModelId as FlowtModelId : "flowt-4-5"); setActiveConversation(null); setHistoryOpen(false); setMenuOpen(false); }
  function openConversation(conversation: ConversationRecord) { setMessages(conversation.messages); setConversationId(conversation.id); setSelectedModelId(premium ? resolveFlowtModel(conversation.modelId).id : "flowt-4-5"); setActiveConversation(conversation); setHistoryOpen(false); setMenuOpen(false); }
  function selectModel(id: FlowtModelId) { setSelectedModelId(id); setDefaultModelId(id); if (activeConversation) { const notice: AssistantMessage = { id: uuid(), role: "assistant", content: t("assistantModelSwitched", { model: resolveFlowtModel(id).label }), parts: [], status: "done", createdAt: new Date().toISOString() }; setMessages((current) => { const messages = [...current, notice]; void saveConversation.mutateAsync({ ...activeConversation, modelId: id, messages, updatedAt: notice.createdAt }); return messages; }); } }
  async function saveDraft(messageId: string, partIndex: number, part: AssistantPart) {
    if (part.type !== "draft") return;
    if (part.payload.serverDraftId) {
      const response = await fetch(`/api/assistant/drafts/${encodeURIComponent(String(part.payload.serverDraftId))}/confirm`, { method: "POST" });
      if (!response.ok) { toast.error(localizedText("Draf tidak dapat disimpan. Muat ulang data lalu coba lagi.")); return; }
      const result = await response.json() as { resultId: string };
      updatePart(messageId, partIndex, { ...part, status: "saved", payload: { ...part.payload, ...(part.kind === "transaction" ? { savedId: result.resultId } : {}) } });
      await queryClient.invalidateQueries({ queryKey: queryKeys.data() });
      return;
    }
    if (part.kind === "transaction") {
      const p = part.payload; const type = String(p.type);
      if (!p.amountMinor || !p.accountId || (type !== "transfer" && !p.categoryId)) return;
      const values = type === "transfer" ? { type: "transfer" as const, amountMinor: Number(p.amountMinor), fromAccountId: String(p.accountId), toAccountId: String(p.toAccountId ?? ""), feeAmountMinor: 0, date: String(p.date), note: String(p.note ?? "") } : { type: type as "income" | "expense", amountMinor: Number(p.amountMinor), accountId: String(p.accountId), categoryId: String(p.categoryId), merchant: String(p.merchant ?? ""), date: String(p.date), note: String(p.note ?? "") };
      const result = await saveTransaction.mutateAsync({ input: values, source: "assistant" });
      const id = result.data.transactions.at(-1)?.id;
      updatePart(messageId, partIndex, { ...part, status: "saved", payload: { ...p, savedId: id } });
      if (result.thresholdCrossings.length) toast.info(t("budgetThresholdNotice"));
    } else if (part.kind === "budget") {
      await saveBudget.mutateAsync({ budget: { id: "assistant-budget-" + String(part.payload.month) + "-" + String(part.payload.categoryId ?? "total"), month: String(part.payload.month), categoryId: (part.payload.categoryId ?? null) as string | null, limitMinor: Number(part.payload.amountMinor), currency: "IDR" }, raiseTotal: true });
      updatePart(messageId, partIndex, { ...part, status: "saved" });
    } else if (part.kind === "bill" && dataQuery.data) {
      const account = dataQuery.data.accounts.find((item) => item.id === String(part.payload.accountId ?? "")) ?? dataQuery.data.accounts[0];
      if (!account) return;
      const dueDate = String(part.payload.dueDate);
      const bill = { id: uuid(), name: String(part.payload.name), amountMinor: Number(part.payload.amountMinor), dueDate, currency: account.currency, accountId: account.id, recurrence: String(part.payload.recurrence ?? "once") as "once" | "weekly" | "monthly" | "yearly", categoryId: String(part.payload.categoryId ?? "exp-utilities"), reminderDaysBefore: Number(part.payload.reminderDaysBefore ?? 3), anchorDay: Number(dueDate.slice(8, 10)), anchorMonth: Number(dueDate.slice(5, 7)) - 1 };
      await mutateData.mutateAsync((current) => ({ ...current, bills: [...current.bills, bill] }));
      updatePart(messageId, partIndex, { ...part, status: "saved" });
    }
  }
  function updatePart(messageId: string, index: number, part: AssistantPart) {
    setMessages((current) => { const next = current.map((m) => m.id === messageId ? { ...m, parts: m.parts.map((p, i) => i === index ? part : p) } : m); persist(next, conversationId); return next; });
  }
  async function rejectDraft(part: AssistantPart) {
    if (part.type === "draft" && part.payload.serverDraftId) await fetch(`/api/assistant/drafts/${encodeURIComponent(String(part.payload.serverDraftId))}/reject`, { method: "POST" });
  }
  function editDraft(part: AssistantPart) {
    if (part.type !== "draft" || part.kind !== "transaction") return;
    const p = part.payload, type = String(p.type);
    const form = type === "transfer" ? { type: "transfer" as const, amountMinor: Number(p.amountMinor ?? 0), fromAccountId: String(p.accountId ?? ""), toAccountId: String(p.toAccountId ?? ""), feeAmountMinor: Number(p.feeAmountMinor ?? 0), date: String(p.date ?? today), note: String(p.note ?? "") } : { type: type as "income" | "expense", amountMinor: Number(p.amountMinor ?? 0), accountId: String(p.accountId ?? ""), categoryId: String(p.categoryId ?? ""), merchant: String(p.merchant ?? ""), date: String(p.date ?? today), note: String(p.note ?? "") };
    useManualDraftStore.getState().setDraft(form, typeof p.serverDraftId === "string" ? p.serverDraftId : undefined); router.push("/add?tab=manual");
  }
  useEffect(() => { const element = inputRef.current; if (!element) return; element.style.height = "auto"; element.style.height = `${Math.min(element.scrollHeight, 120)}px`; }, [input]);
  const pageClass = embedded ? "assistant-page--embedded flex w-full flex-col" : "assistant-page--full assistant-page--desktop w-full bg-canvas";
  return <section data-ai-mode="mock" className={pageClass}>
    <header className="assistant-header relative flex min-h-16 shrink-0 items-center gap-3 overflow-hidden px-3 py-2 assistant-header-safe text-on-primary">
      <FlowPattern className="assistant-header__pattern" />
      <Link href={embedded ? "/home" : "/home"} aria-label={t("assistantBack")} className="grid size-11 shrink-0 place-items-center rounded-control hover:bg-surface-muted"><ArrowLeft aria-hidden="true" /></Link>
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-control bg-white/10 text-on-primary"><Logo tone="light" className="size-5" alt="" /></span>
      <div className="min-w-0 flex-1"><h1 className="text-title font-title leading-tight">Flowt AI</h1><p role="status" className="text-caption text-on-primary/85">{activeModel.label}{!online && <span> · {t("assistantOffline")}</span>}</p></div>
      <div ref={menuRef} className="relative"><button ref={menuTriggerRef} type="button" aria-label={t("assistantMenu")} aria-expanded={menuOpen} aria-haspopup="menu" onClick={() => setMenuOpen((open) => !open)} className="grid size-11 place-items-center rounded-control hover:bg-white/10"><Ellipsis aria-hidden="true" /></button>{menuOpen && <div role="menu" className="absolute right-0 z-20 grid w-48 gap-1 rounded-control border border-line bg-surface p-2 text-ink shadow-popover"><button role="menuitem" className="min-h-11 text-left" onClick={newChat}>{t("assistantNewChat")}</button><button role="menuitem" className="min-h-11 text-left" onClick={() => { setHistoryOpen(true); setMenuOpen(false); }}>{t("assistantHistory")}</button><button role="menuitem" className="min-h-11 text-left" onClick={() => { if (activeConversation) void removeConversation.mutateAsync(activeConversation.id); newChat(); }}>{t("assistantDeleteChat")}</button></div>}</div>
    </header>
    <div ref={listRef} role="log" tabIndex={0} aria-label={t("assistantConversation")} onScroll={(event) => { const el = event.currentTarget; atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48; setShowLatest(!atBottom.current); }} className="relative min-h-0 flex-1 overflow-y-auto px-4 py-4">
      {!messages.length ? <div className="mx-auto grid min-h-full w-full max-w-xl content-center gap-4 py-4"><div className="grid gap-1"><h2 className="text-h2 font-h2 text-ink">{t("assistantHello").replace("{name}", assistantName)}</h2><p className="text-body-sm text-muted">{t("assistantSubtitle")}</p></div><div className="grid grid-cols-2 gap-2">{assistantCapabilities.map(({ icon: Icon, title, hint, prompt }) => <button key={title} type="button" onClick={() => void send(t(prompt))} className="grid min-h-24 content-start gap-2 rounded-control border border-line bg-surface px-3 py-3 text-left hover:bg-surface-muted"><Icon size={20} className="text-primary" aria-hidden="true"/><span className="grid gap-1"><strong className="text-body-sm font-title text-ink">{t(title)}</strong><span className="text-caption text-muted">{t(hint)}</span></span></button>)}</div></div> : <ol className="mx-auto grid max-w-3xl gap-4">{messages.map((message, index) => { const localDate = jakartaDate(new Date(message.createdAt)); const previousDate = messages[index - 1] ? jakartaDate(new Date(messages[index - 1]!.createdAt)) : null; const showAvatar = message.role === "assistant" && messages[index - 1]?.role !== "assistant"; return <Fragment key={message.id}>{(index === 0 || previousDate !== localDate) && <li className="chat-date-separator text-caption text-muted"><span role="separator">{localDate === today ? localizedText("Hari ini") : formatLocalDate(localDate, "d MMM yyyy")}</span></li>}<ChatMessage role={message.role} className={message.role === "user" ? "ml-auto chat-user-message rounded-panel bg-primary px-4 py-3 text-on-primary" : "grid chat-assistant-message chat-message-grid gap-2"}>{message.role === "assistant" && <span aria-hidden="true" className={showAvatar ? "grid size-9 place-items-center rounded-full bg-surface-tint text-primary" : "size-9"}>{showAvatar && <Logo className="size-5" alt="" />}</span>}<div className={message.role === "assistant" ? "grid gap-2" : ""}>{message.role === "assistant" && message.content && <TextContent text={message.content} />}{message.role === "user" && <p className="whitespace-pre-wrap">{message.content}</p>}{message.parts.filter((p) => p.type !== "text").map((part, i) => <CardPart key={i} part={part} accounts={dataQuery.data?.accounts ?? []} categories={dataQuery.data?.categories ?? []} onSave={() => void saveDraft(message.id, i + (message.content ? 1 : 0), part)} onEdit={() => editDraft(part)} onCancel={() => { void rejectDraft(part); updatePart(message.id, i + (message.content ? 1 : 0), { type: "text", text: "" }); }} onUndo={() => { if (part.type === "draft" && part.payload.savedId) void deleteTransaction.mutateAsync(String(part.payload.savedId)); }} />)}{message.status === "streaming" && <span role="status" aria-label={t("assistantTyping")} className="typing-dots"><i/><i/><i/></span>}{message.status === "error" && <Button size="sm" variant="outline" onClick={() => void send(messages.filter((m) => m.role === "user").at(-1)?.content ?? "")}>{t("assistantRetry")}</Button>}{message.role === "assistant" && <button className="min-h-11 w-fit text-caption text-muted" aria-label={t("assistantCopy")} onClick={() => void navigator.clipboard.writeText(message.content)}><Copy size={14} /></button>}</div></ChatMessage></Fragment>; })}</ol>}
      {showLatest && <button type="button" onClick={() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; atBottom.current = true; setShowLatest(false); }} className="sticky bottom-1 mx-auto grid min-h-11 place-items-center rounded-pill border border-line bg-surface px-4 text-body-sm text-primary shadow-card focus-visible:outline-2 focus-visible:outline-focus">{localizedText("Ke pesan terbaru" )}</button>}
    </div>
    {!embedded && dataQuery.data && <aside className="assistant-context-panel" aria-label={localizedText("Ringkasan akun")}><h2 className="text-title font-title">{localizedText("Ringkasan" )}</h2><p className="text-caption text-muted">{localizedText("Saldo per rekening" )}</p><ul className="grid gap-2">{dataQuery.data.accounts.slice(0, 4).map((account) => <li key={account.id} className="flex min-h-12 items-center justify-between gap-2 border-b border-line py-2 text-body-sm"><span className="min-w-0 truncate">{account.name}</span><Money amountMinor={accountBalance(account, dataQuery.data!.transactions)} currency={account.currency} size="body-sm" /></li>)}</ul><Link href="/accounts" className="inline-flex min-h-11 items-center text-body-sm font-title text-primary">{localizedText("Lihat semua akun →" )}</Link><Link href="/reports" className="assistant-context-panel__link"><ChartNoAxesCombined size={18}/> {localizedText("Buka laporan" )}</Link></aside>}
    {!messages.length && <div className="assistant-suggestions mx-auto flex w-full max-w-3xl snap-x gap-2 overflow-x-auto px-4 pb-2" aria-label={t("assistantSuggestions")}>{suggestions.slice(0, 4).map(([label, prompt]) => <span key={label} className="shrink-0 snap-start"><Chip onClick={() => void send(t(prompt))}>{t(label)}</Chip></span>)}</div>}
    <form onSubmit={submit} className="mx-auto grid w-full max-w-3xl gap-1 px-3 safe-bottom-padding pt-1">
      {remaining <= 0 && <Card className="grid gap-2 text-center"><p>{t("assistantQuotaEmpty")}</p><Button asChild><Link href="/premium">{t("assistantPremium")}</Link></Button></Card>}
      <div className="assistant-composer__grid grid items-end gap-1 rounded-panel border border-border-input bg-surface p-1 focus-within:border-focus focus-within:ring-2 focus-within:ring-focus/20">
        <IconButton label={t("assistantAttach")} type="button" onClick={() => setAttachmentOpen(true)}><Plus size={21}/></IconButton>
        <textarea ref={inputRef} id="assistant-input" aria-label={t("assistantInput")} placeholder={t("assistantPlaceholder")} rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={keyDown} disabled={busy || remaining <= 0} enterKeyHint="send" autoCapitalize="sentences" autoComplete="off" className="assistant-composer__textarea min-h-11 w-full resize-none overflow-y-auto border-0 bg-transparent px-2 py-2 text-body text-ink outline-none placeholder:text-muted focus:ring-0 disabled:opacity-60" />
        <ModelPicker modelId={activeModel.id} premium={premium} disabled={busy} onSelect={selectModel} />
        <IconButton label={busy ? t("assistantStop") : t("assistantSend")} onClick={busy ? () => controller.current?.abort() : undefined} type={busy ? "button" : "submit"} disabled={!busy && !input.trim()} className="assistant-composer__send">{busy ? <Square size={17} /> : <ArrowUp size={21} />}</IconButton>
      </div>
      <div className="flex min-w-0 flex-nowrap items-center justify-between gap-2 px-2 text-caption text-muted"><p className="min-w-0 truncate">{t("assistantModelNote")}</p>{!premium && <p className="shrink-0">{t("assistantQuota").replace("{count}", String(remaining))}</p>}</div>
      <span aria-live="polite" className="sr-only">{announcement}</span>
    </form>
      <ResponsiveDialog open={attachmentOpen} onOpenChange={setAttachmentOpen} title={t("assistantAttach")} description={t("assistantAttachHint")}><div className="grid gap-1"><Link href="/add?tab=upload" className="flex min-h-12 items-center gap-3 rounded-control px-3 hover:bg-surface-muted"><Camera size={20} aria-hidden="true"/><span>{t("assistantCamera")}</span></Link><Link href="/add?tab=upload" className="flex min-h-12 items-center gap-3 rounded-control px-3 hover:bg-surface-muted"><ImageIcon size={20} aria-hidden="true"/><span>{t("assistantGallery")}</span></Link><Link href="/add?tab=upload" className="flex min-h-12 items-center gap-3 rounded-control px-3 hover:bg-surface-muted"><FileUp size={20} aria-hidden="true"/><span>{t("assistantFile")}</span></Link></div></ResponsiveDialog>
    <ResponsiveDialog open={historyOpen} onOpenChange={setHistoryOpen} title={t("assistantHistory")} description={t("assistantHistoryHint")}><div className="grid gap-2">{(conversations.data ?? []).length ? conversations.data!.map((item) => <div key={item.id} className="flex items-center gap-2"><button className="min-h-11 min-w-0 flex-1 truncate text-left" onClick={() => openConversation(item)}>{item.title}</button><IconButton label={t("assistantRenameChat")} onClick={() => { const title = window.prompt(t("assistantRenameChat"), item.title); if (title) void renameConversation.mutateAsync({ id: item.id, title }); }}><Ellipsis /></IconButton><IconButton label={t("assistantDeleteChat")} onClick={() => void removeConversation.mutateAsync(item.id)}><X /></IconButton></div>) : <p className="text-body-sm text-muted">{t("assistantHistoryEmpty")}</p>}</div></ResponsiveDialog>
  </section>;
}
