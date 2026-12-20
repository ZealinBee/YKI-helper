// Product funnel events: one row per step a learner reaches on the way to Pro
// (first rated answer, hitting the free limit, opening /pricing, starting
// Stripe Checkout). Read by the /admin dashboard.
//
// A person is identified the same way as in practice_usage: the account id
// when signed in, else the anonymous visitor cookie. Both are stored when
// known, and a visitor's events are moved onto their account when they sign
// in, so coalesce(user_id, visitor_id) follows one person across sign-in.

import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const funnelEvent = pgTable(
  "funnel_event",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    visitorId: text("visitor_id"),
    props: jsonb("props").$type<Record<string, string | number | boolean>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("funnel_event_name_created_idx").on(table.name, table.createdAt),
    index("funnel_event_user_idx").on(table.userId),
    index("funnel_event_visitor_idx").on(table.visitorId),
  ],
);
