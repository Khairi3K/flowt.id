"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowUp, Bot, Camera, ChartNoAxesCombined, Copy, Ellipsis, FileUp, Image as ImageIcon, PiggyBank, Plus, ReceiptText, Square, WalletCards, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { IconButton } from "@/components/ui/icon-button";
import { toast } from "@/components/ui/toast";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { Money } from "@/components/patterns/money";
import { CategoryIcon } from "@/components/patterns/category-icon";
import { ListGroup } from "@/components/patterns/list-group";
import { TransactionRow } from "@/features/transactions/components/transaction-row";
import { useDeleteTransaction, useMutateAppData, useRepositoryData, useSaveBudget, useSaveManualTransaction } from "@/data/repositories/hooks";
import { useAssistantQuota, useConsumeAssistantQuota, useConversations, useRemoveConversation, useRenameConversation, useSaveConversation, assistantQuotaLimit } from "../hooks";
import { useAssistantClient } from "../provider";
import type { Account, Category, Transaction } from "@/domain/types";
import type { AssistantMessage, AssistantPart, ConversationRecord } from "../types";
import { useManualDraftStore } from "@/features/transactions/manual-draft-store";
import { jakartaDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { translate } from "@/i18n/use-t";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);
const suggestions = [
  ["assistantSuggestionTransaction", "assistantPromptTransaction"],
  ["assistantSuggestionHistory", "assistantPromptHistory"],
  ["assistantSuggestionSavings", "assistantPromptSavings"],
  ["assistantSuggestionBudget", "assistantPromptBudget"],
  ["assistantSuggestionBills", "assistantPromptBills"],
  ["assistantSuggestionGoals", "assistantPromptGoals"],
] as const;
const capabilities = [
  ["assistantCapabilityTransaction", "assistantPromptTransaction", ReceiptText],
  ["assistantCapabilityExpenses", "assistantPromptHistory", ChartNoAxesCombined],
  ["assistantCapabilityBudget", "assistantPromptBudget", WalletCards],
  ["assistantCapabilitySavings", "assistantPromptSavings", PiggyBank],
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
      {part.kind === "transaction" ? <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-body-sm"><dt>{t("assistantAmount")}</dt><dd className="font-title tabular-nums">{formatMoney(Number(p.amountMinor ?? 0))}</dd><dt>{t("assistantAccount")}</dt><dd>{String(p.accountId ?? "â€”")}</dd><dt>{t("assistantCategory")}</dt><dd>{String(p.categoryId ?? "â€”")}</dd><dt>{t("assistantDate")}</dt><dd>{String(p.date ?? "")}</dd>{p.merchant !== undefined && <><dt>{t("assistantDescription")}</dt><dd>{String(p.merchant)}</dd></>}</dl> : part.kind === "bill" ? <p>{String(p.name ?? "")} Â· {String(p.dueDate ?? "")} Â· {formatMoney(Number(p.amountMinor ?? 0))}</p> : <p>{String(p.categoryId ?? t("assistantTotalBudget"))} Â· {formatMoney(Number(p.amountMinor ?? 0))}</p>}
      {saved && part.kind === "bill" ? <p role="status">{t("assistantSaved")}</p> : saved && p.savedId ? <div className="flex items-center justify-between gap-2"><Link href={"/transactions/" + String(p.savedId)} className="min-h-11 text-primary underline">{t("assistantViewSaved")}</Link><Button variant="outline" size="sm" onClick={onUndo}>{t("assistantUndo")}</Button></div> : saved ? <Button variant="outline" onClick={onUndo}>{t("assistantUndo")}</Button> : <div className="grid grid-cols-3 gap-2"><Button size="sm" onClick={onSave}>{t("assistantSave")}</Button><Button size="sm" variant="outline" onClick={onEdit}>{t("assistantEdit")}</Button><Button size="sm" variant="ghost" onClick={onCancel}>{t("assistantCancel")}</Button></div>}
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
    return <Card className="grid gap-2"><h3 className="font-title">{t("assistantBillsReady")}</h3>{rows.length ? rows.slice(0, 5).map((row) => <Link key={row.id} href={"/bills/" + row.id} className="flex min-h-11 items-center justify-between gap-3 border-b border-line py-2 text-body-sm"><span className="min-w-0 truncate">{row.name}{" \u00b7 "}{row.dueDate}</span><Money amountMinor={row.amountMinor} currency={row.currency as never} size="body-sm" /></Link>) : <p className="text-body-sm text-muted">{t("assistantNoResults")}</p>}</Card>;
  }
  if (part.kind === "goals") {
    const rows = p.goals as Array<{ id: string; name: string; targetAmountMinor: number; currency: string }> ?? [];
    return <Card className="grid gap-2"><h3 className="font-title">{t("assistantGoalsReady")}</h3>{rows.length ? rows.slice(0, 5).map((row) => <Link key={row.id} href="/targets" className="flex min-h-11 items-center justify-between gap-3 border-b border-line py-2 text-body-sm"><span className="min-w-0 truncate">{row.name}</span><Money amountMinor={row.targetAmountMinor} currency={row.currency as never} size="body-sm" /></Link>) : <p className="text-body-sm text-muted">{t("assistantNoResults")}</p>}</Card>;
  }
  if (part.kind === "simulation") return <Card className="grid gap-2"><h3 className="font-title">{t("assistantSavingsSimulation")}</h3><p>{t("assistantTarget")}: {formatMoney(Number(p.targetAmountMinor))}</p><p>{t("assistantMonthsNeeded")}: {Number(p.months)}</p></Card>;
  const summary = p as { incomeMinor?: number; expenseMinor?: number; netMinor?: number; expenseByCategory?: Array<{ name: string; amountMinor: number }> };
  return <Card className="grid gap-2"><h3 className="font-title">{t("assistantPeriodSummary")}</h3><p className="flex items-center justify-between gap-2">{t("reportIncome")}: <Money amountMinor={summary.incomeMinor ?? 0} tone="income" showSign /></p><p className="flex items-center justify-between gap-2">{t("reportExpense")}: <Money amountMinor={summary.expenseMinor ?? 0} tone="expense" /></p><p className="flex items-center justify-between gap-2">{t("assistantNet")}: <Money amountMinor={summary.netMinor ?? 0} showSign /></p>{summary.expenseByCategory?.slice(0, 3).map((c) => <p key={c.name} className="flex items-center justify-between gap-2 text-body-sm"><span>{c.name}</span><Money amountMinor={c.amountMinor} size="body-sm" /></p>)}</Card>;
}
export function AssistantChat({ embedded = false }: { embedded?: boolean }) {
  const router = useRouter(), search = useSearchParams(), client = useAssistantClient();
  const dataQuery = useRepositoryData(), conversations = useConversations(), saveConversation = useSaveConversation(), removeConversation = useRemoveConversation(), renameConversation = useRenameConversation();
  const saveTransaction = useSaveManualTransaction(), saveBudget = useSaveBudget(), deleteTransaction = useDeleteTransaction(), mutateData = useMutateAppData();
  const [today, setToday] = useState(() => jakartaDate());
  const quota = useAssistantQuota(today), consumeQuota = useConsumeAssistantQuota(today);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [conversationId, setConversationId] = useState(uuid);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [attachmentOpen, setAttachmentOpen] = useState(false);
  const [activeConversation, setActiveConversation] = useState<ConversationRecord | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [online, setOnline] = useState(true), [showLatest, setShowLatest] = useState(false);
  const listRef = useRef<HTMLDivElement>(null), inputRef = useRef<HTMLTextAreaElement>(null), menuRef = useRef<HTMLDetailsElement>(null), controller = useRef<AbortController | null>(null), promptSent = useRef(false), atBottom = useRef(true);
  const remaining = Math.max(0, assistantQuotaLimit - (quota.data ?? 0));
  const assistantName = dataQuery.data?.profile.name.trim().replace(/^(?:kak|ibu|bapak|pak|bu)\s+/i, "").split(/\s+/)[0] ?? "";
  useEffect(() => { const timer = window.setInterval(() => setToday(jakartaDate()), 60_000); return () => window.clearInterval(timer); }, []);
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
    void saveConversation.mutateAsync({ id, title: first.slice(0, 40), messages: items, createdAt: items[0]?.createdAt ?? new Date().toISOString(), updatedAt: new Date().toISOString() });
  }, [saveConversation]);
  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || busy || remaining <= 0 || !dataQuery.data) return;
    const quotaCount = await consumeQuota.mutateAsync();
    if (quotaCount === null) return;
    const now = new Date().toISOString();
    const user: AssistantMessage = { id: uuid(), role: "user", content: text, parts: [{ type: "text", text }], status: "done", createdAt: now };
    const assistant: AssistantMessage = { id: uuid(), role: "assistant", content: "", parts: [], status: "streaming", createdAt: now };
    const base = [...messages, user, assistant]; setMessages(base); setInput(""); setBusy(true);
    const abort = new AbortController(); controller.current = abort;
    let answer = "";
    try {
      for await (const event of client.send({ conversationId, messages: [...messages, user], context: { data: dataQuery.data, today }, signal: abort.signal })) {
        if (abort.signal.aborted) break;
        if (event.type === "text-delta") { answer += event.text; setMessages((current) => current.map((m) => m.id === assistant.id ? { ...m, content: answer, parts: [{ type: "text", text: answer }] } : m)); }
        else if (event.type === "card") { setMessages((current) => current.map((m) => m.id === assistant.id ? { ...m, parts: [...m.parts, event.part] } : m)); }
        else if (event.type === "error") { setMessages((current) => current.map((m) => m.id === assistant.id ? { ...m, status: "error", content: event.message, parts: [{ type: "text" as const, text: event.message }] } : m)); }
        else if (event.type === "done") { setAnnouncement(t("assistantReplyDone")); }
      }
      setMessages((current) => { const next = current.map((m) => m.id === assistant.id ? { ...m, status: abort.signal.aborted ? "done" as const : m.status === "error" ? "error" as const : "done" as const } : m); persist(next, conversationId); return next; });
    } catch {
      setMessages((current) => { const next = current.map((m) => m.id === assistant.id ? { ...m, status: "error" as const, content: t("assistantError"), parts: [{ type: "text" as const, text: t("assistantError") }] } : m); persist(next, conversationId); return next; });
    } finally { setBusy(false); controller.current = null; inputRef.current?.focus(); }
  }, [busy, remaining, dataQuery.data, consumeQuota, messages, client, conversationId, today, persist]);
  useEffect(() => { if (!listRef.current || !atBottom.current) return; listRef.current.scrollTop = listRef.current.scrollHeight; setShowLatest(false); }, [messages]);
  useEffect(() => {
    const prompt = search.get("prompt");
    if (prompt && dataQuery.data && !busy && !promptSent.current) { promptSent.current = true; setInput(prompt); router.replace(embedded ? "/add?tab=ai" : "/assistant", { scroll: false }); void send(prompt); }
  }, [search, send, router, embedded, dataQuery.data, busy]);
  function submit(event: FormEvent) { event.preventDefault(); void send(input); }
  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) { if (event.key === "Enter" && !event.shiftKey && window.matchMedia("(pointer: fine)").matches) { event.preventDefault(); void send(input); } }
  function newChat() { controller.current?.abort(); setMessages([]); setConversationId(uuid()); setActiveConversation(null); setHistoryOpen(false); if (menuRef.current) menuRef.current.open = false; }
  function openConversation(conversation: ConversationRecord) { setMessages(conversation.messages); setConversationId(conversation.id); setActiveConversation(conversation); setHistoryOpen(false); }
  async function saveDraft(messageId: string, partIndex: number, part: AssistantPart) {
    if (part.type !== "draft") return;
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
      const bill = { id: uuid(), name: String(part.payload.name), amountMinor: Number(part.payload.amountMinor), dueDate, currency: account.currency, accountId: account.id, recurrence: String(part.payload.recurrence ?? "once") as "once" | "weekly" | "monthly" | "yearly", categoryId: String(part.payload.categoryId ?? "bills"), reminderDaysBefore: Number(part.payload.reminderDaysBefore ?? 3), anchorDay: Number(dueDate.slice(8, 10)), anchorMonth: Number(dueDate.slice(5, 7)) - 1 };
      await mutateData.mutateAsync((current) => ({ ...current, bills: [...current.bills, bill] }));
      updatePart(messageId, partIndex, { ...part, status: "saved" });
    }
  }
  function updatePart(messageId: string, index: number, part: AssistantPart) {
    setMessages((current) => { const next = current.map((m) => m.id === messageId ? { ...m, parts: m.parts.map((p, i) => i === index ? part : p) } : m); persist(next, conversationId); return next; });
  }
  function editDraft(part: AssistantPart) {
    if (part.type !== "draft" || part.kind !== "transaction") return;
    const p = part.payload, type = String(p.type);
    const form = type === "transfer" ? { type: "transfer" as const, amountMinor: Number(p.amountMinor ?? 0), fromAccountId: String(p.accountId ?? ""), toAccountId: String(p.toAccountId ?? ""), feeAmountMinor: 0, date: String(p.date ?? today), note: String(p.note ?? "") } : { type: type as "income" | "expense", amountMinor: Number(p.amountMinor ?? 0), accountId: String(p.accountId ?? ""), categoryId: String(p.categoryId ?? ""), merchant: String(p.merchant ?? ""), date: String(p.date ?? today), note: String(p.note ?? "") };
    useManualDraftStore.getState().setDraft(form); router.push("/add?tab=manual");
  }
  useEffect(() => { const element = inputRef.current; if (!element) return; element.style.height = "auto"; element.style.height = `${Math.min(element.scrollHeight, 120)}px`; }, [input]);
  const pageClass = embedded ? "assistant-page--embedded mx-auto flex w-full max-w-3xl flex-col" : "assistant-page--full mx-auto flex w-full max-w-page flex-col bg-canvas";
  return <section className={pageClass}>
    <header className="flex shrink-0 items-center gap-3 border-b border-line bg-surface px-3 pb-3 safe-top-padding pt-2 text-ink">
      <Link href={embedded ? "/home" : "/home"} aria-label={t("assistantBack")} className="grid size-11 shrink-0 place-items-center rounded-control hover:bg-surface-muted"><ArrowLeft aria-hidden="true" /></Link>
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-control bg-primary text-on-primary"><span className="size-3 rotate-45 rounded-row bg-current" /></span>
      <div className="min-w-0 flex-1"><h1 className="text-title font-title leading-tight">Flowt AI</h1><p role="status" className="text-caption text-muted">{online ? t("assistantDemoMode") : t("assistantOffline")}</p></div>
      <details ref={menuRef} className="relative"><summary className="grid size-11 cursor-pointer list-none place-items-center rounded-control hover:bg-surface-muted" aria-label={t("assistantMenu")}><Ellipsis aria-hidden="true" /></summary><div className="absolute right-0 z-20 grid w-48 gap-1 rounded-control border border-line bg-surface p-2 text-ink shadow-popover"><button className="min-h-11 text-left" onClick={newChat}>{t("assistantNewChat")}</button><button className="min-h-11 text-left" onClick={() => { setHistoryOpen(true); if (menuRef.current) menuRef.current.open = false; }}>{t("assistantHistory")}</button><button className="min-h-11 text-left" onClick={() => { if (activeConversation) void removeConversation.mutateAsync(activeConversation.id); newChat(); }}>{t("assistantDeleteChat")}</button></div></details>
    </header>
    <div ref={listRef} role="log" aria-label={t("assistantConversation")} onScroll={(event) => { const el = event.currentTarget; atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48; setShowLatest(!atBottom.current); }} className="relative min-h-0 flex-1 overflow-y-auto px-4 py-4">
      {!messages.length ? <div className="mx-auto grid min-h-full w-full max-w-xl content-center gap-4 py-4"><div className="grid gap-1"><h2 className="text-h2 font-h2 text-ink">{t("assistantHello").replace("{name}", assistantName)}</h2><p className="text-body-sm text-muted">{t("assistantSubtitle")}</p></div><div className="grid grid-cols-2 gap-2">{capabilities.map(([title, prompt, Icon]) => <button key={title} onClick={() => void send(t(prompt))} className="grid min-h-24 content-start gap-2 rounded-control border border-line bg-surface p-3 text-left hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"><Icon size={20} className="text-primary" aria-hidden="true"/><span className="text-body-sm font-title text-ink">{t(title)}</span><span className="line-clamp-2 text-caption text-muted">{t(prompt)}</span></button>)}</div></div>
        : <ol className="mx-auto grid max-w-3xl gap-4">{messages.map((message, index) => <li key={message.id} className={message.role === "user" ? "ml-auto chat-user-message rounded-panel bg-primary px-4 py-3 text-on-primary" : "grid chat-assistant-message chat-message-grid gap-2"}>{index === 0 || (!messages[index - 1] || jakartaDate(new Date(messages[index - 1]!.createdAt)) !== jakartaDate(new Date(message.createdAt))) ? <span className="col-span-full mx-auto text-caption text-muted">{jakartaDate(new Date(message.createdAt)) === today ? "Hari ini" : jakartaDate(new Date(message.createdAt))}</span> : null}{message.role === "assistant" && <span className="grid size-9 place-items-center rounded-full bg-surface-tint text-primary"><Bot aria-hidden="true" size={20} /></span>}<div className={message.role === "assistant" ? "grid gap-2" : ""}>{message.role === "assistant" && message.content && <TextContent text={message.content} />}{message.role === "user" && <p className="whitespace-pre-wrap">{message.content}</p>}{message.parts.filter((p) => p.type !== "text").map((part, i) => <CardPart key={i} part={part} accounts={dataQuery.data?.accounts ?? []} categories={dataQuery.data?.categories ?? []} onSave={() => void saveDraft(message.id, i + (message.content ? 1 : 0), part)} onEdit={() => editDraft(part)} onCancel={() => updatePart(message.id, i + (message.content ? 1 : 0), { type: "text", text: "" })} onUndo={() => { if (part.type === "draft" && part.payload.savedId) void deleteTransaction.mutateAsync(String(part.payload.savedId)); }} />)}{message.status === "streaming" && <span className="text-caption text-muted">{t("assistantTyping")}</span>}{message.status === "error" && <Button size="sm" variant="outline" onClick={() => void send(messages.filter((m) => m.role === "user").at(-1)?.content ?? "")}>{t("assistantRetry")}</Button>}{message.role === "assistant" && <button className="min-h-11 w-fit text-caption text-muted" aria-label={t("assistantCopy")} onClick={() => void navigator.clipboard.writeText(message.content)}><Copy size={14} /></button>}</div></li>)}</ol>}
      {showLatest && <button type="button" onClick={() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; atBottom.current = true; setShowLatest(false); }} className="sticky bottom-1 mx-auto grid min-h-11 place-items-center rounded-pill border border-line bg-surface px-4 text-body-sm text-primary shadow-card focus-visible:outline-2 focus-visible:outline-focus">Ke pesan terbaru</button>}
    </div>
    {!messages.length && <div className="assistant-suggestions mx-auto flex w-full max-w-3xl snap-x gap-2 overflow-x-auto px-4 pb-2" aria-label={t("assistantSuggestions")}>{suggestions.map(([label, prompt]) => <span key={label} className="shrink-0 snap-start"><Chip onClick={() => void send(t(prompt))}>{t(label)}</Chip></span>)}</div>}
    <form onSubmit={submit} className="mx-auto grid w-full max-w-3xl gap-1 px-3 safe-bottom-padding pt-1">
      {remaining <= 0 && <Card className="grid gap-2 text-center"><p>{t("assistantQuotaEmpty")}</p><Button asChild><Link href="/premium">{t("assistantPremium")}</Link></Button></Card>}
      <div className="assistant-composer__grid grid items-end gap-1 rounded-panel border border-border-input bg-surface p-1 focus-within:border-focus focus-within:ring-2 focus-within:ring-focus/20">
        <IconButton label={t("assistantAttach")} type="button" onClick={() => setAttachmentOpen(true)}><Plus size={21}/></IconButton>
        <textarea ref={inputRef} id="assistant-input" aria-label={t("assistantInput")} placeholder={t("assistantPlaceholder")} rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={keyDown} disabled={busy || remaining <= 0} enterKeyHint="send" autoCapitalize="sentences" autoComplete="off" className="assistant-composer__textarea min-h-11 w-full resize-none overflow-y-auto border-0 bg-transparent px-2 py-2 text-body text-ink outline-none placeholder:text-muted focus:ring-0 disabled:opacity-60" />
        <IconButton label={busy ? t("assistantStop") : t("assistantSend")} onClick={busy ? () => controller.current?.abort() : undefined} type={busy ? "button" : "submit"} disabled={!busy && !input.trim()} className="assistant-composer__send">{busy ? <Square size={17} /> : <ArrowUp size={21} />}</IconButton>
        <span className={`col-span-full px-2 pb-1 text-caption ${remaining <= 3 ? "font-title text-warning" : "text-muted"}`}>{t("assistantQuota").replace("{count}", String(remaining))}</span>
      </div>
      <p className="text-center text-caption text-muted">{t("assistantDisclaimer")}</p>
      <span aria-live="polite" className="sr-only">{announcement}</span>
    </form>
      <ResponsiveDialog open={attachmentOpen} onOpenChange={setAttachmentOpen} title={t("assistantAttach")} description={t("assistantAttachHint")}><div className="grid gap-1"><Link href="/add?tab=upload" className="flex min-h-12 items-center gap-3 rounded-control px-3 hover:bg-surface-muted"><Camera size={20} aria-hidden="true"/><span>{t("assistantCamera")}</span></Link><Link href="/add?tab=upload" className="flex min-h-12 items-center gap-3 rounded-control px-3 hover:bg-surface-muted"><ImageIcon size={20} aria-hidden="true"/><span>{t("assistantGallery")}</span></Link><Link href="/add?tab=upload" className="flex min-h-12 items-center gap-3 rounded-control px-3 hover:bg-surface-muted"><FileUp size={20} aria-hidden="true"/><span>{t("assistantFile")}</span></Link></div></ResponsiveDialog>
    <ResponsiveDialog open={historyOpen} onOpenChange={setHistoryOpen} title={t("assistantHistory")} description={t("assistantHistoryHint")}><div className="grid gap-2">{(conversations.data ?? []).length ? conversations.data!.map((item) => <div key={item.id} className="flex items-center gap-2"><button className="min-h-11 min-w-0 flex-1 truncate text-left" onClick={() => openConversation(item)}>{item.title}</button><IconButton label={t("assistantRenameChat")} onClick={() => { const title = window.prompt(t("assistantRenameChat"), item.title); if (title) void renameConversation.mutateAsync({ id: item.id, title }); }}><Ellipsis /></IconButton><IconButton label={t("assistantDeleteChat")} onClick={() => void removeConversation.mutateAsync(item.id)}><X /></IconButton></div>) : <p className="text-body-sm text-muted">{t("assistantHistoryEmpty")}</p>}</div></ResponsiveDialog>
  </section>;
}
