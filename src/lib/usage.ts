// Usage limits for the paid AI calls.
//
// A "practice" is one rated answer (/api/evaluate). The free plan is a small
// allowance of rated answers (FREE_PLAN in site.ts): the first few work
// without an account, then a free account is needed for the rest, and Pro is
// unlimited. By default the allowance is a one-off trial ("total"), but it can
// be switched to reset every week or day.
//
// Speech-to-text (/api/transcribe) is metered separately. It isn't a practice
// (a failed or silent recording shouldn't use one up), but it costs money per
// call, so it gets its own looser daily cap. Pro gets a generous fair-use cap
// rather than none, so a single paid account can't burn the STT quota for
// everyone.
//
// Days and weeks reset at midnight Helsinki time.

import { and, count, eq, gte, isNull, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { practiceUsage } from "@/db/schema";
import { billingEnabled } from "@/lib/stripe";
import { isPro } from "@/lib/subscription";
import { FREE_PLAN, FREE_TOTAL_SINCE, type FreePeriod } from "@/lib/site";

export type UsageKind = "evaluate" | "transcribe";

/**
 * Rated answers a single IP may get per day without signing in, across all
 * visitor cookies. It stops someone clearing cookies to practise for free
 * forever; a class or household sharing one network can still sign in.
 */
const ANON_IP_DAILY_LIMIT = 10;

/** Transcriptions per day. Free leaves room for retries (silence, mic issues). */
const FREE_DAILY_TRANSCRIPTIONS = 10;
const PRO_DAILY_TRANSCRIPTIONS = 100;
/** Anonymous transcriptions per IP per day, across visitor cookies. */
const ANON_IP_DAILY_TRANSCRIPTIONS = 60;

/** Who a practice is counted against. */
export type PracticeSubject =
  | { kind: "user"; userId: string; /** The browser's visitor cookie, if any. */ visitorId?: string }
  | { kind: "visitor"; visitorId: string; ipHash: string | null };

export type Usage = {
  pro: boolean;
  used: number;
  /** null = unlimited */
  limit: number | null;
  /** null = unlimited */
  remaining: number | null;
  /** When the free allowance resets ("total" = never). */
  period: FreePeriod;
  /** Rated answers a free account gets (shown to signed-out visitors). */
  accountLimit: number;
};

/** Gives a reserved slot back (call when the metered call fails). */
export type Release = () => Promise<void>;

const startOfHelsinkiDay = sql`(date_trunc('day', now() at time zone 'Europe/Helsinki') at time zone 'Europe/Helsinki')`;
const startOfHelsinkiWeek = sql`(date_trunc('week', now() at time zone 'Europe/Helsinki') at time zone 'Europe/Helsinki')`;
const freeTotalSince = sql`${FREE_TOTAL_SINCE}::timestamptz`;

/** Start of the window a kind of call is counted in. */
function windowStart(kind: UsageKind): SQL {
  if (kind === "transcribe") return startOfHelsinkiDay;
  switch (FREE_PLAN.period) {
    case "day":
      return startOfHelsinkiDay;
    case "week":
      return startOfHelsinkiWeek;
    case "total":
      return freeTotalSince;
  }
}

async function countSince(kind: UsageKind, since: SQL, where: SQL | undefined): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(practiceUsage)
    .where(and(where, eq(practiceUsage.kind, kind), gte(practiceUsage.createdAt, since)));
  return row?.n ?? 0;
}

function subjectFilter(subject: PracticeSubject) {
  return subject.kind === "user"
    ? eq(practiceUsage.userId, subject.userId)
    : eq(practiceUsage.visitorId, subject.visitorId);
}

/** This subject's calls of a kind in the current window. */
function countForSubject(kind: UsageKind, subject: PracticeSubject): Promise<number> {
  return countSince(kind, windowStart(kind), subjectFilter(subject));
}

/** Anonymous calls of this kind from this IP today (signed-in rows don't count). */
function anonFromIpToday(kind: UsageKind, ipHash: string): Promise<number> {
  return countSince(
    kind,
    startOfHelsinkiDay,
    and(eq(practiceUsage.ipHash, ipHash), isNull(practiceUsage.userId)),
  );
}

async function subjectIsPro(subject: PracticeSubject): Promise<boolean> {
  // Without billing configured there's no way to upgrade, so don't limit.
  if (!billingEnabled) return true;
  return subject.kind === "user" && (await isPro(subject.userId));
}

/** Free rated answers for this subject: fewer without an account. */
function freeAnswers(subject: PracticeSubject): number {
  return subject.kind === "user" ? FREE_PLAN.answers : FREE_PLAN.anonAnswers;
}

/** Per-subject and per-IP caps for a kind of call (null = no cap). */
function limitsFor(
  kind: UsageKind,
  subject: PracticeSubject,
  pro: boolean,
): { subject: number | null; ip: number | null } {
  if (kind === "evaluate") {
    return pro ? { subject: null, ip: null } : { subject: freeAnswers(subject), ip: ANON_IP_DAILY_LIMIT };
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

/** Rated-answer usage in the current window (what the "X left" UI shows). */
export async function getUsage(subject: PracticeSubject): Promise<Usage> {
  const pro = await subjectIsPro(subject);
  const used = await countForSubject("evaluate", subject);
  const base = { pro, used, period: FREE_PLAN.period, accountLimit: FREE_PLAN.answers };
  if (pro) return { ...base, limit: null, remaining: null };
  const limit = freeAnswers(subject);
  const remaining = (await ipCapped(subject)) ? 0 : Math.max(0, limit - used);
  return { ...base, limit, remaining };
}

/**
 * Reserve one call of `kind`. Returns a release function to give the slot back
 * if the call fails, or null when a limit is reached. Inserting first and then
 * counting keeps parallel requests from all slipping past the limit.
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

  const limits = limitsFor(kind, subject, await subjectIsPro(subject));
  const overSubject =
    limits.subject !== null && (await countForSubject(kind, subject)) > limits.subject;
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

/** Reserve one rated answer against the free allowance. */
export function reservePractice(subject: PracticeSubject): Promise<Release | null> {
  return reserve(subject, "evaluate");
}

/** Reserve one speech-to-text call against the transcription cap. */
export function reserveTranscription(subject: PracticeSubject): Promise<Release | null> {
  return reserve(subject, "transcribe");
}

/**
 * Move a visitor's anonymous usage onto the account they just signed in to,
 * so the answers they had before signing in count toward the account's free
 * allowance (5 in total, not 2 + 5). Idempotent; cheap once claimed.
 */
export async function claimVisitorUsage(visitorId: string, userId: string): Promise<void> {
  await db
    .update(practiceUsage)
    .set({ userId })
    .where(and(eq(practiceUsage.visitorId, visitorId), isNull(practiceUsage.userId)));
}
