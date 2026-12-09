"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Bot, Copy, Ellipsis, Send, Square, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { IconButton } from "@/components/ui/icon-button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { ResponsiveDialog } from "@/components/ui/responsive-dialog";
import { FlowtMascot } from "@/components/illustrations/flowt-mascot";
import { useDeleteTransaction, useMutateAppData, useRepositoryData, useSaveBudget, useSaveManualTransaction } from "@/data/repositories/hooks";
import { useAssistantQuota, useConsumeAssistantQuota, useConversations, useRemoveConversation, useRenameConversation, useSaveConversation, assistantQuotaLimit } from "../hooks";
import { useAssistantClient } from "../provider";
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
const uuid = () => crypto.randomUUID();
function TextContent({ text }: { text: string }) {
  return <p className="whitespace-pre-wrap break-words text-body">{text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>)}</p>;
}
function CardPart({ part, onSave, onEdit, onCancel, onUndo }: { part: AssistantPart; onSave?: () => void; onEdit?: () => void; onCancel?: () => void; onUndo?: () => void }) {
  if (part.type === "draft") {
    const p = part.payload; const saved = part.status === "saved";
    return <Card className="grid gap-3">
      <h3 className="text-title font-title text-ink">{saved ? t("assistantSaved") : part.kind === "budget" ? t("assistantBudgetDraft") : part.kind === "bill" ? t("reportBills") : t("assistantTransactionDraft")}</h3>
      {part.kind === "transaction" ? <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-body-sm"><dt>{t("assistantAmount")}</dt><dd className="font-title tabular-nums">{formatMoney(Number(p.amountMinor ?? 0))}</dd><dt>{t("assistantAccount")}</dt><dd>{String(p.accountId ?? "—")}</dd><dt>{t("assistantCategory")}</dt><dd>{String(p.categoryId ?? "—")}</dd><dt>{t("assistantDate")}</dt><dd>{String(p.date ?? "")}</dd>{p.merchant !== undefined && <><dt>{t("assistantDescription")}</dt><dd>{String(p.merchant)}</dd></>}</dl> : part.kind === "bill" ? <p>{String(p.name ?? "")} · {String(p.dueDate ?? "")} · {formatMoney(Number(p.amountMinor ?? 0))}</p> : <p>{String(p.categoryId ?? t("assistantTotalBudget"))} · {formatMoney(Number(p.amountMinor ?? 0))}</p>}
      {saved && part.kind === "bill" ? <p role="status">{t("assistantSaved")}</p> : saved && p.savedId ? <div className="flex items-center justify-between gap-2"><Link href={"/transactions/" + String(p.savedId)} className="min-h-11 text-primary underline">{t("assistantViewSaved")}</Link><Button variant="outline" size="sm" onClick={onUndo}>{t("assistantUndo")}</Button></div> : saved ? <Button variant="outline" onClick={onUndo}>{t("assistantUndo")}</Button> : <div className="grid grid-cols-3 gap-2"><Button size="sm" onClick={onSave}>{t("assistantSave")}</Button><Button size="sm" variant="outline" onClick={onEdit}>{t("assistantEdit")}</Button><Button size="sm" variant="ghost" onClick={onCancel}>{t("assistantCancel")}</Button></div>}
    </Card>;
  }
  if (part.type !== "data") return null;
  const p = part.payload;
  if (part.kind === "transactions") {
    const rows = p.transactions as Array<{ id: string; date: string; merchant: string; amountMinor: number; currency: string; type: string }> ?? [];
    const filterParams = new URLSearchParams(Object.entries((p.filters ?? {}) as Record<string, string | undefined>).filter((entry): entry is [string, string] => Boolean(entry[1]))).toString();
    return <Card className="grid gap-2"><h3 className="font-title">{t("assistantRecentTransactions")}</h3>{rows.length ? rows.slice(0, 5).map((row) => <Link key={row.id} href={"/transactions/" + row.id} className="flex min-h-11 justify-between gap-2 border-b border-line py-2 text-body-sm"><span>{row.date} · {row.merchant}</span><span className="tabular-nums">{formatMoney(row.amountMinor, row.currency as never)}</span></Link>) : <p className="text-body-sm text-muted">{t("assistantNoResults")}</p>}<Link href={filterParams ? "/transactions?" + filterParams : "/transactions"} className="min-h-11 text-primary underline">{t("assistantViewAll")}</Link></Card>;
  }
  if (part.kind === "bills") {
    const rows = p.bills as Array<{ id: string; name: string; dueDate: string; amountMinor: number; currency: string }> ?? [];
    return <Card className="grid gap-2"><h3 className="font-title">{t("assistantBillsReady")}</h3>{rows.length ? rows.slice(0, 5).map((row) => <Link key={row.id} href={"/bills/" + row.id} className="flex min-h-11 justify-between gap-2 border-b border-line py-2 text-body-sm"><span>{row.name} · {row.dueDate}</span><span className="tabular-nums">{formatMoney(row.amountMinor, row.currency as never)}</span></Link>) : <p className="text-body-sm text-muted">{t("assistantNoResults")}</p>}</Card>;
  }
  if (part.kind === "goals") {
    const rows = p.goals as Array<{ id: string; name: string; targetAmountMinor: number; currency: string }> ?? [];
    return <Card className="grid gap-2"><h3 className="font-title">{t("assistantGoalsReady")}</h3>{rows.length ? rows.slice(0, 5).map((row) => <Link key={row.id} href="/targets" className="flex min-h-11 justify-between gap-2 border-b border-line py-2 text-body-sm"><span>{row.name}</span><span className="tabular-nums">{formatMoney(row.targetAmountMinor, row.currency as never)}</span></Link>) : <p className="text-body-sm text-muted">{t("assistantNoResults")}</p>}</Card>;
  }
  if (part.kind === "simulation") return <Card className="grid gap-2"><h3 className="font-title">{t("assistantSavingsSimulation")}</h3><p>{t("assistantTarget")}: {formatMoney(Number(p.targetAmountMinor))}</p><p>{t("assistantMonthsNeeded")}: {Number(p.months)}</p></Card>;
  const summary = p as { incomeMinor?: number; expenseMinor?: number; netMinor?: number; expenseByCategory?: Array<{ name: string; amountMinor: number }> };
  return <Card className="grid gap-2"><h3 className="font-title">{t("assistantPeriodSummary")}</h3><p>{t("reportIncome")}: {formatMoney(summary.incomeMinor ?? 0)}</p><p>{t("reportExpense")}: {formatMoney(summary.expenseMinor ?? 0)}</p><p>{t("assistantNet")}: {formatMoney(summary.netMinor ?? 0)}</p>{summary.expenseByCategory?.slice(0, 3).map((c) => <p key={c.name} className="text-body-sm">{c.name} · {formatMoney(c.amountMinor)}</p>)}</Card>;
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
  const [activeConversation, setActiveConversation] = useState<ConversationRecord | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const listRef = useRef<HTMLDivElement>(null), inputRef = useRef<HTMLTextAreaElement>(null), controller = useRef<AbortController | null>(null), promptSent = useRef(false);
  const remaining = Math.max(0, assistantQuotaLimit - (quota.data ?? 0));
  useEffect(() => { const timer = window.setInterval(() => setToday(jakartaDate()), 60_000); return () => window.clearInterval(timer); }, []);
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
  useEffect(() => { if (!listRef.current) return; const el = listRef.current; if (el.scrollHeight - el.scrollTop - el.clientHeight < 160) el.scrollTop = el.scrollHeight; }, [messages]);
  useEffect(() => {
    const prompt = search.get("prompt");
    if (prompt && dataQuery.data && !busy && !promptSent.current) { promptSent.current = true; setInput(prompt); router.replace(embedded ? "/add?tab=ai" : "/assistant", { scroll: false }); void send(prompt); }
  }, [search, send, router, embedded, dataQuery.data, busy]);
  function submit(event: FormEvent) { event.preventDefault(); void send(input); }
  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(input); } }
  function newChat() { controller.current?.abort(); setMessages([]); setConversationId(uuid()); setActiveConversation(null); setHistoryOpen(false); }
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
  const pageClass = embedded ? "mx-auto flex h-[min(74dvh,680px)] w-full max-w-3xl flex-col" : "mx-auto flex h-dvh w-full max-w-[1200px] flex-col bg-canvas";
  return <section className={pageClass}>
    {!embedded && <header className="flex items-center justify-between gap-3 bg-primary px-4 pb-4 pt-[calc(env(safe-area-inset-top)+.75rem)] text-on-primary"><Link href="/home" aria-label={t("assistantBack")} className="grid size-11 place-items-center rounded-full hover:bg-primary-strong"><ArrowLeft aria-hidden="true" /></Link><h1 className="text-title font-title">Flowt AI</h1><div className="flex items-center gap-2"><span className="rounded-pill bg-surface px-3 py-1 text-caption text-primary">{t("assistantDemoMode")}</span><details className="relative"><summary className="grid size-11 cursor-pointer list-none place-items-center rounded-full hover:bg-primary-strong" aria-label={t("assistantMenu")}><Ellipsis aria-hidden="true" /></summary><div className="absolute right-0 z-20 grid w-48 gap-1 rounded-control bg-surface p-2 text-ink shadow-card"><button className="min-h-11 text-left" onClick={newChat}>{t("assistantNewChat")}</button><button className="min-h-11 text-left" onClick={() => setHistoryOpen(true)}>{t("assistantHistory")}</button><button className="min-h-11 text-left" onClick={() => { if (activeConversation) void removeConversation.mutateAsync(activeConversation.id); newChat(); }}>{t("assistantDeleteChat")}</button></div></details></div></header>}
    {embedded && <div className="flex items-center justify-between"><span className="rounded-pill bg-surface-tint px-3 py-1 text-caption text-primary">{t("assistantDemoMode")}</span><details className="relative"><summary className="grid size-11 cursor-pointer list-none place-items-center rounded-full text-primary" aria-label={t("assistantMenu")}><Ellipsis aria-hidden="true" /></summary><div className="absolute right-0 z-20 grid w-48 gap-1 rounded-control bg-surface p-2 text-ink shadow-card"><button className="min-h-11 text-left" onClick={newChat}>{t("assistantNewChat")}</button><button className="min-h-11 text-left" onClick={() => setHistoryOpen(true)}>{t("assistantHistory")}</button><button className="min-h-11 text-left" onClick={() => { if (activeConversation) void removeConversation.mutateAsync(activeConversation.id); newChat(); }}>{t("assistantDeleteChat")}</button></div></details></div>}
    {!embedded && <div className="px-4 pt-2 text-center text-caption text-muted">{t("assistantQuota").replace("{count}", String(remaining))}</div>}
    <div ref={listRef} role="log" aria-label={t("assistantConversation")} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
      {!messages.length ? <div className="mx-auto grid min-h-full max-w-xl content-center justify-items-center gap-3 py-6 text-center"><FlowtMascot /><h2 className="text-h2 font-h2 text-ink">{t("assistantHello").replace("{name}", dataQuery.data?.profile.name.split(" ")[0] ?? "")}</h2><p className="text-body-sm text-muted">{t("assistantSubtitle")}</p><div className="flex max-w-full flex-wrap justify-center gap-2">{suggestions.map(([label, prompt]) => <Chip key={label} onClick={() => void send(t(prompt))}>{t(label)}</Chip>)}</div></div>
        : <ol className="mx-auto grid max-w-3xl gap-4">{messages.map((message) => <li key={message.id} className={message.role === "user" ? "ml-auto max-w-[85%] rounded-panel bg-primary px-4 py-3 text-on-primary" : "grid max-w-[92%] grid-cols-[36px_minmax(0,1fr)] gap-2"}>{message.role === "assistant" && <span className="grid size-9 place-items-center rounded-full bg-surface-tint text-primary"><Bot aria-hidden="true" size={20} /></span>}<div className={message.role === "assistant" ? "grid gap-2" : ""}>{message.role === "assistant" && message.content && <TextContent text={message.content} />}{message.role === "user" && <p className="whitespace-pre-wrap">{message.content}</p>}{message.parts.filter((p) => p.type !== "text").map((part, i) => <CardPart key={i} part={part} onSave={() => void saveDraft(message.id, i + (message.content ? 1 : 0), part)} onEdit={() => editDraft(part)} onCancel={() => updatePart(message.id, i + (message.content ? 1 : 0), { type: "text", text: "" })} onUndo={() => { if (part.type === "draft" && part.payload.savedId) void deleteTransaction.mutateAsync(String(part.payload.savedId)); }} />)}{message.status === "streaming" && <span className="text-caption text-muted">{t("assistantTyping")}</span>}{message.status === "error" && <Button size="sm" variant="outline" onClick={() => void send(messages.filter((m) => m.role === "user").at(-1)?.content ?? "")}>{t("assistantRetry")}</Button>}{message.role === "assistant" && <button className="min-h-11 w-fit text-caption text-muted" aria-label={t("assistantCopy")} onClick={() => void navigator.clipboard.writeText(message.content)}><Copy size={14} /></button>}</div></li>)}</ol>}
    </div>
    <form onSubmit={submit} className="mx-auto grid w-full max-w-3xl gap-1 px-4 pb-[calc(env(safe-area-inset-bottom)+.5rem)] pt-2">
      {remaining <= 0 && <Card className="grid gap-2 text-center"><p>{t("assistantQuotaEmpty")}</p><Button asChild><Link href="/premium">{t("assistantPremium")}</Link></Button></Card>}
      <div className="flex items-end gap-2 rounded-panel border border-line bg-surface p-2"><Textarea ref={inputRef} id="assistant-input" label={t("assistantInput")} hideLabel placeholder={t("assistantPlaceholder")} rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={keyDown} disabled={busy || remaining <= 0} className="max-h-32 min-h-11 resize-none border-0 shadow-none focus-visible:ring-0" /><IconButton label={busy ? t("assistantStop") : t("assistantSend")} onClick={busy ? () => controller.current?.abort() : undefined} type={busy ? "button" : "submit"} disabled={!busy && !input.trim()} className="bg-primary text-on-primary hover:bg-primary-strong">{busy ? <Square size={17} /> : <Send size={18} />}</IconButton></div>
      <p className="text-center text-caption text-muted">{t("assistantDisclaimer")}</p>
      <span aria-live="polite" className="sr-only">{announcement}</span>
    </form>
    <ResponsiveDialog open={historyOpen} onOpenChange={setHistoryOpen} title={t("assistantHistory")} description={t("assistantHistoryHint")}><div className="grid gap-2">{(conversations.data ?? []).length ? conversations.data!.map((item) => <div key={item.id} className="flex items-center gap-2"><button className="min-h-11 min-w-0 flex-1 truncate text-left" onClick={() => openConversation(item)}>{item.title}</button><IconButton label={t("assistantRenameChat")} onClick={() => { const title = window.prompt(t("assistantRenameChat"), item.title); if (title) void renameConversation.mutateAsync({ id: item.id, title }); }}><Ellipsis /></IconButton><IconButton label={t("assistantDeleteChat")} onClick={() => void removeConversation.mutateAsync(item.id)}><X /></IconButton></div>) : <p className="text-body-sm text-muted">{t("assistantHistoryEmpty")}</p>}</div></ResponsiveDialog>
  </section>;
}
