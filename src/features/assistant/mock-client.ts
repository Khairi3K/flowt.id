import { guessCategory, matchAccount, parseAmountPhrase, parseQuickEntry } from "@/domain/quick-parse";
import { executeAssistantTool } from "./tool-executor";
import type { AssistantClient, AssistantEvent } from "./types";
import { translate } from "@/i18n/use-t";
const t = (key: Parameters<typeof translate>[1], values?: Record<string, string | number>) => translate("id", key, values);

const wait = (ms: number, signal: AbortSignal) => new Promise<void>((resolve) => {
  if (signal.aborted) return resolve();
  const timer = setTimeout(resolve, ms);
  signal.addEventListener("abort", () => { clearTimeout(timer); resolve(); }, { once: true });
});
export class MockAssistantClient implements AssistantClient {
  private forcedError = false;
  constructor(private readonly noDelay = false) {}
  async *send({ messages, context, signal, modelId }: Parameters<AssistantClient["send"]>[0]): AsyncIterable<AssistantEvent> {
    const text = messages.at(-1)?.content.trim() ?? "";
    if (/^__error__$/i.test(text) && !this.forcedError) { this.forcedError = true; yield { type: "error", message: t("assistantError") }; return; }
    if (/^__quota__$/i.test(text)) return;
    const s = text.toLowerCase(); let response = ""; let part: import("./types").AssistantPart | null = null;
    if (/\b(siapa kamu|namamu siapa|nama kamu siapa|who are you|what is your name)\b/i.test(s)) {
      response = /\b(who are you|what is your name)\b/i.test(s) ? "I'm Flowt AI, your financial assistant on flowt." : "Aku Flowt AI, asisten keuangan di flowt.";
    } else if (/^(halo|hai|hello|hi|pagi|siang|sore|malam)(\b|[!?.\s])/i.test(s)) {
      response = "Halo! Mau mencatat transaksi atau melihat ringkasan keuangan?";
    } else if (/\b(beli|catat|bayar|gaji|gajian|terima)\b/.test(s)) {
      const parsed = parseQuickEntry(text, { accounts: context.data.accounts, categories: context.data.categories, today: context.today });
      if (!parsed.amountMinor || !parsed.account || (parsed.type !== "transfer" && !parsed.category)) {
        response = !parsed.amountMinor ? t("assistantAskAmount") : !parsed.account ? t("assistantAskAccount") : t("assistantAskCategory");
      } else {
        part = executeAssistantTool("create_transaction_draft", { text }, context) as import("./types").AssistantPart;
        response = t("assistantDraftReady");
      }
    } else if (/\b(transaksi|riwayat)\b/.test(s) && !/pengeluaran/.test(s)) {
      const startDate = s.includes("bulan lalu") ? shiftMonth(context.today.slice(0, 7), -1) + "-01" : undefined;
      const endDate = startDate ? monthEnd(startDate.slice(0, 7)) : undefined;
      const category = guessCategory(text, context.data.categories, "expense");
      const account = matchAccount(text, context.data.accounts);
      part = executeAssistantTool("query_transactions", { startDate, endDate, categoryId: category?.id, accountId: account?.id }, context) as import("./types").AssistantPart;
      response = t("assistantTransactionsReady");
    } else if (/\b(pengeluaran|transaksi|riwayat)\b/.test(s)) {
      const start = s.includes("minggu") ? weekStart(context.today) : s.includes("bulan lalu") ? shiftMonth(context.today.slice(0, 7), -1) + "-01" : context.today.slice(0, 7) + "-01";
      const end = s.includes("bulan lalu") ? monthEnd(start.slice(0, 7)) : context.today;
      part = executeAssistantTool("get_period_summary", { startDate: start, endDate: end }, context) as import("./types").AssistantPart;
      response = t("assistantPeriodReady");
    } else if (/\bbudget\b/.test(s)) {
      const amountMinor = parseAmountPhrase(text);
      if (!amountMinor) response = t("assistantAskBudget");
      else {
        const category = guessCategory(text, context.data.categories, "expense");
        part = executeAssistantTool("create_budget_draft", { month: context.today.slice(0, 7), amountMinor, categoryId: category?.id ?? null }, context) as import("./types").AssistantPart;
        response = t("assistantBudgetReady");
      }
    } else if (/\b(nabung|tabung|simulasi)\b/.test(s)) {
      const amounts = [...text.matchAll(/(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(rb|ribu|k|jt|juta)?/gi)].map((m) => parseAmountPhrase(m[0])).filter((v): v is number => v !== null);
      if (amounts.length < 2) response = t("assistantAskSavings");
      else { part = executeAssistantTool("simulate_savings_plan", { monthlyAmountMinor: amounts[0], targetAmountMinor: amounts[1] }, context) as import("./types").AssistantPart; response = t("assistantSavingsReady"); }
    } else if (/\b(tagihan|bill)\b/.test(s) && /\b(buat|tambah|ingatkan)\b/.test(s)) {
      const amountMinor = parseAmountPhrase(text), dueDate = parseBillDueDate(text, context.today);
      const name = text.match(/(?:tagihan|bill)\s+([\p{L}]+)/iu)?.[1];
      if (!amountMinor) response = t("assistantAskAmount");
      else if (!dueDate || !name) response = t("assistantAskBill");
      else {
        part = executeAssistantTool("create_bill_draft", { name, amountMinor, dueDate, recurrence: /\btahunan\b/i.test(s) ? "yearly" : /\bmingguan\b/i.test(s) ? "weekly" : /\bbulanan\b/i.test(s) ? "monthly" : "once" }, context) as import("./types").AssistantPart;
        response = t("assistantDraftReady");
      }
    } else if (/\b(tagihan|bill)\b/.test(s)) {
      part = executeAssistantTool("list_bills", {}, context) as import("./types").AssistantPart; response = t("assistantBillsReady");
    } else if (/\b(target|tujuan tabungan)\b/.test(s)) {
      part = executeAssistantTool("list_goals", {}, context) as import("./types").AssistantPart; response = t("assistantGoalsReady");
    } else if (/\b(akun|saldo)\b/.test(s)) {
      const result = executeAssistantTool("list_accounts", {}, context) as { accounts: unknown[] }; response = t("assistantAccountsReady", { count: result.accounts.length }); part = { type: "data", kind: "summary", payload: result };
    } else response = /investasi|saham|kripto|obligasi/i.test(s) ? t("assistantInvestingBoundary") : t("assistantGeneralHelp");
    if (modelId === "flowt-5-1") {
      if (part?.type === "data" && part.kind === "simulation") {
        const monthly = Number(part.payload.monthlyAmountMinor);
        const target = Number(part.payload.targetAmountMinor);
        part = { ...part, payload: { ...part.payload, scenarios: [Math.ceil(target / Math.max(1, Math.floor(monthly * 0.9))), Math.ceil(target / Math.max(1, Math.floor(monthly * 1.1)))] } };
      }
    }
    for (const chunk of response.split(/(\s+)/).filter(Boolean)) {
      if (signal.aborted) return;
      yield { type: "text-delta", text: chunk };
      if (!this.noDelay) await wait(22, signal);
    }
    if (part && !signal.aborted) yield { type: "card", part };
    if (!signal.aborted) yield { type: "done" };
  }
}
function weekStart(today: string) { const d = new Date(today + "T12:00:00"); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function shiftMonth(month: string, amount: number) { const d = new Date(month + "-01T12:00:00"); d.setMonth(d.getMonth() + amount); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
function monthEnd(month: string) { const d = new Date(month + "-01T12:00:00"); d.setMonth(d.getMonth() + 1, 0); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function parseBillDueDate(text: string, today: string): string | null {
  const match = text.match(/(?:tanggal|tgl)\s+(\d{1,2})(?:\s+(jan(?:uari)?|feb(?:ruari)?|mar(?:et)?|apr(?:il)?|mei|jun(?:i)?|jul(?:i)?|agu(?:stus)?|sep(?:tember)?|okt(?:ober)?|nov(?:ember)?|des(?:ember)?))?/i);
  if (!match) return null;
  const monthNames: Record<string, number> = { jan: 1, januari: 1, feb: 2, februari: 2, mar: 3, maret: 3, apr: 4, april: 4, mei: 5, jun: 6, juni: 6, jul: 7, juli: 7, agu: 8, agustus: 8, sep: 9, september: 9, okt: 10, oktober: 10, nov: 11, november: 11, des: 12, desember: 12 };
  let year = Number(today.slice(0, 4)), month = monthNames[match[2]?.toLowerCase() ?? ""] ?? Number(today.slice(5, 7)); const day = Number(match[1]);
  if (!match[2] && day < Number(today.slice(8, 10))) month++;
  if (month > 12) { month = 1; year++; }
  const date = new Date(year, month - 1, day, 12);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` : null;
}
