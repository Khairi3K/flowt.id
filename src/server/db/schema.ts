import {
  type AnyPgColumn,
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const id = (name = "id") => text(name).primaryKey();
const instant = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

export const user = pgTable("user", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: instant("created_at").notNull().defaultNow(),
  updatedAt: instant("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: id(),
  expiresAt: instant("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: instant("created_at").notNull().defaultNow(),
  updatedAt: instant("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
}, (table) => [index("session_user_id_idx").on(table.userId)]);

export const account = pgTable("account", {
  id: id(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: instant("access_token_expires_at"),
  refreshTokenExpiresAt: instant("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: instant("created_at").notNull().defaultNow(),
  updatedAt: instant("updated_at").notNull().defaultNow(),
}, (table) => [
  index("account_user_id_idx").on(table.userId),
  uniqueIndex("account_provider_account_idx").on(table.providerId, table.accountId),
]);

export const verification = pgTable("verification", {
  id: id(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: instant("expires_at").notNull(),
  createdAt: instant("created_at").notNull().defaultNow(),
  updatedAt: instant("updated_at").notNull().defaultNow(),
}, (table) => [index("verification_identifier_idx").on(table.identifier)]);

export const userProfiles = pgTable("user_profiles", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  onboardedAt: instant("onboarded_at"),
  plan: text("plan").notNull().default("free"),
  revision: integer("revision").notNull().default(0),
  localImportedAt: instant("local_imported_at"),
}, (table) => [check("user_profiles_plan_check", sql`${table.plan} in ('free', 'premium')`)]);

export const accounts = pgTable("accounts", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  institutionId: text("institution_id").notNull(),
  type: text("type").notNull(),
  currency: text("currency").notNull(),
  openingBalanceMinor: bigint("opening_balance_minor", { mode: "number" }).notNull(),
  color: text("color").notNull(),
  createdAt: instant("created_at").notNull().defaultNow(),
}, (table) => [
  index("accounts_user_id_idx").on(table.userId),
  uniqueIndex("accounts_user_id_id_idx").on(table.userId, table.id),
  check("accounts_type_check", sql`${table.type} in ('bank','ewallet','cash','investment','credit','other')`),
  check("accounts_currency_check", sql`${table.currency} in ('IDR','USD','SGD','MYR')`),
]);

export const categories = pgTable("categories", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  kind: text("kind").notNull(),
  icon: text("icon").notNull(),
  colorGroup: text("color_group").notNull().default("other"),
}, (table) => [
  index("categories_user_id_idx").on(table.userId),
  uniqueIndex("categories_user_id_id_idx").on(table.userId, table.id),
  check("categories_kind_check", sql`${table.kind} in ('income','expense')`),
]);

export const bills = pgTable("bills", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  dueDate: date("due_date", { mode: "string" }).notNull(),
  amountMinor: bigint("amount_minor", { mode: "number" }).notNull(),
  currency: text("currency").notNull(),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "restrict" }),
  recurrence: text("recurrence").notNull(),
  categoryId: text("category_id").notNull().references(() => categories.id, { onDelete: "restrict" }),
  reminderDaysBefore: integer("reminder_days_before").notNull().default(3),
  anchorDay: integer("anchor_day"),
  anchorMonth: integer("anchor_month"),
}, (table) => [
  index("bills_user_id_idx").on(table.userId),
  check("bills_amount_positive", sql`${table.amountMinor} > 0`),
  check("bills_currency_check", sql`${table.currency} in ('IDR','USD','SGD','MYR')`),
  check("bills_recurrence_check", sql`${table.recurrence} in ('once','weekly','monthly','yearly')`),
]);

export const goals = pgTable("goals", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  targetAmountMinor: bigint("target_amount_minor", { mode: "number" }).notNull(),
  currency: text("currency").notNull(),
  dueDate: date("due_date", { mode: "string" }),
  accountId: text("account_id").references(() => accounts.id, { onDelete: "set null" }),
}, (table) => [
  index("goals_user_id_idx").on(table.userId),
  check("goals_target_positive", sql`${table.targetAmountMinor} > 0`),
  check("goals_currency_check", sql`${table.currency} in ('IDR','USD','SGD','MYR')`),
]);

export const budgets = pgTable("budgets", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  categoryId: text("category_id").references(() => categories.id, { onDelete: "set null" }),
  month: text("month").notNull(),
  limitMinor: bigint("limit_minor", { mode: "number" }).notNull(),
  currency: text("currency").notNull(),
}, (table) => [
  index("budgets_user_id_idx").on(table.userId),
  uniqueIndex("budgets_user_month_category_idx").on(table.userId, table.month, table.categoryId).where(sql`${table.categoryId} is not null`),
  uniqueIndex("budgets_user_month_uncategorized_idx").on(table.userId, table.month).where(sql`${table.categoryId} is null`),
  check("budgets_month_check", sql`${table.month} ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'`),
  check("budgets_currency_check", sql`${table.currency} in ('IDR','USD','SGD','MYR')`),
  check("budgets_limit_nonnegative", sql`${table.limitMinor} >= 0`),
]);

