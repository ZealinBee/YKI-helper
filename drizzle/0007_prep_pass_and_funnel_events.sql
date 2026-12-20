CREATE TABLE "funnel_event" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"user_id" text,
	"visitor_id" text,
	"props" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prep_pass" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"stripe_checkout_session_id" text NOT NULL,
	"days" integer NOT NULL,
	"amount_total" integer NOT NULL,
	"currency" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "prep_pass_stripe_checkout_session_id_unique" UNIQUE("stripe_checkout_session_id")
);
--> statement-breakpoint
ALTER TABLE "funnel_event" ADD CONSTRAINT "funnel_event_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prep_pass" ADD CONSTRAINT "prep_pass_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "funnel_event_name_created_idx" ON "funnel_event" USING btree ("name","created_at");--> statement-breakpoint
CREATE INDEX "funnel_event_user_idx" ON "funnel_event" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "funnel_event_visitor_idx" ON "funnel_event" USING btree ("visitor_id");--> statement-breakpoint
CREATE INDEX "prep_pass_user_ends_idx" ON "prep_pass" USING btree ("user_id","ends_at");