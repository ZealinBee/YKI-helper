"use client";

// A locked preview of the learner's own statistics for the free plan: one
// real headline from their answers ("about 3 noun-case mistakes per answer"),
// then the rest of the report blurred behind a Pro prompt. Their own numbers
// sell the statistics far better than a feature list does. A client
// component (it reads the language from context); the stats page (server)
// passes it serialisable stats, the result view renders it directly.

import Link from "next/link";
import { btnPrimary } from "@/components/ui";
import { useI18n, type ClientI18n } from "@/i18n/client";
import { PRO_PRICES } from "@/lib/site";
import { TEASER_MIN_SESSIONS as MIN_SESSIONS, type Stats } from "@/lib/stats";

/**
 * Answers needed before the preview says anything worth reading. Defined in
 * lib/stats so the server page can read the real number (a "use client"
 * module's exports are only references there).
 */
export const TEASER_MIN_SESSIONS = MIN_SESSIONS;

/** 3 for bigger numbers, 1.4 for small ones, so it reads like speech. */
function about(n: number): number {
  return n >= 2.5 ? Math.round(n) : Number(n.toFixed(1));
}

function headline(stats: Stats, { t, plural, fmt, number }: ClientI18n): string {
  const answers = number(stats.sessionCount);
  const top = stats.mistakes.byType[0];
  if (top) return plural(t.stats.teaser.headline[top.type], about(top.perSession), { answers });
  return fmt(t.stats.teaser.headlineLevel, { answers, level: oneDecimal(stats.overview.avgLevel, number) });
}

function oneDecimal(v: number, number: ClientI18n["number"]): string {
  return number(v, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export default function StatsTeaser({ stats }: { stats: Stats }) {
  const i18n = useI18n();
  const { t, fmt, number } = i18n;
  const tt = t.stats.teaser;
  // What sits under the blur: their other mistake types, then the report's
  // other sections, as real rows so it reads as their own report.
  const rows = [
    ...stats.mistakes.byType.slice(1, 3).map((m) => ({
      label: t.common.mistakes[m.type].name,
      value: fmt(tt.perAnswer, { n: oneDecimal(m.perSession, number) }),
      width: Math.min(100, m.perSession * 30),
    })),
    {
      label: tt.levelOverTime,
      value: fmt(tt.levelAverage, { n: oneDecimal(stats.overview.avgLevel, number) }),
      width: (stats.overview.avgLevel / 6) * 100,
    },
    { label: tt.recurring, value: fmt(tt.found, { n: number(stats.mistakes.recurring.length) }), width: 45 },
    { label: tt.skills, value: tt.skillsCount, width: 70 },
  ].slice(0, 4);

  return (
    <section aria-labelledby="stats-teaser-heading" className="rounded-lg border border-line bg-surface">
      <div className="p-6 sm:p-8">
        <p className="label">{tt.label}</p>
        <h2
          id="stats-teaser-heading"
          className="mt-3 max-w-[36rem] text-xl font-medium leading-snug tracking-[-0.01em] text-ink-900 sm:text-2xl"
        >
          {headline(stats, i18n)}
        </h2>
        <p className="mt-2 max-w-[40rem] text-[15px] leading-relaxed text-ink-500">
          {tt.body}
        </p>
      </div>
      <div className="relative border-t border-line px-6 sm:px-8">
        <ul
          aria-hidden="true"
          inert
          className="pointer-events-none select-none py-2 blur-[5px] [mask-image:linear-gradient(to_bottom,black_50%,transparent)]"
        >
          {rows.map((r) => (
            <li key={r.label} className="py-3">
              <div className="flex justify-between text-[15px] text-ink-900">
                <span>{r.label}</span>
                <span className="tabular-nums">{r.value}</span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-bg-subtle">
                <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(10, r.width)}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
          <Link prefetch={false} href="/pricing" className={btnPrimary}>
            {tt.unlock}
          </Link>
          <p className="text-sm text-ink-500">{fmt(tt.price, { price: PRO_PRICES.monthly })}</p>
        </div>
      </div>
    </section>
  );
}
