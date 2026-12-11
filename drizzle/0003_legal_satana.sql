ALTER TABLE "budgets" DROP CONSTRAINT "budgets_month_check";--> statement-breakpoint
ALTER TABLE "bills" ADD CONSTRAINT "bills_currency_check" CHECK ("bills"."currency" in ('IDR','USD','SGD','MYR'));--> statement-breakpoint
ALTER TABLE "budgets" ADD CONSTRAINT "budgets_month_check" CHECK ("budgets"."month" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$');--> statement-breakpoint
ALTER TABLE "goals" ADD CONSTRAINT "goals_currency_check" CHECK ("goals"."currency" in ('IDR','USD','SGD','MYR'));