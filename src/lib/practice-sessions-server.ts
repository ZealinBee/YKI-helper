// Server helpers shared by the /api/practice-sessions routes.

import { and, eq } from "drizzle-orm";
import { practiceSession } from "@/db/schema";
import { auth } from "@/lib/auth";

export async function signedInUserId(request: Request): Promise<string | null> {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.id ?? null;
}

/** WHERE clause for one session owned by the signed-in user, or null if signed out. */
export async function ownedSession(request: Request, id: string) {
  const uid = await signedInUserId(request);
  if (!uid) return null;
  return and(eq(practiceSession.id, id), eq(practiceSession.userId, uid));
}
