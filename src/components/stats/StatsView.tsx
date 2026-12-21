"use client";

// The Pro statistics report. Receives precomputed, serialisable stats from the
// server page (src/app/[lang]/stats/page.tsx) and lays them out typographically:
// hairline sections, big tabular numbers, a few small charts.

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { feedbackTextProps } from "@/components/FeedbackView";
import { ColumnChart, Heatmap, SeriesChart } from "@/components/stats/charts";
import { btnPrimary } from "@/components/ui";
import { useI18n } from "@/i18n/client";
import { MISTAKE_INFO } from "@/lib/mistakes";
import { CATEGORY_LABELS, getTask, taskPath } from "@/lib/speaking-tasks";
import { CRITERIA_INFO, PASS_LEVEL, type Activity, type Stats, type TaskStats } from "@/lib/stats";

/** Monday 1 January 2024, so weekday i (0 = Monday) is MONDAY + i days. */
const MONDAY = Date.UTC(2024, 0, 1);

/** Number formatting in the interface language ("3.5" / "3,5", "50%" / "50 %"). */
function useFormat() {
  const i18n = useI18n();
  const { number, t, fmt } = i18n;
  return useMemo(() => {
    const dec = (v: number, digits = 1) =>
      number(v, { minimumFractionDigits: digits, maximumFractionDigits: digits });
    const d = t.stats.common.duration;
    return {
      ...i18n,
      dec,
      lvl: (v: number | null) => (v === null ? "–" : dec(v)),
      pct: (v: number | null) => (v === null ? "–" : number(v, { style: "percent", maximumFractionDigits: 0 })),
      num: (v: number | null, digits = 0) => (v === null ? "–" : dec(v, digits)),
      duration(totalSeconds: number): string {
        const s = Math.round(totalSeconds);
        if (s < 60) return fmt(d.seconds, { s });
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        return h ? fmt(d.hoursMinutes, { h, m }) : fmt(d.minutesSeconds, { m, s: s % 60 });
      },
    };
  }, [i18n, number, t, fmt]);
}

type Format = ReturnType<typeof useFormat>;

/** An arrow pointing from an earlier value to a later one (mirrored in RTL). */
function Arrow() {
  return (
    <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
      →
    </span>
  );
}

/**
 * A signed change with direction in text, not colour alone. `goodWhenUp`
 * says whether a rise is an improvement (levels) or not (mistakes).
 */
