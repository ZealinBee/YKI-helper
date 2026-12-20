// Shared guard for the paid AI routes. Signed-out visitors are identified by
// an anonymous cookie and get the first few free answers without an account;
// after that a free account unlocks the rest, and Pro is unlimited.

import { createHmac } from "node:crypto";
import { isIPv4, isIPv6 } from "node:net";
import { cookies } from "next/headers";
import { after } from "next/server";
import { auth } from "@/lib/auth";
import { claimVisitorEvents, limitWall, trackOnce } from "@/lib/funnel";
import { freeLimitMessage } from "@/lib/site";
import { claimVisitorUsage, getUsage, type PracticeSubject } from "@/lib/usage";

const VISITOR_COOKIE = "yki_visitor";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function practiceLimitReached(subject: PracticeSubject) {
  const signedIn = subject.kind === "user";
  after(() => trackOnce("limit_hit", subject, { wall: limitWall(subject) }));
  return Response.json(
    { error: freeLimitMessage(signedIn), code: signedIn ? "FREE_LIMIT" : "SIGN_IN_REQUIRED" },
    { status: 429 },
  );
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

/**
 * The part of an IP that identifies one network. IPv4 addresses are used
 * whole. IPv6 connections usually get a whole /64 block and can rotate
 * through it freely, so IPv6 is reduced to its first four groups; otherwise
 * switching addresses would get around the per-IP cap.
 */
export function ipBucket(ip: string): string | null {
  const addr = ip.trim().replace(/^\[|\]$/g, "").split("%")[0].toLowerCase();
  if (isIPv4(addr)) return addr;
  if (!isIPv6(addr)) return null;

  // IPv4-mapped IPv6 (::ffff:1.2.3.4) is really an IPv4 client.
  const mapped = addr.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return mapped[1];

  // Expand "::" so the first four groups can be read off.
  const [head, tail] = addr.split("::");
  const headGroups = head ? head.split(":") : [];
  const tailGroups = tail ? tail.split(":") : [];
  const groups =
    tail === undefined
      ? headGroups
      : [...headGroups, ...Array(8 - headGroups.length - tailGroups.length).fill("0"), ...tailGroups];
  return `${groups
    .slice(0, 4)
    .map((g) => parseInt(g, 16).toString(16))
    .join(":")}::/64`;
}

// Keyed hash so the raw IP is never stored, and the hashes can't be reversed
// by brute-forcing the IPv4 space without the server secret.
function hashIp(request: Request): string | null {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim();
  const bucket = ip ? ipBucket(ip) : null;
  if (!bucket) return null;
  const secret = process.env.BETTER_AUTH_SECRET ?? "yki-dev-secret";
  return createHmac("sha256", secret).update(bucket).digest("hex");
}

/**
 * Who this request's practices count against: the signed-in user, or an
 * anonymous visitor (issuing the visitor cookie on first use). Must be called
 * from a Route Handler so the cookie can be set.
 */
export async function getPracticeSubject(request: Request): Promise<PracticeSubject> {
  const session = await auth.api.getSession({ headers: request.headers });
  const store = await cookies();
  if (session) {
    // Answers given before signing in count toward the account's allowance.
    const previous = store.get(VISITOR_COOKIE)?.value;
    if (previous && UUID_RE.test(previous)) {
      await Promise.all([
        claimVisitorUsage(previous, session.user.id),
        claimVisitorEvents(previous, session.user.id),
      ]);
      return { kind: "user", userId: session.user.id, visitorId: previous };
    }
    return { kind: "user", userId: session.user.id };
  }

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

/** The practice subject, or a Response to return when the free answers are used up. */
export async function requirePracticeAccess(
  request: Request,
): Promise<{ subject: PracticeSubject } | { denied: Response }> {
  const subject = await getPracticeSubject(request);
  const usage = await getUsage(subject);
  if (usage.remaining === 0) return { denied: practiceLimitReached(subject) };
  return { subject };
}
