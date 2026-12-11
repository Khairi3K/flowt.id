import "server-only";
import { z } from "zod";
import { accountBalance, totalBalanceIdr } from "@/domain/balances";
import { summarizeMonth } from "@/domain/monthly-summary";
import { parseNominalId } from "@/domain/parse-nominal-id";
import { matchAccount, parseDatePhrase } from "@/domain/quick-parse";
import { getMonthBudget } from "@/domain/budget";
import { billsByStatus } from "@/domain/bills";
import { goalProgress } from "@/domain/goals";
import { weeklyRecap } from "@/domain/weekly-recap";
import { formatMoney } from "@/lib/money";
import { db } from "@/server/db/client";
import { aiDrafts } from "@/server/db/schema";
import type { AppData } from "@/domain/types";

const monthSchema = z.object({ month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional() });
const listSchema = z.object({ from: z.iso.date().optional(), to: z.iso.date().optional(), accountId: z.string().optional(), categoryId: z.string().optional(), merchant: z.string().max(80).optional(), limit: z.number().int().min(1).max(50).default(10) });
const transactionDraftSchema = z.object({ type: z.enum(["expense", "income"]), amountMinor: z.number().int().positive().refine(Number.isSafeInteger), accountId: z.string(), categoryId: z.string().nullable(), date: z.iso.date(), merchant: z.string().max(100).default(""), note: z.string().max(500).default("") });
const draftSchema = transactionDraftSchema;
const transferSchema = z.object({ amountMinor: z.number().int().positive().refine(Number.isSafeInteger), fromAccountId: z.string(), toAccountId: z.string(), date: z.iso.date(), feeAmountMinor: z.number().int().nonnegative().default(0), note: z.string().max(500).default("") }).refine((value) => value.fromAccountId !== value.toAccountId);
const budgetSchema = z.object({ amountMinor: z.number().int().positive().refine(Number.isSafeInteger), categoryId: z.string().nullable(), month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/) });
const contributionSchema = z.object({ amountMinor: z.number().int().positive().refine(Number.isSafeInteger), goalId: z.string(), date: z.iso.date(), note: z.string().max(200).default("") });
const toolArgs: Record<string, z.ZodType> = {
  get_accounts_overview: z.object({}), get_spending_summary: monthSchema.extend({ accountId: z.string().optional(), categoryId: z.string().optional() }),
  list_transactions: listSchema, get_budget_status: monthSchema, get_bills: z.object({ status: z.enum(["all", "upcoming", "paid"]).default("all") }),
  get_goals_progress: z.object({}), get_weekly_recap: z.object({ week: z.iso.date().optional() }),
  propose_transaction: draftSchema,
  propose_transfer: transferSchema, propose_budget: budgetSchema, propose_goal_contribution: contributionSchema,
};
export const financialToolDeclarations = Object.entries({
  get_accounts_overview: "Ringkasan saldo akun milik pengguna.", get_spending_summary: "Ringkasan pemasukan dan pengeluaran bulan kalender.", list_transactions: "Daftar transaksi tersaring, maksimal 50.", get_budget_status: "Status budget bulan ini.", get_bills: "Daftar tagihan.", get_goals_progress: "Progress target tabungan.", get_weekly_recap: "Ringkasan transaksi minggu ini.", propose_transaction: "Buat draf pemasukan atau pengeluaran; tidak menyimpan transaksi.", propose_transfer: "Buat draf transfer antar akun milik pengguna.", propose_budget: "Buat draf budget bulanan.", propose_goal_contribution: "Buat draf setoran ke target.",
}).map(([name, description]) => ({ type: "function" as const, name, description, parameters: { type: "object", properties: name === "propose_transaction" ? { type: { type: "string", enum: ["income", "expense"] }, amountMinor: { type: "integer" }, accountId: { type: "string" }, categoryId: { type: ["string", "null"] }, date: { type: "string" }, merchant: { type: "string" }, note: { type: "string" } } : name === "propose_transfer" ? { amountMinor: { type: "integer" }, fromAccountId: { type: "string" }, toAccountId: { type: "string" }, date: { type: "string" }, feeAmountMinor: { type: "integer" }, note: { type: "string" } } : name === "propose_budget" ? { amountMinor: { type: "integer" }, categoryId: { type: ["string", "null"] }, month: { type: "string" } } : name === "propose_goal_contribution" ? { amountMinor: { type: "integer" }, goalId: { type: "string" }, date: { type: "string" }, note: { type: "string" } } : {}, required: name === "propose_transaction" ? ["type", "amountMinor", "accountId", "date"] : name === "propose_transfer" ? ["amountMinor", "fromAccountId", "toAccountId", "date"] : name === "propose_budget" ? ["amountMinor", "month"] : name === "propose_goal_contribution" ? ["amountMinor", "goalId", "date"] : [] } }));

