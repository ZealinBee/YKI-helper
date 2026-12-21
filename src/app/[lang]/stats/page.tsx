import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { practiceSession } from "@/db/schema";
import StatsView from "@/components/stats/StatsView";
import StatsTeaser from "@/components/StatsTeaser";
import { btnPrimary, btnSecondary, container } from "@/components/ui";
import { auth } from "@/lib/auth";
import { billingEnabled } from "@/lib/stripe";
import {
  computeActivity,
  computeStats,
  TEASER_MIN_SESSIONS,
  type StatSession,
  type Stats,
} from "@/lib/stats";
import { PRO_PRICES } from "@/lib/site";
import { isPro } from "@/lib/subscription";
import { getI18n, type ServerI18n } from "@/i18n/dictionary";

// Personal statistics: useful to the learner, nothing for search.
export const metadata: Metadata = {
  title: "Statistics",
  robots: { index: false, follow: true },
};

const RANGES = [
  { key: "all", days: null },
  { key: "90d", days: 90 },
  { key: "30d", days: 30 },
] as const;
type RangeKey = (typeof RANGES)[number]["key"];

function parseRange(value: string | string[] | undefined): (typeof RANGES)[number] {
  const v = Array.isArray(value) ? value[0] : value;
  return RANGES.find((r) => r.key === v) ?? RANGES[0];
}

/** All the learner's sessions, including the ones left out of their statistics. */
async function loadSessions(userId: string): Promise<StatSession[]> {
  return db
    .select({
      id: practiceSession.id,
      taskId: practiceSession.taskId,
      taskTitle: practiceSession.taskTitle,
      taskCategory: practiceSession.taskCategory,
      transcript: practiceSession.transcript,
      feedback: practiceSession.feedback,
      durationSeconds: practiceSession.durationSeconds,
      createdAt: practiceSession.createdAt,
      excludeFromStats: practiceSession.excludeFromStats,
    })
    .from(practiceSession)
    .where(eq(practiceSession.userId, userId))
    .orderBy(desc(practiceSession.createdAt));
}

function counted(sessions: StatSession[]): StatSession[] {
  return sessions.filter((s) => !s.excludeFromStats);
}

/**
 * Stats for the selected range, from the sessions the learner counts. Activity
 * (streaks, calendar) always uses all sessions: an answer left out of the
 * statistics was still practice.
 */
async function buildReport(userId: string, days: number | null) {
  const all = await loadSessions(userId);
  const now = Date.now();
  const inRange = days === null ? all : all.filter((s) => s.createdAt >= now - days * 86_400_000);
  const countedInRange = counted(inRange);
  return {
    all,
    stats: computeStats(countedInRange),
    activity: computeActivity(all, now),
    allExcluded: inRange.length > 0 && countedInRange.length === 0,
  };
}

export default async function StatsPage({ params, searchParams }: PageProps<"/[lang]/stats">) {
  const { lang } = await params;
  const i18n = getI18n(lang);
  const { t } = i18n;
  const range = parseRange((await searchParams).range);
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) return <Locked i18n={i18n} signedIn={false} />;
  const userId = session.user.id;
  // Without billing configured there's no way to upgrade, so don't gate.
  const pro = billingEnabled ? await isPro(userId) : true;
  if (!pro) {
    // Free plan: a preview built from their own answers sells this page.
    // The count is of saved sessions; the preview uses only the counted ones.
    const sessions = await loadSessions(userId);
    const included = counted(sessions);
    const preview = included.length >= TEASER_MIN_SESSIONS ? computeStats(included) : null;
    return <Locked i18n={i18n} signedIn sessionCount={sessions.length} preview={preview} />;
  }

  const { all, stats, activity, allExcluded } = await buildReport(userId, range.days);

  return (
    <main className={`${container} flex-1 pt-16 pb-24 sm:pt-24`}>
      <header className="animate-rise">
        <p className="label">{t.stats.page.label}</p>
        <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
          {t.stats.page.title}
        </h1>
        <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-ink-500">
          {t.stats.page.intro}
        </p>
      </header>

      {all.length > 0 && <RangeTabs i18n={i18n} active={range.key} />}

      <div className="mt-12">
        <StatsView
          stats={stats}
          activity={activity}
          rangeDays={range.days}
          hasAny={all.length > 0}
          allExcluded={allExcluded}
        />
      </div>
    </main>
  );
}

function RangeTabs({ i18n: { t }, active }: { i18n: ServerI18n; active: RangeKey }) {
  return (
    <nav aria-label={t.stats.page.rangeNav} className="mt-10 flex gap-6 border-b border-line">
      {RANGES.map((r) => {
        const on = r.key === active;
        return (
          <Link
            prefetch={false}
            key={r.key}
            href={r.key === "all" ? "/stats" : `/stats?range=${r.key}`}
            aria-current={on ? "page" : undefined}
            scroll={false}
            className={`relative -mb-px py-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              on
                ? "font-medium text-ink-900 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-ink-900"
                : "text-ink-500 hover:text-ink-900"
            }`}
          >
            {t.stats.page.ranges[r.key]}
          </Link>
        );
      })}
    </nav>
  );
}

const INCLUDED = ["level", "mistakes", "recurring", "taskTypes", "skills", "habits"] as const;

function Locked({
  i18n: { t, fmt, plural, rich },
  signedIn,
  sessionCount = 0,
  preview = null,
}: {
  i18n: ServerI18n;
  signedIn: boolean;
  sessionCount?: number;
  preview?: Stats | null;
}) {
  return (
    <main className={`${container} flex-1 pt-16 pb-24 sm:pt-24`}>
      <div className="max-w-3xl animate-rise">
        <p className="label">{t.stats.page.label}</p>
        <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
          {t.stats.locked.title}
        </h1>
        <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-ink-500">
          {t.stats.locked.intro}
          {signedIn && sessionCount > 0 ? ` ${plural(t.stats.locked.savedSessions, sessionCount)}` : ""}
        </p>

        {preview ? (
          <div className="mt-12">
            <StatsTeaser stats={preview} />
          </div>
        ) : null}

        <ul className="mt-12 border-t border-line">
          {INCLUDED.map((key) => (
            <li key={key} className="grid gap-1 border-b border-line py-5 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-8">
              <span className="text-[17px] font-medium text-ink-900">{t.stats.locked.included[key].title}</span>
              <span className="text-[15px] leading-relaxed text-ink-500">{t.stats.locked.included[key].body}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link prefetch={false} href="/pricing" className={btnPrimary}>
            {t.stats.locked.getPro}
          </Link>
          <Link href="/speaking/history" className={btnSecondary}>
            {t.stats.locked.viewHistory}
          </Link>
          <p className="text-sm text-ink-500 sm:ms-2">
            {fmt(t.stats.locked.priceFrom, { price: PRO_PRICES.monthly })}
            {signedIn ? null : (
              <>
                {" "}
                {rich(t.stats.locked.alreadyPro, {
                  link: (chunk) => (
                    <Link
                      prefetch={false}
                      href={`/sign-in?next=${encodeURIComponent("/stats")}`}
                      className="text-ink-900 underline underline-offset-4 hover:text-accent"
                    >
                      {chunk}
                    </Link>
                  ),
                })}
              </>
            )}
          </p>
        </div>
      </div>
    </main>
  );
}
