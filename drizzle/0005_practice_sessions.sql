CREATE TABLE "practice_session" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"task_id" text NOT NULL,
	"task_title" text NOT NULL,
	"task_category" text NOT NULL,
	"task_prompt" text NOT NULL,
	"transcript" text NOT NULL,
	"feedback" jsonb NOT NULL,
	"audio" "bytea" NOT NULL,
	"mime_type" text NOT NULL,
	"duration_seconds" real NOT NULL,
	"created_at" bigint NOT NULL
);
--> statement-breakpoint
ALTER TABLE "practice_session" ADD CONSTRAINT "practice_session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "practice_session_user_created_idx" ON "practice_session" USING btree ("user_id","created_at");