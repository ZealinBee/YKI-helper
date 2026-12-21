// Saved practice sessions for signed-in learners, so their history (task,
// transcript and feedback) follows them across devices. The audio recording is
// deliberately NOT stored here: it stays in the IndexedDB of the browser it was
// recorded in (see src/lib/recordings.ts). Signed-out sessions live only in
// IndexedDB and are uploaded here, minus the audio, when the learner signs in.

import { bigint, boolean, index, jsonb, pgTable, real, text } from "drizzle-orm/pg-core";
import type { Feedback, TaskCategory } from "@/lib/speaking-tasks";
import { user } from "./auth-schema";

export const practiceSession = pgTable(
  "practice_session",
  {
    /** Client-generated UUID, the same id the browser copy uses. */
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    taskId: text("task_id").notNull(),
    taskTitle: text("task_title").notNull(),
    taskCategory: text("task_category").$type<TaskCategory>().notNull(),
    taskPrompt: text("task_prompt").notNull(),
    transcript: text("transcript").notNull(),
    feedback: jsonb("feedback").$type<Feedback>().notNull(),
    durationSeconds: real("duration_seconds").notNull(),
    /** The learner chose to leave this answer out of their statistics. */
    excludeFromStats: boolean("exclude_from_stats").notNull().default(false),
    /** Epoch milliseconds, matching the IndexedDB format. */
    createdAt: bigint("created_at", { mode: "number" }).notNull(),
  },
  (table) => [index("practice_session_user_created_idx").on(table.userId, table.createdAt)],
);
