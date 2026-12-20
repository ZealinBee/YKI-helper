// One-off Pro passes (the YKI Prep Pass): one row per paid Stripe Checkout
// Session in payment mode. A pass grants Pro from `startsAt` to `endsAt`;
// buying another while one is running starts it when the current one ends.
// The unique checkout session id makes granting idempotent, since both the
// webhook and the success redirect try to grant.

import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const prepPass = pgTable(
  "prep_pass",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    stripeCheckoutSessionId: text("stripe_checkout_session_id").notNull().unique(),
    days: integer("days").notNull(),
    /** Amount paid in cents (0 if a 100%-off code was used). */
    amountTotal: integer("amount_total").notNull(),
    currency: text("currency").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("prep_pass_user_ends_idx").on(table.userId, table.endsAt)],
);