function Delta({ value, goodWhenUp = true, digits = 1, suffix = "" }: { value: number | null; goodWhenUp?: boolean; digits?: number; suffix?: string }) {
  const { t, number } = useI18n();
  if (value === null) return <span className="text-ink-300">–</span>;
  const rounded = Number(value.toFixed(digits));
  if (rounded === 0) return <span className="text-ink-500">{t.stats.common.noChange}</span>;
  const up = rounded > 0;
  const good = up === goodWhenUp;
  return (
    <span className={`tabular-nums ${good ? "text-success" : "text-warning"}`}>
      <span aria-hidden="true">{up ? "↑" : "↓"} </span>
      {up ? "+" : "−"}
      {number(Math.abs(rounded), { minimumFractionDigits: digits, maximumFractionDigits: digits })}
      {suffix}
      <span className="sr-only"> {good ? t.stats.common.better : t.stats.common.worse}</span>
    </span>
  );
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line pt-10">
      <h2 id={id} className="text-[26px] font-medium tracking-[-0.02em] text-ink-900">
        {title}
      </h2>
      {intro ? <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-ink-500">{intro}</p> : null}
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Tiles({ items }: { items: { label: string; value: ReactNode; note?: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden border-y border-line bg-line md:grid-cols-4">
      {items.map((t) => (
        <div key={t.label} className="bg-bg py-6 pe-4 ps-5 [&:nth-child(2n+1)]:ps-0 md:ps-6 md:[&:nth-child(2n+1)]:ps-6 md:[&:nth-child(4n+1)]:ps-0">
          <dt className="label">{t.label}</dt>
          <dd className="mt-2 text-[32px] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink-900">{t.value}</dd>
          {t.note ? <dd className="mt-2 text-sm text-ink-500">{t.note}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

/** A labelled horizontal bar with its value printed at the end. */
function BarRow({ label, sub, value, max, display, tone = "accent" }: { label: ReactNode; sub?: ReactNode; value: number; max: number; display: ReactNode; tone?: "accent" | "muted" }) {
  const width = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-3">
      <div className="min-w-0">
        <div className="text-[15px] text-ink-900">{label}</div>
        {sub ? <div className="text-[13px] text-ink-500">{sub}</div> : null}
      </div>
      <div className="text-[15px] font-medium tabular-nums text-ink-900">{display}</div>
      <div className="col-span-2 mt-2 h-1.5 rounded-full bg-bg-subtle">
        <div className={`h-full rounded-full ${tone === "accent" ? "bg-accent" : "bg-ink-300"}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

/** `<b>…</b>` in a readout template → the emphasised part of the readout. */
const b = (chunk: ReactNode) => <span className="text-ink-900">{chunk}</span>;

export default function StatsView({
  stats,
  activity,
  rangeDays,
  hasAny,
  allExcluded = false,
}: {
  stats: Stats | null;
  activity: Activity;
  /** Days in the selected range; null for all time. */
  rangeDays: number | null;
  hasAny: boolean;
  /** The range has sessions, but the learner left all of them out of their statistics. */
  allExcluded?: boolean;
}) {
  const f = useFormat();
  const { t, plural } = f;
  if (!hasAny) {
    return (
      <div className="border-y border-line py-20 text-center">
        <p className="text-xl font-medium text-ink-900">{t.stats.empty.title}</p>
        <p className="mx-auto mt-2 max-w-sm text-ink-500">{t.stats.empty.body}</p>
        <Link href="/speaking" className={`${btnPrimary} mt-8`}>
          {t.stats.empty.cta}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-20">
      {stats ? <Report stats={stats} f={f} /> : (
        <p className="border-y border-line py-12 text-center text-ink-500">
          {allExcluded ? t.stats.empty.excluded : plural(t.stats.empty.range, rangeDays ?? 0)}
        </p>
      )}
      <ActivitySection activity={activity} f={f} />
      {stats ? <TasksSection stats={stats} f={f} /> : null}
    </div>
  );
}

function Report({ stats, f }: { stats: Stats; f: Format }) {
  const { t, fmt, plural, rich, number, intl, dec, lvl, pct, duration } = f;
  const o = stats.overview;
  const tt = t.stats.overview;
  const dateFmt = new Intl.DateTimeFormat(intl, { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Helsinki" });
  return (
    <>
      {/* Overview */}
      <section aria-label={tt.label} className="animate-rise">
        <Tiles
          items={[
            { label: tt.sessions, value: number(stats.sessionCount), note: fmt(tt.since, { date: dateFmt.format(o.firstAt) }) },
            { label: tt.avgLevel, value: lvl(o.avgLevel), note: fmt(tt.latest, { level: o.latestLevel }) },
            { label: tt.bestLevel, value: `${o.bestLevel}`, note: tt.outOf6 },
            { label: tt.passRate, value: pct(o.passRate), note: fmt(tt.passRateNote, { level: PASS_LEVEL }) },
            { label: tt.timeSpeaking, value: duration(o.totalSeconds), note: fmt(tt.perAnswer, { duration: duration(o.avgSeconds) }) },
            {
              label: tt.progress,
              value: o.improvement ? <Delta value={o.improvement.recent - o.improvement.early} /> : "–",
              note: o.improvement
                ? rich(tt.progressNote, {}, {
                    window: number(o.improvement.window),
                    early: dec(o.improvement.early),
                    recent: dec(o.improvement.recent),
                    arrow: <Arrow />,
                  })
                : tt.progressNeeds,
            },
            { label: tt.activeDays, value: number(o.activeDays), note: fmt(tt.sessionsPerDay, { n: dec(stats.sessionCount / o.activeDays) }) },
            { label: tt.tasksPracticed, value: number(o.tasksPracticed), note: fmt(tt.tasksOf, { total: number(o.tasksTotal) }) },
          ]}
        />
      </section>

      <Section id="level-heading" title={t.stats.level.title} intro={t.stats.level.intro}>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <SeriesChart
            ariaLabel={fmt(t.stats.level.chartLabel, { avg: dec(o.avgLevel), latest: o.latestLevel })}
            points={stats.trend.map((p) => ({
              createdAt: p.createdAt,
              value: p.level,
              rolling: p.rolling,
              title: p.taskTitle,
              detail: fmt(t.stats.common.average, { value: dec(p.rolling) }),
            }))}
            min={1}
            max={6}
            ticks={[1, 2, 3, 4, 5, 6]}
            reference={{ value: PASS_LEVEL, label: t.common.bands.intermediate }}
            valueLabel={(v) => fmt(t.stats.level.value, { level: v })}
            rollingLabel={t.stats.common.rollingAverage}
          />
          <div>
            <h3 className="label">{t.stats.level.distribution}</h3>
            <div className="mt-4">
              <ColumnChart
                ariaLabel={t.stats.level.distributionLabel}
                highlight={(k) => Number(k) >= PASS_LEVEL}
                data={stats.levelDistribution.map((d) => ({
                  key: String(d.level),
                  label: String(d.level),
                  value: d.count,
                  readout: rich(
                    plural(t.stats.level.distributionReadout, d.count, {
                      level: d.level,
                      share: pct(d.count / stats.sessionCount),
                    }),
                    { b },
                  ),
                }))}
              />
            </div>
            <p className="mt-1 text-[13px] text-ink-500">{t.stats.level.distributionNote}</p>
          </div>
        </div>
      </Section>

      <CategorySection stats={stats} f={f} />
      <SkillsSection stats={stats} f={f} />
      <MistakesSection stats={stats} f={f} />
      <SpeechSection stats={stats} f={f} />
    </>
  );
}

function CategorySection({ stats, f }: { stats: Stats; f: Format }) {
  const { t, plural, number, locale, lvl, pct, num } = f;
  const tc = t.stats.categories;
  const cols = [
    tc.columns.sessions,
    tc.columns.avgLevel,
    tc.columns.best,
    tc.columns.passRate,
    tc.columns.timeUse,
    tc.columns.corrections,
    tc.columns.wpm,
    tc.columns.trend,
  ];
  return (
    <Section id="category-heading" title={tc.title} intro={tc.intro}>
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full min-w-[760px] border-collapse text-start">
          <thead>
            <tr className="border-b border-line">
              <th className="label py-3 pe-4 text-start font-medium">{tc.taskType}</th>
              {cols.map((c) => (
                <th key={c} className="label py-3 pe-4 text-end font-medium last:pe-0">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.categories.map((c) => (
              <tr key={c.category} className="border-b border-line align-top">
                <td className="py-4 pe-4">
                  <span lang="fi" className="block text-[17px] font-medium text-ink-900">
                    {CATEGORY_LABELS[c.category]}
                  </span>
                  <span className="text-[13px] text-ink-500">
                    {locale === "fi" ? null : <>{t.common.categories[c.category].name} · </>}
                    {plural(tc.tasks, c.tasksTotal, { done: number(c.tasksPracticed) })}
                  </span>
                </td>
                {c.sessions === 0 ? (
                  <td colSpan={cols.length} className="py-4 text-end text-[15px] text-ink-300">
                    {tc.notPracticed}
                  </td>
                ) : (
                  <>
                    <td className="py-4 pe-4 text-end tabular-nums text-ink-900">{number(c.sessions)}</td>
                    <td className="py-4 pe-4 text-end">
                      <span className="text-[17px] font-medium tabular-nums text-ink-900">{lvl(c.avgLevel)}</span>
                      <span className="ms-auto mt-2 block h-1 w-16 rounded-full bg-bg-subtle">
                        <span className="block h-full rounded-full bg-accent" style={{ width: `${((c.avgLevel ?? 0) / 6) * 100}%` }} />
                      </span>
                    </td>
                    <td className="py-4 pe-4 text-end tabular-nums text-ink-700">{c.bestLevel}</td>
                    <td className="py-4 pe-4 text-end tabular-nums text-ink-700">{pct(c.passRate)}</td>
                    <td className="py-4 pe-4 text-end tabular-nums text-ink-700">{pct(c.timeUse)}</td>
                    <td className="py-4 pe-4 text-end tabular-nums text-ink-700">{num(c.avgCorrections, 1)}</td>
                    <td className="py-4 pe-4 text-end tabular-nums text-ink-700">{num(c.wordsPerMinute)}</td>
                    <td className="py-4 text-end">
                      <Delta value={c.trend} />
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function SkillsSection({ stats, f }: { stats: Stats; f: Format }) {
  const { t, fmt, plural, locale, dec } = f;
  const ts = t.stats.skills;
  const { criteria } = stats;
  if (criteria.sessions === 0) {
    return (
      <Section id="skills-heading" title={ts.title} intro={ts.introEmpty}>
        <p className="border-y border-line py-8 text-[15px] text-ink-500">{ts.empty}</p>
      </Section>
    );
  }
  const sorted = [...criteria.items].sort((a, b) => b.avg - a.avg);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];
  // The Finnish term sits under the name, unless the name already is Finnish.
  const showFi = locale !== "fi";
  return (
    <Section id="skills-heading" title={ts.title} intro={plural(ts.intro, criteria.sessions)}>
      <div className="grid gap-12 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="border-t border-line">
          {criteria.items.map((c) => (
            <div key={c.key} className="border-b border-line">
              <BarRow
                label={t.common.criteria[c.key]}
                sub={
                  showFi || c.trend !== null ? (
                    <>
                      {showFi ? <span lang="fi">{CRITERIA_INFO[c.key].fi}</span> : null}
                      {c.trend !== null ? (
                        <>
                          {showFi ? <span className="mx-1.5 text-ink-300">·</span> : null}
                          <Delta value={c.trend} />
                        </>
                      ) : null}
                    </>
                  ) : undefined
                }
                value={c.avg}
                max={6}
                display={<>{dec(c.avg)}<span className="text-ink-300"> / 6</span></>}
              />
            </div>
          ))}
        </div>
        {strongest.key !== weakest.key && (
          <div className="flex flex-col gap-6 text-[15px] leading-relaxed">
            <div>
              <p className="label">{ts.strongest}</p>
              <p className="mt-2 text-xl font-medium text-ink-900">{t.common.criteria[strongest.key]}</p>
            </div>
            <div>
              <p className="label">{ts.focusNext}</p>
              <p className="mt-2 text-xl font-medium text-ink-900">{t.common.criteria[weakest.key]}</p>
              <p className="mt-1 text-ink-500">
                {fmt(ts.gap, { avg: dec(weakest.avg), gap: dec(strongest.avg - weakest.avg) })}
              </p>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}

function MistakesSection({ stats, f }: { stats: Stats; f: Format }) {
  const { t, fmt, plural, rich, number, locale, dec, pct, num } = f;
  const tm = t.stats.mistakes;
  const m = stats.mistakes;
  const maxCount = Math.max(1, ...m.byType.map((x) => x.count));
  const guessed = m.total - m.classifiedByModel;
  const showFi = locale !== "fi";
  return (
    <Section id="mistakes-heading" title={tm.title} intro={tm.intro}>
      <Tiles
        items={[
          { label: tm.corrections, value: number(m.total), note: plural(tm.across, stats.sessionCount) },
          { label: tm.perAnswer, value: dec(m.perSession), note: tm.average },
          { label: tm.perMinute, value: num(m.perMinute, 1), note: tm.ofSpeakingTime },
          { label: tm.clean, value: number(m.cleanSessions), note: tm.cleanNote },
        ]}
      />

      {m.total > 0 ? (
        <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <h3 className="label">{tm.byType}</h3>
            <ul className="mt-3 border-t border-line">
              {m.byType.map((type) => (
                <li key={type.type} className="border-b border-line">
                  <details className="group">
                    <summary className="cursor-pointer list-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent [&::-webkit-details-marker]:hidden">
                      <BarRow
                        label={
                          <span className="flex items-center gap-2">
                            {t.common.mistakes[type.type].name}
                            {showFi ? (
                              <span lang="fi" className="text-[13px] text-ink-500">
                                {MISTAKE_INFO[type.type].fi}
                              </span>
                            ) : null}
                            <span
                              aria-hidden="true"
                              className="inline-block text-ink-300 transition-transform rtl:-scale-x-100 group-open:rotate-90 rtl:group-open:-rotate-90"
                            >
                              ›
                            </span>
                          </span>
                        }
                        sub={
                          <>
                            {fmt(tm.perAnswerValue, { n: dec(type.perSession) })}
                            {type.earlierRate !== null && type.laterRate !== null ? (
                              <>
                                <span className="mx-1.5 text-ink-300">·</span>
                                <span className="text-ink-500">
                                  {rich(tm.lately, {}, {
                                    delta: <Delta value={type.laterRate - type.earlierRate} goodWhenUp={false} />,
                                  })}
                                </span>
                              </>
                            ) : null}
                          </>
                        }
                        value={type.count}
                        max={maxCount}
                        display={
                          <>
                            {/* Count and share are separate numbers: without the
                                separator "6" and "50%" read as "650%". */}
                            {number(type.count)}
                            <span className="text-[13px] font-normal text-ink-500">
                              <span className="mx-1.5 text-ink-300" aria-hidden="true">·</span>
                              <span className="sr-only">, </span>
                              {pct(type.share)}
                            </span>
                          </>
                        }
                      />
                    </summary>
                    <div className="pb-4">
                      <p className="text-[13px] text-ink-500">
                        {t.common.mistakes[type.type].description} {tm.mostRecent}
                      </p>
                      <ul className="mt-2 flex flex-col gap-3">
                        {type.examples.map((e, i) => (
                          <li key={i} lang="fi" className="border-s-2 border-line ps-3 text-[15px] leading-relaxed">
                            <span className="text-ink-500 line-through decoration-danger/60">{e.original}</span>
                            <span className="mx-2 text-ink-300" aria-label={tm.becomes}>→</span>
                            <span className="font-medium text-ink-900">{e.corrected}</span>
                            <span {...feedbackTextProps(e.explanationLanguage)} className="block text-[13px] text-ink-500">
                              {e.explanation}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
            {guessed > 0 && <p className="mt-3 text-[13px] text-ink-500">{plural(tm.guessed, guessed)}</p>}
          </div>

          <div>
            <h3 className="label">{tm.recurring}</h3>
            {m.recurring.length > 0 ? (
              <ol className="mt-3 border-t border-line">
                {m.recurring.map((r) => (
                  <li key={r.corrected} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-line py-3">
                    <div className="min-w-0 text-[15px]">
                      <span lang="fi" className="font-medium text-ink-900">
                        {r.corrected}
                      </span>
                      {r.originals.length > 0 && (
                        <span className="block truncate text-[13px] text-ink-500">
                          {rich(
                            tm.youSaid,
                            {
                              s: (chunk) => (
                                <span lang="fi" className="line-through decoration-danger/60">
                                  {chunk}
                                </span>
                              ),
                            },
                            { list: r.originals.join(", ") },
                          )}
                        </span>
                      )}
                    </div>
                    <div className="text-end">
                      <span className="text-[15px] font-medium tabular-nums text-ink-900">{number(r.count)}×</span>
                      <span className="block text-[13px] text-ink-500">{t.common.mistakes[r.type].name}</span>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 border-y border-line py-6 text-[15px] text-ink-500">{tm.recurringEmpty}</p>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-10 text-[15px] text-ink-500">{tm.none}</p>
      )}

      {stats.sessionCount > 1 && (
        <div className="mt-14">
          <h3 className="label">{tm.overTime}</h3>
          <div className="mt-4">
            <SeriesChart
              ariaLabel={fmt(tm.chartLabel, { avg: dec(m.perSession) })}
              points={m.perSessionTrend.map((p, i) => ({
                createdAt: p.createdAt,
                value: p.count,
                rolling: p.rolling,
                title: stats.trend[i]?.taskTitle ?? "",
                detail: fmt(t.stats.common.average, { value: dec(p.rolling) }),
              }))}
              min={0}
              max={Math.max(4, ...m.perSessionTrend.map((p) => p.count))}
              ticks={niceTicks(Math.max(4, ...m.perSessionTrend.map((p) => p.count)))}
              valueLabel={(v) => plural(tm.count, v)}
              rollingLabel={t.stats.common.rollingAverage}
              height={200}
            />
          </div>
        </div>
      )}
    </Section>
  );
}

function niceTicks(max: number): number[] {
  const step = max <= 6 ? 1 : max <= 12 ? 2 : Math.ceil(max / 6 / 5) * 5;
  const ticks: number[] = [];
  for (let t = 0; t <= max; t += step) ticks.push(t);
  return ticks;
}

function SpeechSection({ stats, f }: { stats: Stats; f: Format }) {
  const { t, fmt, number, pct, num } = f;
  const tsp = t.stats.speech;
  const s = stats.speech;
  return (
    <Section id="speech-heading" title={tsp.title} intro={tsp.intro}>
      <Tiles
        items={[
          { label: tsp.words, value: number(Math.round(s.avgWords)), note: fmt(tsp.longest, { n: number(s.longestWords) }) },
          { label: tsp.rate, value: num(s.wordsPerMinute), note: tsp.wpm },
          {
            label: tsp.variety,
            value: pct(s.variety),
            note: s.varietyTrend !== null ? <Delta value={s.varietyTrend * 100} digits={0} suffix={tsp.points} /> : tsp.unique,
          },
          { label: tsp.timeUse, value: pct(s.timeUse), note: tsp.ofExamTime },
        ]}
      />
    </Section>
  );
}

function ActivitySection({ activity: a, f }: { activity: Activity; f: Format }) {
  const { t, fmt, plural, rich, number, intl, lvl, dec } = f;
  const ta = t.stats.activity;
  const weekdays = useMemo(() => {
    const weekday = new Intl.DateTimeFormat(intl, { weekday: "short", timeZone: "UTC" });
    return Array.from({ length: 7 }, (_, i) => weekday.format(MONDAY + i * 86_400_000));
  }, [intl]);
  const bestDaypart = [...a.byDaypart].filter((d) => d.count >= 2 && d.avgLevel !== null).sort((x, y) => y.avgLevel! - x.avgLevel!)[0];
  const hh = (h: number) => String(h).padStart(2, "0");
  return (
    <Section id="activity-heading" title={ta.title} intro={ta.intro}>
      <Tiles
        items={[
          { label: ta.currentStreak, value: plural(ta.days, a.currentStreak), note: a.currentStreak ? ta.keepGoing : ta.startStreak },
          { label: ta.longestStreak, value: plural(ta.days, a.longestStreak) },
          { label: ta.thisWeek, value: number(a.thisWeek), note: fmt(ta.lastWeek, { n: number(a.lastWeek) }) },
          { label: ta.daysPracticed, value: number(a.activeDays) },
        ]}
      />

      <div className="mt-12">
        <h3 className="label">{ta.calendar}</h3>
        <div className="mt-4">
          <Heatmap weeks={a.heatmap} />
        </div>
      </div>

      <div className="mt-14 grid gap-14 md:grid-cols-2">
        <div>
          <h3 className="label">{ta.byWeekday}</h3>
          <div className="mt-4">
            <ColumnChart
              ariaLabel={ta.weekdayLabel}
              data={a.byWeekday.map((d) => ({
                key: String(d.weekday),
                label: weekdays[d.weekday],
                value: d.count,
                readout: rich(
                  d.avgLevel !== null
                    ? plural(ta.weekdayReadoutLevel, d.count, { label: weekdays[d.weekday], level: dec(d.avgLevel) })
                    : plural(t.stats.common.columnReadout, d.count, { label: weekdays[d.weekday] }),
                  { b },
                ),
              }))}
            />
          </div>
        </div>
        <div>
          <h3 className="label">{ta.byHour}</h3>
          <div className="mt-4">
            <ColumnChart
              ariaLabel={ta.hourLabel}
              data={a.byHour.map((d) => ({
                key: String(d.hour),
                label: hh(d.hour),
                value: d.count,
                readout: rich(
                  plural(t.stats.common.columnReadout, d.count, {
                    label: `${hh(d.hour)}:00–${hh((d.hour + 1) % 24)}:00`,
                  }),
                  { b: (chunk) => <span dir="ltr" className="text-ink-900">{chunk}</span> },
                ),
              }))}
            />
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h3 className="label">{ta.levelByDaypart}</h3>
        <dl className="mt-3 grid grid-cols-2 border-t border-line sm:grid-cols-4">
          {a.byDaypart.map((d) => (
            <div key={d.key} className="border-b border-line py-4 pe-4">
              <dt className="text-[15px] text-ink-900">
                {ta.dayparts[d.key]}{" "}
                <span dir="ltr" className="text-[13px] text-ink-500">
                  {d.hours}
                </span>
              </dt>
              <dd className="mt-1 text-[24px] font-medium tabular-nums tracking-[-0.02em] text-ink-900">{lvl(d.avgLevel)}</dd>
              <dd className="text-[13px] text-ink-500">{plural(t.stats.common.sessions, d.count)}</dd>
            </div>
          ))}
        </dl>
        {bestDaypart && (
          <p className="mt-3 text-[15px] text-ink-500">{rich(ta.bestDaypart[bestDaypart.key], { b })}</p>
        )}
      </div>
    </Section>
  );
}

function TaskList({ title, tasks, empty, f }: { title: string; tasks: TaskStats[]; empty?: string; f: Format }) {
  const { t, plural, dec, fmt } = f;
  return (
    <div>
      <h3 className="label">{title}</h3>
      {tasks.length ? (
        <ol className="mt-3 border-t border-line">
          {tasks.map((task) => {
            const known = getTask(task.taskId);
            const name = (
              <span lang="fi" className="text-[15px] font-medium text-ink-900">
                {task.taskTitle}
              </span>
            );
            return (
              <li key={task.taskId} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-line py-3">
                <div className="min-w-0">
                  {known ? (
                    <Link href={taskPath(known)} className="hover:text-accent [&>span]:hover:text-accent">
                      {name}
                    </Link>
                  ) : (
                    name
                  )}
                  <span className="block text-[13px] text-ink-500">
                    <span lang="fi">{CATEGORY_LABELS[task.category]}</span> · {plural(t.stats.tasks.attempts, task.attempts)}
                  </span>
                </div>
                <div className="text-end">
                  <span className="text-[15px] font-medium tabular-nums text-ink-900">{dec(task.avgLevel)}</span>
                  <span className="block text-[13px] tabular-nums text-ink-500">
                    {task.attempts > 1 ? (
                      <>
                        {task.firstLevel} <Arrow /> {task.latestLevel}
                      </>
                    ) : (
                      fmt(t.stats.tasks.best, { level: task.bestLevel })
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="mt-3 border-y border-line py-6 text-[15px] text-ink-500">{empty}</p>
      )}
    </div>
  );
}

function TasksSection({ stats, f }: { stats: Stats; f: Format }) {
  const { t, plural, rich } = f;
  const tt = t.stats.tasks;
  const s = stats.tasks;
  return (
    <Section
      id="tasks-heading"
      title={tt.title}
      intro={
        s.retried > 0
          ? rich(plural(tt.retried, s.retried), {}, { delta: <Delta value={s.retryGain} /> })
          : tt.retryHint
      }
    >
      <div className="grid gap-12 md:grid-cols-3">
        <TaskList title={tt.mostPracticed} tasks={s.mostPracticed} f={f} />
        <TaskList title={tt.strongest} tasks={s.strongest} f={f} />
        <TaskList title={tt.weakest} tasks={s.weakest} empty={tt.weakestEmpty} f={f} />
      </div>
    </Section>
  );
}
