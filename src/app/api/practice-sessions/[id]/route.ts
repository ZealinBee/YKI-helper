// One of the signed-in learner's saved sessions.
//   PATCH  { excludeFromStats: boolean } leaves it out of (or puts it back
//          into) their statistics.
//   DELETE removes it.

import { db } from "@/db";
import { practiceSession } from "@/db/schema";
import { ownedSession } from "@/lib/practice-sessions-server";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/practice-sessions/[id]">,
) {
  const { id } = await ctx.params;
  const where = await ownedSession(request, id);
  if (!where) return Response.json({ error: "Not signed in." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { excludeFromStats?: unknown } | null;
  if (typeof body?.excludeFromStats !== "boolean") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const updated = await db
    .update(practiceSession)
    .set({ excludeFromStats: body.excludeFromStats })
    .where(where)
    .returning({ id: practiceSession.id });
  if (updated.length === 0) return Response.json({ error: "Not found." }, { status: 404 });
  return Response.json({ ok: true });
}

export async function DELETE(
  request: Request,
  ctx: RouteContext<"/api/practice-sessions/[id]">,
) {
  const { id } = await ctx.params;
  const where = await ownedSession(request, id);
  if (!where) return Response.json({ error: "Not signed in." }, { status: 401 });

  await db.delete(practiceSession).where(where);
  return Response.json({ ok: true });
}