export async function runFinancialTool(name: string, args: unknown, data: AppData, userId: string, userText: string) {
  const schema = toolArgs[name]; if (!schema) throw new Error("Tool tidak tersedia.");
  const input = schema.parse(args) as Record<string, unknown>;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
  switch (name) {
    case "get_accounts_overview": { const totalIdrMinor = totalBalanceIdr(data.accounts, data.transactions, data.rates); return { accounts: data.accounts.map((account) => ({ id: account.id, name: account.name, amountMinor: accountBalance(account, data.transactions), formatted: formatMoney(accountBalance(account, data.transactions), account.currency), currency: account.currency })), totalIdrMinor, totalFormatted: formatMoney(totalIdrMinor) }; }
    case "get_spending_summary": { const month = String(input.month ?? today.slice(0, 7)); const filtered = data.transactions.filter((row) => row.date.startsWith(month) && (!input.accountId || row.accountId === input.accountId) && (!input.categoryId || row.categoryId === input.categoryId)); const summary = summarizeMonth(filtered, month, data.rates); return { month, ...summary, incomeFormatted: formatMoney(summary.incomeMinor), expenseFormatted: formatMoney(summary.expenseMinor), netMinor: summary.incomeMinor - summary.expenseMinor, netFormatted: formatMoney(summary.incomeMinor - summary.expenseMinor) }; }
    case "list_transactions": { const rows = data.transactions.filter((row) => (!input.from || row.date >= input.from) && (!input.to || row.date <= input.to) && (!input.accountId || row.accountId === input.accountId) && (!input.categoryId || row.categoryId === input.categoryId) && (!input.merchant || row.merchant.toLowerCase().includes(String(input.merchant).toLowerCase()))).sort((a,b)=>b.date.localeCompare(a.date)).slice(0, Number(input.limit)); return { transactions: rows.map((row) => ({ ...row, amountFormatted: formatMoney(row.amountMinor, row.currency) })) }; }
    case "get_budget_status": { const month = String(input.month ?? today.slice(0,7)); const status = getMonthBudget({ month, budgets: data.budgets, transactions: data.transactions, categories: data.categories, rates: data.rates, baseCurrency: "IDR", today }); return { ...status, totalLimitFormatted: formatMoney(status.totalLimitMinor), spentFormatted: formatMoney(status.spentMinor), allocations: status.allocations.map((row) => ({ ...row, limitFormatted: formatMoney(row.limitMinor), spentFormatted: formatMoney(row.spentMinor), remainingFormatted: formatMoney(row.remainingMinor) })) }; }
    case "get_bills": { const statuses = billsByStatus(data, today); const filter = String(input.status); const bills = filter === "all" ? Object.values(statuses).flat() : filter === "paid" ? statuses.paid : [...statuses.overdue, ...statuses.today, ...statuses.soon, ...statuses.upcoming]; return { bills: bills.map((bill) => ({ ...bill, amountFormatted: formatMoney(bill.amountMinor, bill.currency) })) }; }
    case "get_goals_progress": return { goals: data.goals.map((goal) => ({ ...goal, ...goalProgress(goal, data.goalContributions, today), targetFormatted: formatMoney(goal.targetAmountMinor, goal.currency) })) };
    case "get_weekly_recap": { const recap = weeklyRecap(data, String(input.week ?? today)); return { ...recap, incomeFormatted: formatMoney(recap.incomeMinor), expenseFormatted: formatMoney(recap.expenseMinor), netFormatted: formatMoney(recap.netMinor) }; }
    case "propose_transaction": {
      const draft = transactionDraftSchema.parse(input);
      if (!data.accounts.some((row) => row.id === draft.accountId) || (draft.categoryId && !data.categories.some((row) => row.id === draft.categoryId && row.kind === draft.type))) throw new Error("Akun atau kategori tidak tersedia.");
      if ((data.accounts.length > 1 && matchAccount(userText, data.accounts)?.id !== draft.accountId) || (data.accounts.length === 1 && data.accounts[0]?.id !== draft.accountId)) throw new Error("Tanyakan akun mana yang ingin digunakan.");
      const [created] = await db.insert(aiDrafts).values({ id: crypto.randomUUID(), userId, kind: "transaction", payload: draft, status: "pending", expiresAt: new Date(Date.now() + 24 * 60 * 60_000) }).returning({ id: aiDrafts.id });
      const parsed = parseNominalId(userText);
      const parsedDate = parseDatePhrase(userText, today);
      return { draftId: created!.id, kind: "transaction", payload: { ...draft, amountWarning: parsed !== null && parsed !== draft.amountMinor, dateWarning: draft.date > today || (parsedDate !== null && parsedDate !== draft.date) } };
    }
    case "propose_transfer": {
      const draft = transferSchema.parse(input), from = data.accounts.find((row) => row.id === draft.fromAccountId), to = data.accounts.find((row) => row.id === draft.toAccountId);
      if (!from || !to || from.currency !== to.currency) throw new Error("Akun transfer tidak tersedia atau mata uangnya berbeda.");
      const mentioned = data.accounts.filter((account) => matchAccount(userText, [account])).map((account) => account.id);
      if (!mentioned.includes(from.id) || !mentioned.includes(to.id)) throw new Error("Tanyakan akun asal dan tujuan transfer.");
      const [created] = await db.insert(aiDrafts).values({ id: crypto.randomUUID(), userId, kind: "transfer", payload: draft, status: "pending", expiresAt: new Date(Date.now() + 86_400_000) }).returning({ id: aiDrafts.id });
      const parsed = parseNominalId(userText);
      return { draftId: created!.id, kind: "transfer", payload: { ...draft, type: "transfer", accountId: from.id, amountWarning: parsed !== null && parsed !== draft.amountMinor, dateWarning: draft.date > today } };
    }
    case "propose_budget": {
      const draft = budgetSchema.parse(input);
      if (draft.categoryId && !data.categories.some((row) => row.id === draft.categoryId && row.kind === "expense")) throw new Error("Kategori budget tidak tersedia.");
      const [created] = await db.insert(aiDrafts).values({ id: crypto.randomUUID(), userId, kind: "budget", payload: draft, status: "pending", expiresAt: new Date(Date.now() + 86_400_000) }).returning({ id: aiDrafts.id });
      return { draftId: created!.id, kind: "budget", payload: draft };
    }
    case "propose_goal_contribution": {
      const draft = contributionSchema.parse(input);
      if (!data.goals.some((row) => row.id === draft.goalId)) throw new Error("Target tidak tersedia.");
      const [created] = await db.insert(aiDrafts).values({ id: crypto.randomUUID(), userId, kind: "goal_contribution", payload: draft, status: "pending", expiresAt: new Date(Date.now() + 86_400_000) }).returning({ id: aiDrafts.id });
      return { draftId: created!.id, kind: "goal_contribution", payload: draft };
    }
    default: throw new Error("Tool tidak tersedia.");
  }
}
