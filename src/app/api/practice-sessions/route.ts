// Saved practice sessions for the signed-in learner: task, transcript and
// feedback only. The audio never leaves the browser it was recorded in.
//   GET   lists them, newest first.
//   POST  JSON session saves one. Idempotent on the session id, so a retried
//         upload is harmless.
// Deletion and the "include in statistics" toggle live in ./[id].

import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { practiceSession } from "@/db/schema";
import { signedInUserId as userId } from "@/lib/practice-sessions-server";
import { CATEGORY_ORDER, type Feedback, type TaskCategory } from "@/lib/speaking-tasks";

// A session is a few KB of text; this leaves ample room for long answers.
const MAX_BODY_BYTES = 256 * 1024;
// Far beyond real use, but bounds how much storage one account can take.
const MAX_SESSIONS_PER_USER = 2000;
const MAX_TEXT = 20_000;
const MAX_FEEDBACK_JSON = 100_000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

const SUMMARY_COLUMNS = {
  id: practiceSession.id,
  taskId: practiceSession.taskId,
  taskTitle: practiceSession.taskTitle,
  taskCategory: practiceSession.taskCategory,
  taskPrompt: practiceSession.taskPrompt,
  transcript: practiceSession.transcript,
  feedback: practiceSession.feedback,
  durationSeconds: practiceSession.durationSeconds,
  createdAt: practiceSession.createdAt,
  excludeFromStats: practiceSession.excludeFromStats,
};

export async function GET(request: Request) {
  const uid = await userId(request);
  if (!uid) return error("Not signed in.", 401);

  const sessions = await db
    .select(SUMMARY_COLUMNS)
    .from(practiceSession)
    .where(eq(practiceSession.userId, uid))
    .orderBy(desc(practiceSession.createdAt));
  return Response.json({ sessions });
}

function str(value: unknown, max: number): string | null {
  return typeof value === "string" && value.length <= max ? value : null;
}

function isFeedback(value: unknown): value is Feedback {
  if (!value || typeof value !== "object") return false;
  const f = value as Record<string, unknown>;
  return (
    typeof f.level === "number" &&
    typeof f.levelLabel === "string" &&
    typeof f.overall === "string" &&
    Array.isArray(f.strengths) &&
    Array.isArray(f.corrections) &&
    Array.isArray(f.tips) &&
    JSON.stringify(value).length <= MAX_FEEDBACK_JSON
  );
}

export async function POST(request: Request) {
  const uid = await userId(request);
  if (!uid) return error("Not signed in.", 401);

  const raw = await request.text().catch(() => "");
  if (raw.length > MAX_BODY_BYTES) return error("The session is too large to save.", 413);

  let meta: Record<string, unknown>;
  try {
    meta = JSON.parse(raw) as Record<string, unknown>;
    if (!meta || typeof meta !== "object") throw new Error();
  } catch {
    return error("Invalid session details.", 400);
  }

  const id = str(meta.id, 64);
  const taskId = str(meta.taskId, 200);
  const taskTitle = str(meta.taskTitle, 500);
  const taskPrompt = str(meta.taskPrompt, MAX_TEXT);
  const transcript = str(meta.transcript, MAX_TEXT);
  const taskCategory = meta.taskCategory as TaskCategory;
  const { durationSeconds, createdAt, feedback } = meta;
  if (
    !id ||
    !UUID.test(id) ||
    !taskId ||
    !taskTitle ||
    taskPrompt === null ||
    transcript === null ||
    !CATEGORY_ORDER.includes(taskCategory) ||
    typeof durationSeconds !== "number" ||
    !Number.isFinite(durationSeconds) ||
    durationSeconds < 0 ||
    typeof createdAt !== "number" ||
    !Number.isFinite(createdAt) ||
    !isFeedback(feedback)
  ) {
    return error("Invalid session details.", 400);
  }

  // Already saved (a retried upload): nothing to do.
  const [existing] = await db
    .select({ userId: practiceSession.userId })
    .from(practiceSession)
    .where(eq(practiceSession.id, id));
  if (existing) {
    if (existing.userId !== uid) return error("Conflict.", 409);
    // A retry after a lost response: the learner may have changed whether
    // this session counts in the meantime, so apply this upload's choice.
    if (typeof meta.excludeFromStats === "boolean") {
      await db
        .update(practiceSession)
        .set({ excludeFromStats: meta.excludeFromStats })
        .where(eq(practiceSession.id, id));
    }
    return Response.json({ ok: true });
  }

  const [{ total }] = await db
    .select({ total: count() })
    .from(practiceSession)
    .where(eq(practiceSession.userId, uid));
  if (total >= MAX_SESSIONS_PER_USER) {
    return error(
      `You have ${MAX_SESSIONS_PER_USER} saved sessions. Delete some old ones to save new sessions to your account.`,
      507,
    );
  }

  await db
    .insert(practiceSession)
    .values({
      id,
      userId: uid,
      taskId,
      taskTitle,
      taskCategory,
      taskPrompt,
      transcript,
      feedback,
      durationSeconds,
      createdAt: Math.round(createdAt),
      excludeFromStats: meta.excludeFromStats === true,
    })
    .onConflictDoNothing();
  return Response.json({ ok: true }, { status: 201 });
}

