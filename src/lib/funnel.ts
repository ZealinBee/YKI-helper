// Funnel tracking: the four steps between trying the app and paying for Pro.
//
//   first_rated_answer  the first answer the AI rated (server, /api/evaluate)
//   limit_hit           ran out of free answers (server, /api/evaluate and
//                       /api/transcribe); props.wall says which allowance:
//                       "anonymous" (sign in for more) or "account" (go Pro)
//   pricing_view        opened /pricing (browser beacon, /api/events)
//   checkout_start      clicked through to Stripe Checkout (browser beacon)
//
// Events are first-party rows in Postgres (no cookies beyond the existing
// visitor cookie, nothing sent to third parties). Tracking never throws: a
// failed insert is logged and the request carries on.

import { and, eq, isNull, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { funnelEvent } from "@/db/schema";
import type { PracticeSubject } from "@/lib/usage";

export const FUNNEL_STEPS = [
  { name: "first_rated_answer", label: "First rated answer" },
  { name: "limit_hit", label: "Hit the free limit" },
  { name: "pricing_view", label: "Opened pricing" },
  { name: "checkout_start", label: "Started checkout" },
] as const;

export type FunnelEventName = (typeof FUNNEL_STEPS)[number]["name"];
export type EventProps = Record<string, string | number | boolean>;

/** Events the browser may report through /api/events. */
export const CLIENT_EVENTS: ReadonlySet<FunnelEventName> = new Set(["pricing_view", "checkout_start"]);

function ids(subject: PracticeSubject) {
  return subject.kind === "user"
    ? { userId: subject.userId, visitorId: subject.visitorId ?? null }
    : { userId: null, visitorId: subject.visitorId };
}

/** Rows belonging to this person (account or visitor cookie). */
function personFilter(subject: PracticeSubject): SQL | undefined {
  const { userId, visitorId } = ids(subject);
  if (userId && visitorId) return or(eq(funnelEvent.userId, userId), eq(funnelEvent.visitorId, visitorId));
  if (userId) return eq(funnelEvent.userId, userId);
  return eq(funnelEvent.visitorId, visitorId!);
}

/** Record one event. */
export async function trackEvent(
  name: FunnelEventName,
  subject: PracticeSubject,
  props?: EventProps,
): Promise<void> {
  try {
    await db.insert(funnelEvent).values({ id: crypto.randomUUID(), name, ...ids(subject), props: props ?? null });
  } catch (err) {
    console.error(`funnel: couldn't record ${name}`, err);
  }
}

/**
 * Record an event only the first time this person reaches it. With `props`,
 * "first time" means the first event with those props (so hitting the
 * anonymous wall and later the account wall are two events).
 */
export async function trackOnce(
  name: FunnelEventName,
  subject: PracticeSubject,
  props?: EventProps,
): Promise<void> {
  try {
    const [seen] = await db
      .select({ id: funnelEvent.id })
      .from(funnelEvent)
      .where(
        and(
          eq(funnelEvent.name, name),
          personFilter(subject),
          props ? sql`${funnelEvent.props} @> ${JSON.stringify(props)}::jsonb` : undefined,
        ),
      )
      .limit(1);
    if (seen) return;
  } catch (err) {
    console.error(`funnel: couldn't check ${name}`, err);
    return;
  }
  await trackEvent(name, subject, props);
}

/** Which free allowance a subject runs into. */
export function limitWall(subject: PracticeSubject): "anonymous" | "account" {
  return subject.kind === "user" ? "account" : "anonymous";
}

/**
 * Move a visitor's anonymous events onto the account they signed in to, so
 * one person's funnel isn't split in two. Idempotent; cheap once claimed.
 */
export async function claimVisitorEvents(visitorId: string, userId: string): Promise<void> {
  try {
    await db
      .update(funnelEvent)
      .set({ userId })
      .where(and(eq(funnelEvent.visitorId, visitorId), isNull(funnelEvent.userId)));
  } catch (err) {
    console.error("funnel: couldn't claim visitor events", err);
  }
}
