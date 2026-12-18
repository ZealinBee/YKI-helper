CREATE TABLE "completed_task" (
	"user_id" text NOT NULL,
	"task_id" text NOT NULL,
	"completed_at" bigint NOT NULL,
	CONSTRAINT "completed_task_user_id_task_id_pk" PRIMARY KEY("user_id","task_id")
);
--> statement-breakpoint
ALTER TABLE "practice_usage" ALTER COLUMN "user_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "practice_usage" ADD COLUMN "visitor_id" text;--> statement-breakpoint
ALTER TABLE "practice_usage" ADD COLUMN "ip_hash" text;--> statement-breakpoint
ALTER TABLE "completed_task" ADD CONSTRAINT "completed_task_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "practice_usage_visitor_created_idx" ON "practice_usage" USING btree ("visitor_id","created_at");--> statement-breakpoint
CREATE INDEX "practice_usage_ip_created_idx" ON "practice_usage" USING btree ("ip_hash","created_at");