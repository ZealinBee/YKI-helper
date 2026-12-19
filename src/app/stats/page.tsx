import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { practiceSession } from "@/db/schema";
import StatsView from "@/components/stats/StatsView";
import { btnPrimary, btnSecondary, container } from "@/components/ui";
import { auth } from "@/lib/auth";
import { billingEnabled } from "@/lib/stripe";
import { computeActivity, computeStats, type StatSession } from "@/lib/stats";
import { isPro } from "@/lib/subscription";

// Personal statistics: useful to the learner, nothing for search.
export const metadata: Metadata = {
  title: "Statistics",
  robots: { index: false, follow: true },
};

const RANGES = [
  { key: "all", label: "All time", days: null },
  { key: "90d", label: "90 days", days: 90 },
  { key: "30d", label: "30 days", days: 30 },
] as const;
type RangeKey = (typeof RANGES)[number]["key"];

function parseRange(value: string | string[] | undefined): (typeof RANGES)[number] {
  const v = Array.isArray(value) ? value[0] : value;
  return RANGES.find((r) => r.key === v) ?? RANGES[0];
}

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
    })
    .from(practiceSession)
    .where(eq(practiceSession.userId, userId))
    .orderBy(desc(practiceSession.createdAt));
}

/** Stats for the selected range; activity (streaks, calendar) always uses all sessions. */
async function buildReport(userId: string, days: number | null) {
  const all = await loadSessions(userId);
  const now = Date.now();
  const inRange = days === null ? all : all.filter((s) => s.createdAt >= now - days * 86_400_000);
  return { all, stats: computeStats(inRange), activity: computeActivity(all, now) };
}

async function countSessions(userId: string): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(practiceSession)
    .where(eq(practiceSession.userId, userId));
  return row?.n ?? 0;
}

export default async function StatsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const range = parseRange((await searchParams).range);
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) return <Locked signedIn={false} />;
  const userId = session.user.id;
  // Without billing configured there's no way to upgrade, so don't gate.
  const pro = billingEnabled ? await isPro(userId) : true;
  if (!pro) return <Locked signedIn sessionCount={await countSessions(userId)} />;

  const { all, stats, activity } = await buildReport(userId, range.days);

  return (
    <main className={`${container} flex-1 pt-16 pb-24 sm:pt-24`}>
      <header className="animate-rise">
        <p className="label">Statistics · Pro</p>
        <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
          Your progress
        </h1>
        <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-ink-500">
          Levels, skills, mistakes and habits across the sessions saved to your account.
        </p>
      </header>

      {all.length > 0 && <RangeTabs active={range.key} />}

      <div className="mt-12">
        <StatsView
          stats={stats}
          activity={activity}
          rangeLabel={range.label}
          hasAny={all.length > 0}
        />
      </div>
    </main>
  );
}

function RangeTabs({ active }: { active: RangeKey }) {
  return (
    <nav aria-label="Time range" className="mt-10 flex gap-6 border-b border-line">
      {RANGES.map((r) => {
        const on = r.key === active;
        return (
          <Link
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
            {r.label}
          </Link>
        );
      })}
    </nav>
  );
}

const INCLUDED = [
  ["Level over time", "Every rated answer on one chart, with a rolling average and how far you've come."],
  ["Mistake breakdown", "Your corrections grouped into cases, verb forms, word choice, word order and more, with examples."],
  ["Recurring mistakes", "The fixes that keep coming back, so you know exactly what to drill."],
  ["Task-type report", "Average and best level, time used and speech rate for Kerronta, Mielipide, Tilanne and Puhelu."],
  ["Skill scores", "Fluency, vocabulary, grammar and task completion, scored separately."],
  ["Habits", "Streaks, a practice calendar, and which days and times you speak best."],
] as const;

function Locked({ signedIn, sessionCount = 0 }: { signedIn: boolean; sessionCount?: number }) {
  return (
    <main className={`${container} flex-1 pt-16 pb-24 sm:pt-24`}>
      <div className="max-w-3xl animate-rise">
        <p className="label">Statistics · Pro</p>
        <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
          See exactly where you stand
        </h1>
        <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-ink-500">
          Statistics are part of Pro. They turn your practice history into a clear picture of your
          level, your most common mistakes and what to work on next.
          {signedIn && sessionCount > 0
            ? ` You already have ${sessionCount} saved session${sessionCount === 1 ? "" : "s"} ready to analyse.`
            : ""}
        </p>

        <ul className="mt-12 border-t border-line">
          {INCLUDED.map(([title, body]) => (
            <li key={title} className="grid gap-1 border-b border-line py-5 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-8">
              <span className="text-[17px] font-medium text-ink-900">{title}</span>
              <span className="text-[15px] leading-relaxed text-ink-500">{body}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          {signedIn ? (
            <Link href="/pricing" className={btnPrimary}>
              Get Pro
            </Link>
          ) : (
            <Link href={`/sign-in?next=${encodeURIComponent("/stats")}`} className={btnPrimary}>
              Sign in
            </Link>
          )}
          <Link href="/speaking/history" className={btnSecondary}>
            View your history
          </Link>
        </div>
      </div>
    </main>
  );
}
