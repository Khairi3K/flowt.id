import { assistantTools } from "./tools";
import { parseQuickEntry } from "@/domain/quick-parse";
import { financialReport } from "@/domain/financial-report";
import { getMonthBudget } from "@/domain/budget";
import { billStatus } from "@/domain/bills";
import { accountBalance } from "@/domain/balances";
import type { AssistantContext, AssistantPart } from "./types";
export function executeAssistantTool(name: string, input: unknown, { data, today }: AssistantContext): AssistantPart | Record<string, unknown> {
  const tool = assistantTools.find((item) => item.name === name);
  if (!tool) throw new Error("Alat tidak dikenal.");
  const args = tool.schema.parse(input) as Record<string, unknown>;
  if (name === "list_accounts") return { accounts: data.accounts.map((account) => ({ ...account, balanceMinor: accountBalance(account, data.transactions) })) };
  if (name === "query_transactions") {
    const rows = data.transactions.filter((tx) => !tx.ownerFlow && !tx.movedToWorkspaceId && (!args.startDate || tx.date >= args.startDate) && (!args.endDate || tx.date <= args.endDate) && (!args.accountId || tx.accountId === args.accountId) && (!args.categoryId || tx.categoryId === args.categoryId) && (!args.type || tx.type === args.type) && (!args.query || (tx.merchant + " " + tx.note).toLowerCase().includes(String(args.query).toLowerCase()))).slice(0, 5);
    return { type: "data", kind: "transactions", payload: { transactions: rows, count: rows.length, filters: { from: args.startDate, to: args.endDate, category: args.categoryId, type: args.type, account: args.accountId, q: args.query } } } satisfies AssistantPart;
  }
  if (name === "get_period_summary") {
    const startDate = String(args.startDate), endDate = String(args.endDate);
    return { type: "data", kind: "summary", payload: { ...financialReport(data, { month: startDate.slice(0, 7), startDate, endDate, accountId: args.accountId ? String(args.accountId) : undefined }) } } satisfies AssistantPart;
  }
  if (name === "get_budget_status") return { ...getMonthBudget({ budgets: data.budgets, transactions: data.transactions, categories: data.categories, rates: data.rates, month: String(args.month ?? today.slice(0, 7)), today, baseCurrency: "IDR" }) };
  if (name === "create_transaction_draft") {
    const quick = parseQuickEntry(String(args.text ?? ""), { accounts: data.accounts, categories: data.categories, today });
    return { type: "draft", kind: "transaction", payload: { type: args.type ?? quick.type, amountMinor: args.amountMinor ?? quick.amountMinor, accountId: args.accountId ?? quick.account?.id ?? "", toAccountId: args.toAccountId ?? "", categoryId: args.categoryId ?? quick.category?.id ?? "", merchant: args.merchant ?? quick.merchant, date: args.date ?? quick.date, note: args.note ?? "" } } satisfies AssistantPart;
  }
  if (name === "create_budget_draft") return { type: "draft", kind: "budget", payload: args } satisfies AssistantPart;
  if (name === "simulate_savings_plan") {
    const monthly = Number(args.monthlyAmountMinor), target = Number(args.targetAmountMinor), months = Math.ceil(target / monthly);
    return { type: "data", kind: "simulation", payload: { monthlyAmountMinor: monthly, targetAmountMinor: target, months, rows: Array.from({ length: Math.min(months, 6) }, (_, i) => ({ month: i + 1, savedMinor: Math.min(target, (i + 1) * monthly) })) } } satisfies AssistantPart;
  }
  if (name === "list_bills") return { type: "data", kind: "bills", payload: { bills: data.bills.map((bill) => ({ ...bill, status: billStatus(bill, data.transactions, today) })) } } satisfies AssistantPart;
  if (name === "list_goals") return { type: "data", kind: "goals", payload: { goals: data.goals } } satisfies AssistantPart;
  if (name === "create_bill_draft") return { type: "draft", kind: "bill", payload: args } satisfies AssistantPart;
  throw new Error("Alat belum tersedia.");
}
