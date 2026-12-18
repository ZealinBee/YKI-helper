// Shared guard for the paid AI routes. No account is needed: signed-out
// visitors are identified by an anonymous cookie and get the same free daily
// practices as free accounts. Signing in only matters for Pro (unlimited).

import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { FREE_DAILY_LIMIT, getUsage, type PracticeSubject } from "@/lib/usage";

export const LIMIT_MESSAGE = `You've used your ${FREE_DAILY_LIMIT} free practices for today. Go unlimited with Pro, or come back tomorrow.`;

const VISITOR_COOKIE = "yki_visitor";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function dailyLimitReached() {
  return Response.json({ error: LIMIT_MESSAGE, code: "DAILY_LIMIT" }, { status: 429 });
}

export function transcriptionLimitReached() {
  return Response.json(
    {
      error: "You've reached today's limit for recordings. Please come back tomorrow.",
      code: "TRANSCRIBE_LIMIT",
    },
    { status: 429 },
  );
}

// Keyed hash so the raw IP is never stored, and the hashes can't be reversed
// by brute-forcing the IPv4 space without the server secret.
function hashIp(request: Request): string | null {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim();
  if (!ip) return null;
  const secret = process.env.BETTER_AUTH_SECRET ?? "yki-dev-secret";
  return createHmac("sha256", secret).update(ip).digest("hex");
}

/**
 * Who this request's practices count against: the signed-in user, or an
 * anonymous visitor (issuing the visitor cookie on first use). Must be called
 * from a Route Handler so the cookie can be set.
 */
export async function getPracticeSubject(request: Request): Promise<PracticeSubject> {
  const session = await auth.api.getSession({ headers: request.headers });
  if (session) return { kind: "user", userId: session.user.id };

  const store = await cookies();
  let visitorId = store.get(VISITOR_COOKIE)?.value;
  if (!visitorId || !UUID_RE.test(visitorId)) {
    visitorId = crypto.randomUUID();
    store.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return { kind: "visitor", visitorId, ipHash: hashIp(request) };
}

/** The practice subject, or a Response to return when today's limit is used up. */
export async function requirePracticeAccess(
  request: Request,
): Promise<{ subject: PracticeSubject } | { denied: Response }> {
  const subject = await getPracticeSubject(request);
  const usage = await getUsage(subject);
  if (usage.remaining === 0) return { denied: dailyLimitReached() };
  return { subject };
}
