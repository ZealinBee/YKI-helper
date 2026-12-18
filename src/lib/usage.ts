// Daily usage limits for the paid AI calls.
//
// A "practice" is one rated answer (/api/evaluate). Anyone can practise
// without an account; Pro subscribers (who must sign in to pay) are unlimited.
//
// Speech-to-text (/api/transcribe) is metered separately. It isn't a practice
// (a failed or silent recording shouldn't use one up), but it costs money per
// call, so it gets its own looser cap. Pro gets a generous fair-use cap rather
// than none, so a single paid account can't burn the STT quota for everyone.
//
// The day resets at midnight Helsinki time.

import { and, count, eq, gte, isNull, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { practiceUsage } from "@/db/schema";
import { billingEnabled } from "@/lib/stripe";
import { isPro } from "@/lib/subscription";
import { FREE_DAILY_LIMIT } from "@/lib/site";

// Defined in site.ts so public pages can quote it without importing the db.
export { FREE_DAILY_LIMIT };

export type UsageKind = "evaluate" | "transcribe";

/**
 * Rated answers a single IP may get per day without signing in, across all
 * visitor cookies. Generous so a class or household sharing one network isn't
 * blocked, but it stops someone clearing cookies to practise for free forever.
 */
const ANON_IP_DAILY_LIMIT = 20;

/** Transcriptions per day. Free leaves room for retries (silence, mic issues). */
const FREE_DAILY_TRANSCRIPTIONS = 10;
const PRO_DAILY_TRANSCRIPTIONS = 100;
/** Anonymous transcriptions per IP per day, across visitor cookies. */
const ANON_IP_DAILY_TRANSCRIPTIONS = 60;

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

/** Gives a reserved slot back (call when the metered call fails). */
export type Release = () => Promise<void>;

const startOfHelsinkiDay = sql`(date_trunc('day', now() at time zone 'Europe/Helsinki') at time zone 'Europe/Helsinki')`;

async function countToday(kind: UsageKind, where: SQL | undefined): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(practiceUsage)
    .where(
      and(
        where,
        eq(practiceUsage.kind, kind),
        gte(practiceUsage.createdAt, startOfHelsinkiDay),
      ),
    );
  return row?.n ?? 0;
}

function subjectFilter(subject: PracticeSubject) {
  return subject.kind === "user"
    ? eq(practiceUsage.userId, subject.userId)
    : eq(practiceUsage.visitorId, subject.visitorId);
}

/** Anonymous calls of this kind from this IP today (signed-in rows don't count). */
async function anonFromIpToday(kind: UsageKind, ipHash: string): Promise<number> {
  return countToday(kind, and(eq(practiceUsage.ipHash, ipHash), isNull(practiceUsage.userId)));
}

async function subjectIsPro(subject: PracticeSubject): Promise<boolean> {
  // Without billing configured there's no way to upgrade, so don't limit.
  if (!billingEnabled) return true;
  return subject.kind === "user" && (await isPro(subject.userId));
}

/** Per-subject and per-IP daily caps for a kind of call (null = no cap). */
function dailyLimits(kind: UsageKind, pro: boolean): { subject: number | null; ip: number | null } {
  if (kind === "evaluate") {
    return pro ? { subject: null, ip: null } : { subject: FREE_DAILY_LIMIT, ip: ANON_IP_DAILY_LIMIT };
  }
  return {
    subject: pro ? PRO_DAILY_TRANSCRIPTIONS : FREE_DAILY_TRANSCRIPTIONS,
    ip: ANON_IP_DAILY_TRANSCRIPTIONS,
  };
}

/** True when the visitor's IP has hit the anonymous backstop. */
async function ipCapped(subject: PracticeSubject): Promise<boolean> {
  if (subject.kind !== "visitor" || !subject.ipHash) return false;
  return (await anonFromIpToday("evaluate", subject.ipHash)) >= ANON_IP_DAILY_LIMIT;
}

/** Today's rated-answer usage (what the "X left today" UI shows). */
export async function getUsage(subject: PracticeSubject): Promise<Usage> {
  const pro = await subjectIsPro(subject);
  const used = await countToday("evaluate", subjectFilter(subject));
  if (pro) return { pro, used, limit: null, remaining: null };
  const remaining = (await ipCapped(subject)) ? 0 : Math.max(0, FREE_DAILY_LIMIT - used);
  return { pro, used, limit: FREE_DAILY_LIMIT, remaining };
}

/**
 * Reserve one call of `kind`. Returns a release function to give the slot back
 * if the call fails, or null when a daily limit is reached. Inserting first
 * and then counting keeps parallel requests from all slipping past the limit.
 */
async function reserve(subject: PracticeSubject, kind: UsageKind): Promise<Release | null> {
  const id = crypto.randomUUID();
  await db.insert(practiceUsage).values(
    subject.kind === "user"
      ? { id, kind, userId: subject.userId }
      : { id, kind, visitorId: subject.visitorId, ipHash: subject.ipHash },
  );
  const release = async () => {
    await db.delete(practiceUsage).where(eq(practiceUsage.id, id));
  };

  const limits = dailyLimits(kind, await subjectIsPro(subject));
  const overSubject =
    limits.subject !== null && (await countToday(kind, subjectFilter(subject))) > limits.subject;
  const overIp =
    limits.ip !== null &&
    subject.kind === "visitor" &&
    subject.ipHash !== null &&
    (await anonFromIpToday(kind, subject.ipHash)) > limits.ip;
  if (overSubject || overIp) {
    await release();
    return null;
  }
  return release;
}

/** Reserve one rated answer against the free daily limit. */
export function reservePractice(subject: PracticeSubject): Promise<Release | null> {
  return reserve(subject, "evaluate");
}

/** Reserve one speech-to-text call against the transcription cap. */
export function reserveTranscription(subject: PracticeSubject): Promise<Release | null> {
  return reserve(subject, "transcribe");
}
