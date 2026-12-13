export type Currency = "IDR" | "USD" | "SGD" | "MYR";
export const currencyExponent: Record<Currency, number> = {
  IDR: 0,
  USD: 2,
  SGD: 2,
  MYR: 2,
};
export type AccountType =
  "bank" | "ewallet" | "cash" | "investment" | "credit" | "other";
export type TransactionType = "income" | "expense" | "transfer";

export interface UserProfile {
  id: string;
  name: string;
  onboardedAt: string | null;
  plan?: "free" | "premium";
}
export interface AuthUser {
  id: string;
  name: string;
  email: string;
}
export interface AuthSession {
  id: string;
  user: AuthUser;
  createdAt: string;
}
export interface Account {
  id: string;
  name: string;
  institutionId: string;
  type: AccountType;
  currency: Currency;
  openingBalanceMinor: number;
  color: string;
}
export interface Category {
  id: string;
  name: string;
  kind: "income" | "expense";
  icon: string;
  colorGroup?: "food" | "transport" | "homeBills" | "shopping" | "healthEducation" | "lifestyle" | "familySocial" | "finance" | "other" | "income";
}
export interface Transaction {
  id: string;
  accountId: string;
  type: TransactionType;
  amountMinor: number;
  currency: Currency;
  date: string;
  createdAt: string;
  merchant: string;
  categoryId: string | null;
  note: string;
  fromAccountId?: string;
  toAccountId?: string;
  billId?: string;
  billDueDate?: string;
  relatedTransactionId?: string;
  ownerFlow?: "contribution" | "withdrawal";
  ownerFlowId?: string;
  movedToWorkspaceId?: string;
  source?: "manual" | "assistant" | "upload";
  importBatchId?: string;
}
export interface Budget {
  id: string;
  categoryId: string | null;
  month: string;
  limitMinor: number;
  currency: Currency;
}
export interface Bill {
  id: string;
  name: string;
  dueDate: string;
  amountMinor: number;
  currency: Currency;
  accountId: string;
  recurrence: BillRecurrence;
  categoryId: string;
  reminderDaysBefore: number;
  anchorDay?: number;
  anchorMonth?: number;
}
export type BillRecurrence = "once" | "weekly" | "monthly" | "yearly";
export interface Goal {
  id: string;
  name: string;
  targetAmountMinor: number;
  currency: Currency;
  dueDate?: string;
  accountId?: string;
}
export interface GoalContribution {
  id: string;
  goalId: string;
  date: string;
  amountMinor: number;
  currency: Currency;
  note: string;
}
export interface ExchangeRate {
  currency: Currency;
  idrPerUnit: number;
  asOfDate?: string;
}
export interface AppData {
  profile: UserProfile;
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  bills: Bill[];
  goals: Goal[];
  goalContributions: GoalContribution[];
  rates: ExchangeRate[];
}
