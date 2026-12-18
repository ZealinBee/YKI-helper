// DELETE removes one of the signed-in learner's saved sessions.

import { db } from "@/db";
import { practiceSession } from "@/db/schema";
import { ownedSession } from "@/lib/practice-sessions-server";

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
