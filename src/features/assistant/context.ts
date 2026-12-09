import { accountBalance } from "@/domain/balances";
import { summarizeMonth } from "@/domain/monthly-summary";
import { getMonthBudget } from "@/domain/budget";
import type { AssistantContext } from "./types";
export function buildAssistantContext({ data, today }: AssistantContext) {
  const summary = summarizeMonth(data.transactions, today.slice(0, 7), data.rates);
  const budget = getMonthBudget({ budgets: data.budgets, transactions: data.transactions, categories: data.categories, rates: data.rates, month: today.slice(0, 7), today, baseCurrency: "IDR" });
  return { nickname: data.profile.name.trim().split(/\s+/)[0] ?? "", baseCurrency: "IDR" as const, today,
    accounts: data.accounts.map((a) => ({ id: a.id, name: a.name, currency: a.currency, balanceMinor: accountBalance(a, data.transactions) })),
    month: { incomeMinor: summary.incomeMinor, expenseMinor: summary.expenseMinor, netMinor: summary.incomeMinor - summary.expenseMinor },
    budget: { month: today.slice(0, 7), totalMinor: budget.totalLimitMinor, spentMinor: budget.spentMinor, remainingMinor: budget.remainingMinor } };
}
