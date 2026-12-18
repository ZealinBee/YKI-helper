// Free-tier daily practice limit. A "practice" is one rated answer
// (/api/evaluate). Anyone can practise without an account; Pro subscribers
// (who must sign in to pay) are unlimited. The day resets at midnight
// Helsinki time.

import { and, count, eq, gte, isNull, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { practiceUsage } from "@/db/schema";
import { billingEnabled } from "@/lib/stripe";
import { isPro } from "@/lib/subscription";
import { FREE_DAILY_LIMIT } from "@/lib/site";

// Defined in site.ts so public pages can quote it without importing the db.
export { FREE_DAILY_LIMIT };

/**
 * Rated answers a single IP may get per day without signing in, across all
 * visitor cookies. Generous so a class or household sharing one network isn't
 * blocked, but it stops someone clearing cookies to practise for free forever.
 */
const ANON_IP_DAILY_LIMIT = 20;

/** Who a practice is counted against. */
export type PracticeSubject =
  | { kind: "user"; userId: string }
  | { kind: "visitor"; visitorId: string; ipHash: string | null };

export type Usage = {
  pro: boolean;
  used: number;
  /** null = unlimited */
  limit: number | null;
  /** null = unlimited */
  remaining: number | null;
};

const startOfHelsinkiDay = sql`(date_trunc('day', now() at time zone 'Europe/Helsinki') at time zone 'Europe/Helsinki')`;

async function countToday(where: SQL | undefined): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(practiceUsage)
    .where(and(where, gte(practiceUsage.createdAt, startOfHelsinkiDay)));
  return row?.n ?? 0;
}

function subjectFilter(subject: PracticeSubject) {
  return subject.kind === "user"
    ? eq(practiceUsage.userId, subject.userId)
    : eq(practiceUsage.visitorId, subject.visitorId);
}

/** Anonymous practices from this IP today (signed-in rows don't count). */
async function anonFromIpToday(ipHash: string): Promise<number> {
  return countToday(and(eq(practiceUsage.ipHash, ipHash), isNull(practiceUsage.userId)));
}

async function subjectIsPro(subject: PracticeSubject): Promise<boolean> {
  // Without billing configured there's no way to upgrade, so don't limit.
  if (!billingEnabled) return true;
  return subject.kind === "user" && (await isPro(subject.userId));
}

/** True when the visitor's IP has hit the anonymous backstop. */
async function ipCapped(subject: PracticeSubject): Promise<boolean> {
  if (subject.kind !== "visitor" || !subject.ipHash) return false;
  return (await anonFromIpToday(subject.ipHash)) >= ANON_IP_DAILY_LIMIT;
}

export async function getUsage(subject: PracticeSubject): Promise<Usage> {
  const pro = await subjectIsPro(subject);
  const used = await countToday(subjectFilter(subject));
  if (pro) return { pro, used, limit: null, remaining: null };
  const remaining = (await ipCapped(subject)) ? 0 : Math.max(0, FREE_DAILY_LIMIT - used);
  return { pro, used, limit: FREE_DAILY_LIMIT, remaining };
}

/**
 * Reserve one practice. Returns a release function to give the slot back if
 * the practice fails, or null when the daily limit is reached. Inserting first
 * and then counting keeps two parallel requests from both slipping past the
 * limit.
 */
export async function reservePractice(
  subject: PracticeSubject,
): Promise<(() => Promise<void>) | null> {
  const id = crypto.randomUUID();
  await db.insert(practiceUsage).values(
    subject.kind === "user"
      ? { id, userId: subject.userId }
      : { id, visitorId: subject.visitorId, ipHash: subject.ipHash },
  );
  const release = async () => {
    await db.delete(practiceUsage).where(eq(practiceUsage.id, id));
  };

  if (await subjectIsPro(subject)) return release;
  const overSubject = (await countToday(subjectFilter(subject))) > FREE_DAILY_LIMIT;
  const overIp =
    subject.kind === "visitor" &&
    subject.ipHash !== null &&
    (await anonFromIpToday(subject.ipHash)) > ANON_IP_DAILY_LIMIT;
  if (overSubject || overIp) {
    await release();
    return null;
  }
  return release;
}
