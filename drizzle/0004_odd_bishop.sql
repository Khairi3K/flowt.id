CREATE TABLE "ai_drafts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"kind" text NOT NULL,
	"payload" jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone,
	"result_id" text,
	CONSTRAINT "ai_drafts_kind_check" CHECK ("ai_drafts"."kind" in ('transaction','transfer','budget','goal_contribution')),
	CONSTRAINT "ai_drafts_status_check" CHECK ("ai_drafts"."status" in ('pending','confirmed','rejected','expired'))
);
--> statement-breakpoint
ALTER TABLE "ai_drafts" ADD CONSTRAINT "ai_drafts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_drafts_user_status_idx" ON "ai_drafts" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "ai_drafts_expiry_idx" ON "ai_drafts" USING btree ("expires_at");