export const transactions = pgTable("transactions", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull().references(() => accounts.id, { onDelete: "restrict" }),
  type: text("type").notNull(),
  amountMinor: bigint("amount_minor", { mode: "number" }).notNull(),
  currency: text("currency").notNull(),
  date: date("date", { mode: "string" }).notNull(),
  createdAt: instant("created_at").notNull(),
  merchant: text("merchant").notNull(),
  categoryId: text("category_id").references(() => categories.id, { onDelete: "set null" }),
  note: text("note").notNull().default(""),
  fromAccountId: text("from_account_id").references(() => accounts.id, { onDelete: "restrict" }),
  toAccountId: text("to_account_id").references(() => accounts.id, { onDelete: "restrict" }),
  billId: text("bill_id").references(() => bills.id, { onDelete: "set null" }),
  billDueDate: date("bill_due_date", { mode: "string" }),
  relatedTransactionId: text("related_transaction_id").references((): AnyPgColumn => transactions.id, { onDelete: "set null" }),
  source: text("source"),
  importBatchId: text("import_batch_id"),
}, (table) => [
  index("transactions_user_id_date_idx").on(table.userId, table.date),
  index("transactions_user_id_account_date_idx").on(table.userId, table.accountId, table.date),
  index("transactions_user_id_category_idx").on(table.userId, table.categoryId),
  uniqueIndex("transactions_user_id_id_idx").on(table.userId, table.id),
  check("transactions_type_check", sql`${table.type} in ('income','expense','transfer')`),
  check("transactions_amount_positive", sql`${table.amountMinor} > 0`),
  check("transactions_currency_check", sql`${table.currency} in ('IDR','USD','SGD','MYR')`),
  check("transactions_transfer_accounts_check", sql`${table.type} <> 'transfer' or (${table.fromAccountId} is not null and ${table.toAccountId} is not null and ${table.fromAccountId} <> ${table.toAccountId})`),
]);

export const goalContributions = pgTable("goal_contributions", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  goalId: text("goal_id").notNull().references(() => goals.id, { onDelete: "cascade" }),
  date: date("date", { mode: "string" }).notNull(),
  amountMinor: bigint("amount_minor", { mode: "number" }).notNull(),
  currency: text("currency").notNull(),
  note: text("note").notNull().default(""),
}, (table) => [index("goal_contributions_user_goal_date_idx").on(table.userId, table.goalId, table.date), check("goal_contributions_amount_positive", sql`${table.amountMinor} > 0`), check("goal_contributions_currency_check", sql`${table.currency} in ('IDR','USD','SGD','MYR')`)]);

export const exchangeRates = pgTable("exchange_rates", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  currency: text("currency").notNull(),
  idrPerUnit: integer("idr_per_unit").notNull(),
  asOfDate: date("as_of_date", { mode: "string" }),
}, (table) => [uniqueIndex("exchange_rates_user_currency_idx").on(table.userId, table.currency), check("exchange_rates_currency_check", sql`${table.currency} in ('IDR','USD','SGD','MYR')`), check("exchange_rates_rate_positive", sql`${table.idrPerUnit} > 0`)]);

export const userSettings = pgTable("user_settings", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  settings: jsonb("settings").notNull(),
  updatedAt: instant("updated_at").notNull().defaultNow(),
});

export const conversations = pgTable("conversations", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  messages: jsonb("messages").notNull(),
  createdAt: instant("created_at").notNull(),
  updatedAt: instant("updated_at").notNull(),
  modelId: text("model_id"),
}, (table) => [index("conversations_user_updated_idx").on(table.userId, table.updatedAt)]);

export const assistantQuota = pgTable("assistant_quota", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  date: date("date", { mode: "string" }).notNull(),
  count: integer("count").notNull().default(0),
}, (table) => [uniqueIndex("assistant_quota_user_date_idx").on(table.userId, table.date), check("assistant_quota_count_nonnegative", sql`${table.count} >= 0`)]);

export const aiUploadQuota = pgTable("ai_upload_quota", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  month: text("month").notNull(),
  count: integer("count").notNull().default(0),
  dailyDate: date("daily_date", { mode: "string" }),
  dailyCount: integer("daily_count").notNull().default(0),
}, (table) => [uniqueIndex("ai_upload_quota_user_month_idx").on(table.userId, table.month), check("ai_upload_quota_count_nonnegative", sql`${table.count} >= 0`), check("ai_upload_quota_daily_count_nonnegative", sql`${table.dailyCount} >= 0`)]);

export const aiDrafts = pgTable("ai_drafts", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  payload: jsonb("payload").notNull(),
  status: text("status").notNull().default("pending"),
  expiresAt: instant("expires_at").notNull(),
  createdAt: instant("created_at").notNull().defaultNow(),
  processedAt: instant("processed_at"),
  resultId: text("result_id"),
}, (table) => [index("ai_drafts_user_status_idx").on(table.userId, table.status), index("ai_drafts_expiry_idx").on(table.expiresAt), check("ai_drafts_kind_check", sql`${table.kind} in ('transaction','transfer','budget','goal_contribution')`), check("ai_drafts_status_check", sql`${table.status} in ('pending','confirmed','rejected','expired')`)]);

export const importBatches = pgTable("import_batches", {
  id: text("id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  createdAt: instant("created_at").notNull().defaultNow(),
}, (table) => [uniqueIndex("import_batches_user_id_id_idx").on(table.userId, table.id)]);

export const sharedViews = pgTable("shared_views", {
  id: id(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  accountIds: jsonb("account_ids").notNull(),
  includeSummary: boolean("include_summary").notNull().default(false),
  expiresAt: instant("expires_at").notNull(),
  revokedAt: instant("revoked_at"),
  createdAt: instant("created_at").notNull().defaultNow(),
}, (table) => [index("shared_views_user_id_idx").on(table.userId), index("shared_views_expiry_idx").on(table.expiresAt)]);

export const schema = {
  user, session, account, verification, userProfiles, accounts, categories, bills, goals,
  budgets, transactions, goalContributions, exchangeRates, userSettings, conversations,
  assistantQuota, aiUploadQuota, aiDrafts, importBatches, sharedViews,
};
