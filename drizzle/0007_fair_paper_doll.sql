ALTER TABLE "ai_upload_quota" ADD COLUMN "daily_date" date;--> statement-breakpoint
ALTER TABLE "ai_upload_quota" ADD COLUMN "daily_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_upload_quota" ADD CONSTRAINT "ai_upload_quota_daily_count_nonnegative" CHECK ("ai_upload_quota"."daily_count" >= 0);