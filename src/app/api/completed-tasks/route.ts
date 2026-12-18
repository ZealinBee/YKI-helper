// Done-marks for the signed-in learner.
//   POST { done: { [taskId]: epochMs } } merges the browser's marks into the
//        account (never removes any) and returns the combined set.
//   PUT  { taskId, done } marks or unmarks one task.

import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { completedTask } from "@/db/schema";
import { auth } from "@/lib/auth";
import { SPEAKING_TASKS } from "@/lib/speaking-tasks";

const TASK_IDS = new Set(SPEAKING_TASKS.map((t) => t.id));

async function userId(request: Request): Promise<string | null> {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.id ?? null;
}

function unauthorized() {
  return Response.json({ error: "Not signed in." }, { status: 401 });
}

export async function POST(request: Request) {
  const uid = await userId(request);
  if (!uid) return unauthorized();

  const body = (await request.json().catch(() => null)) as { done?: unknown } | null;
  const incoming =
    body?.done && typeof body.done === "object" ? (body.done as Record<string, unknown>) : {};
  const rows = Object.entries(incoming)
    .filter(([taskId, at]) => TASK_IDS.has(taskId) && typeof at === "number" && Number.isFinite(at))
    .map(([taskId, at]) => ({ userId: uid, taskId, completedAt: Math.round(at as number) }));

  if (rows.length > 0) {
    // Keep whichever mark the account already has; only add new ones.
    await db.insert(completedTask).values(rows).onConflictDoNothing();
  }

  const all = await db
    .select({ taskId: completedTask.taskId, completedAt: completedTask.completedAt })
    .from(completedTask)
    .where(eq(completedTask.userId, uid));
  return Response.json({
    done: Object.fromEntries(all.map((r) => [r.taskId, r.completedAt])),
  });
}

export async function PUT(request: Request) {
  const uid = await userId(request);
  if (!uid) return unauthorized();

  const body = (await request.json().catch(() => null)) as
    | { taskId?: unknown; done?: unknown }
    | null;
  const taskId = typeof body?.taskId === "string" ? body.taskId : "";
  if (!TASK_IDS.has(taskId) || typeof body?.done !== "boolean") {
    return Response.json({ error: "Invalid task." }, { status: 400 });
  }

  if (body.done) {
    await db
      .insert(completedTask)
      .values({ userId: uid, taskId, completedAt: Date.now() })
      .onConflictDoNothing();
  } else {
    await db
      .delete(completedTask)
      .where(and(eq(completedTask.userId, uid), eq(completedTask.taskId, taskId)));
  }
  return Response.json({ ok: true });
}
