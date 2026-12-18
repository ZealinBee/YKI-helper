// One row per rated practice answer, used to enforce the free daily limit.
// Signed-in users are counted by user id. Signed-out visitors are counted by
// an anonymous visitor cookie, with a hashed IP as a looser backstop against
// clearing cookies.

import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const practiceUsage = pgTable(
  "practice_usage",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    visitorId: text("visitor_id"),
    ipHash: text("ip_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("practice_usage_user_created_idx").on(table.userId, table.createdAt),
    index("practice_usage_visitor_created_idx").on(table.visitorId, table.createdAt),
    index("practice_usage_ip_created_idx").on(table.ipHash, table.createdAt),
  ],
);
