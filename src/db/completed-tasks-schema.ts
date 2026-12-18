// Speaking tasks a signed-in learner has marked as done, so the marks follow
// their account across browsers. Signed-out marks live only in localStorage
// and are merged in here when the learner signs in.

import { bigint, pgTable, primaryKey, text } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const completedTask = pgTable(
  "completed_task",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    taskId: text("task_id").notNull(),
    /** Epoch milliseconds, matching the localStorage format. */
    completedAt: bigint("completed_at", { mode: "number" }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.taskId] })],
);
