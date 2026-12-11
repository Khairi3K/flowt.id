CREATE TABLE "ai_upload_quota" (
	"user_id" text NOT NULL,
	"month" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "ai_upload_quota_count_nonnegative" CHECK ("ai_upload_quota"."count" >= 0)
);
--> statement-breakpoint
ALTER TABLE "ai_upload_quota" ADD CONSTRAINT "ai_upload_quota_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ai_upload_quota_user_month_idx" ON "ai_upload_quota" USING btree ("user_id","month");