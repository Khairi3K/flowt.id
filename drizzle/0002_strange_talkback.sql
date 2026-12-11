DROP INDEX "budgets_user_month_category_idx";--> statement-breakpoint
ALTER TABLE "user_profiles" ADD COLUMN "local_imported_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_related_transaction_id_transactions_id_fk" FOREIGN KEY ("related_transaction_id") REFERENCES "public"."transactions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "budgets_user_month_uncategorized_idx" ON "budgets" USING btree ("user_id","month") WHERE "budgets"."category_id" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "budgets_user_month_category_idx" ON "budgets" USING btree ("user_id","month","category_id") WHERE "budgets"."category_id" is not null;--> statement-breakpoint
ALTER TABLE "budgets" ADD CONSTRAINT "budgets_month_check" CHECK ("budgets"."month" ~ '^\d{4}-\d{2}$');--> statement-breakpoint
ALTER TABLE "budgets" ADD CONSTRAINT "budgets_currency_check" CHECK ("budgets"."currency" in ('IDR','USD','SGD','MYR'));--> statement-breakpoint
ALTER TABLE "exchange_rates" ADD CONSTRAINT "exchange_rates_currency_check" CHECK ("exchange_rates"."currency" in ('IDR','USD','SGD','MYR'));--> statement-breakpoint
ALTER TABLE "exchange_rates" ADD CONSTRAINT "exchange_rates_rate_positive" CHECK ("exchange_rates"."idr_per_unit" > 0);--> statement-breakpoint
ALTER TABLE "goal_contributions" ADD CONSTRAINT "goal_contributions_currency_check" CHECK ("goal_contributions"."currency" in ('IDR','USD','SGD','MYR'));