"use client";

// The Pro statistics report. Receives precomputed, serialisable stats from the
// server page (src/app/stats/page.tsx) and lays them out typographically:
// hairline sections, big tabular numbers, a few small charts.

import Link from "next/link";
import type { ReactNode } from "react";
import { ColumnChart, Heatmap, SeriesChart } from "@/components/stats/charts";
import { btnPrimary } from "@/components/ui";
import { MISTAKE_INFO } from "@/lib/mistakes";
import { CATEGORY_INFO, CATEGORY_LABELS, getTask, taskPath } from "@/lib/speaking-tasks";
import { CRITERIA_INFO, PASS_LEVEL, type Activity, type Stats, type TaskStats } from "@/lib/stats";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Helsinki" });

const lvl = (v: number | null) => (v === null ? "–" : v.toFixed(1));
const pct = (v: number | null) => (v === null ? "–" : `${Math.round(v * 100)}%`);
const num = (v: number | null, digits = 0) => (v === null ? "–" : v.toFixed(digits));

function duration(totalSeconds: number): string {
  const s = Math.round(totalSeconds);
  if (s < 60) return `${s}s`;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m ${s % 60}s`;
}

/**
 * A signed change with direction in text, not colour alone. `goodWhenUp`
 * says whether a rise is an improvement (levels) or not (mistakes).
 */
function Delta({ value, goodWhenUp = true, digits = 1, suffix = "" }: { value: number | null; goodWhenUp?: boolean; digits?: number; suffix?: string }) {
  if (value === null) return <span className="text-ink-300">–</span>;
  const rounded = Number(value.toFixed(digits));
  if (rounded === 0) return <span className="text-ink-500">No change</span>;
  const up = rounded > 0;
  const good = up === goodWhenUp;
  return (
    <span className={`tabular-nums ${good ? "text-success" : "text-warning"}`}>
      <span aria-hidden="true">{up ? "↑" : "↓"} </span>
      {up ? "+" : "−"}
      {Math.abs(rounded).toFixed(digits)}
      {suffix}
      <span className="sr-only">{good ? " (better)" : " (worse)"}</span>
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
        <div key={t.label} className="bg-bg py-6 pr-4 pl-5 [&:nth-child(2n+1)]:pl-0 md:pl-6 md:[&:nth-child(2n+1)]:pl-6 md:[&:nth-child(4n+1)]:pl-0">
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

export default function StatsView({
  stats,
  activity,
  rangeLabel,
  hasAny,
}: {
  stats: Stats | null;
  activity: Activity;
  rangeLabel: string;
  hasAny: boolean;
}) {
  if (!hasAny) {
    return (
      <div className="border-y border-line py-20 text-center">
        <p className="text-xl font-medium text-ink-900">No sessions yet</p>
        <p className="mx-auto mt-2 max-w-sm text-ink-500">
          Finish a speaking task while signed in and your statistics will start here.
        </p>
        <Link href="/speaking" className={`${btnPrimary} mt-8`}>
          Start practicing
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-20">
      {stats ? <Report stats={stats} /> : (
        <p className="border-y border-line py-12 text-center text-ink-500">
          No sessions in the last {rangeLabel.toLowerCase()}. Pick a longer range or practise a task.
        </p>
      )}
      <ActivitySection activity={activity} />
      {stats ? <TasksSection stats={stats} /> : null}
    </div>
  );
}

function Report({ stats }: { stats: Stats }) {
  const o = stats.overview;
  return (
    <>
      {/* Overview */}
      <section aria-label="Overview" className="animate-rise">
        <Tiles
          items={[
            { label: "Sessions", value: stats.sessionCount, note: `Since ${dateFmt.format(o.firstAt)}` },
            { label: "Average level", value: lvl(o.avgLevel), note: <>Latest: {o.latestLevel} / 6</> },
            { label: "Best level", value: `${o.bestLevel}`, note: "Out of 6" },
            { label: "Intermediate or above", value: pct(o.passRate), note: `Answers at level ${PASS_LEVEL}+` },
            { label: "Time speaking", value: duration(o.totalSeconds), note: `${duration(o.avgSeconds)} per answer` },
            {
              label: "Progress",
              value: o.improvement ? <Delta value={o.improvement.recent - o.improvement.early} /> : "–",
              note: o.improvement
                ? `Last ${o.improvement.window} vs first ${o.improvement.window}: ${o.improvement.early.toFixed(1)} → ${o.improvement.recent.toFixed(1)}`
                : "Needs 6 sessions",
            },
            { label: "Active days", value: o.activeDays, note: `${(stats.sessionCount / o.activeDays).toFixed(1)} sessions a day` },
            { label: "Tasks practised", value: o.tasksPracticed, note: `Of ${o.tasksTotal} in the task bank` },
          ]}
        />
      </section>

      <Section id="level-heading" title="Level over time" intro="Each dot is one rated answer, oldest on the left. The line is the average of the last five.">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <SeriesChart
            ariaLabel={`Level of each session. Average ${o.avgLevel.toFixed(1)}, latest ${o.latestLevel}.`}
            points={stats.trend.map((p) => ({
              createdAt: p.createdAt,
              value: p.level,
              rolling: p.rolling,
              title: p.taskTitle,
              detail: `average ${p.rolling.toFixed(1)}`,
            }))}
            min={1}
            max={6}
            ticks={[1, 2, 3, 4, 5, 6]}
            reference={{ value: PASS_LEVEL, label: "Intermediate" }}
            valueLabel={(v) => `Level ${v}`}
            rollingLabel="5-session average"
          />
          <div>
            <h3 className="label">Level distribution</h3>
            <div className="mt-4">
              <ColumnChart
                ariaLabel="Number of sessions at each level"
                highlight={(k) => Number(k) >= PASS_LEVEL}
                data={stats.levelDistribution.map((d) => ({
                  key: String(d.level),
                  label: String(d.level),
                  value: d.count,
                  readout: (
                    <>
                      <span className="text-ink-900">Level {d.level}</span>: {d.count} session{d.count === 1 ? "" : "s"} (
                      {pct(d.count / stats.sessionCount)})
                    </>
                  ),
                }))}
              />
            </div>
            <p className="mt-1 text-[13px] text-ink-500">Blue columns meet the intermediate level.</p>
          </div>
        </div>
      </Section>

      <CategorySection stats={stats} />
      <SkillsSection stats={stats} />
      <MistakesSection stats={stats} />
      <SpeechSection stats={stats} />
    </>
  );
}

function CategorySection({ stats }: { stats: Stats }) {
  const cols = ["Sessions", "Avg level", "Best", "Level 3+", "Time used", "Corrections", "Words/min", "Trend"];
  return (
    <Section id="category-heading" title="By task type" intro="How you do in each part of the speaking test. Time used compares your answer to the exam's speaking time; trend compares your later answers with your earlier ones.">
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line">
              <th className="label py-3 pr-4 font-medium">Task type</th>
              {cols.map((c) => (
                <th key={c} className="label py-3 pr-4 text-right font-medium last:pr-0">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.categories.map((c) => (
              <tr key={c.category} className="border-b border-line align-top">
                <td className="py-4 pr-4">
                  <span lang="fi" className="block text-[17px] font-medium text-ink-900">
                    {CATEGORY_LABELS[c.category]}
                  </span>
                  <span className="text-[13px] text-ink-500">
                    {CATEGORY_INFO[c.category].en} · {c.tasksPracticed}/{c.tasksTotal} tasks
                  </span>
                </td>
                {c.sessions === 0 ? (
                  <td colSpan={cols.length} className="py-4 text-right text-[15px] text-ink-300">
                    Not practised yet
                  </td>
                ) : (
                  <>
                    <td className="py-4 pr-4 text-right tabular-nums text-ink-900">{c.sessions}</td>
                    <td className="py-4 pr-4 text-right">
                      <span className="text-[17px] font-medium tabular-nums text-ink-900">{lvl(c.avgLevel)}</span>
                      <span className="ml-auto mt-2 block h-1 w-16 rounded-full bg-bg-subtle">
                        <span className="block h-full rounded-full bg-accent" style={{ width: `${((c.avgLevel ?? 0) / 6) * 100}%` }} />
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-right tabular-nums text-ink-700">{c.bestLevel}</td>
                    <td className="py-4 pr-4 text-right tabular-nums text-ink-700">{pct(c.passRate)}</td>
                    <td className="py-4 pr-4 text-right tabular-nums text-ink-700">{pct(c.timeUse)}</td>
                    <td className="py-4 pr-4 text-right tabular-nums text-ink-700">{num(c.avgCorrections, 1)}</td>
                    <td className="py-4 pr-4 text-right tabular-nums text-ink-700">{num(c.wordsPerMinute)}</td>
                    <td className="py-4 text-right">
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

function SkillsSection({ stats }: { stats: Stats }) {
  const { criteria } = stats;
  if (criteria.sessions === 0) {
    return (
      <Section id="skills-heading" title="Skills" intro="Fluency, vocabulary, grammar and task completion, each scored 1–6.">
        <p className="border-y border-line py-8 text-[15px] text-ink-500">
          Skill scores are given for answers rated from now on. Practise a task and they&rsquo;ll appear here.
        </p>
      </Section>
    );
  }
  const sorted = [...criteria.items].sort((a, b) => b.avg - a.avg);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];
  return (
    <Section
      id="skills-heading"
      title="Skills"
      intro={`Each answer is also scored per skill on the 1–6 scale. Based on ${criteria.sessions} answer${criteria.sessions === 1 ? "" : "s"} with skill scores.`}
    >
      <div className="grid gap-12 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="border-t border-line">
          {criteria.items.map((c) => (
            <div key={c.key} className="border-b border-line">
              <BarRow
                label={CRITERIA_INFO[c.key].en}
                sub={
                  <>
                    <span lang="fi">{CRITERIA_INFO[c.key].fi}</span>
                    {c.trend !== null ? (
                      <>
                        <span className="mx-1.5 text-ink-300">·</span>
                        <Delta value={c.trend} />
                      </>
                    ) : null}
                  </>
                }
                value={c.avg}
                max={6}
                display={<>{c.avg.toFixed(1)}<span className="text-ink-300"> / 6</span></>}
              />
            </div>
          ))}
        </div>
        {strongest.key !== weakest.key && (
          <div className="flex flex-col gap-6 text-[15px] leading-relaxed">
            <div>
              <p className="label">Strongest skill</p>
              <p className="mt-2 text-xl font-medium text-ink-900">{CRITERIA_INFO[strongest.key].en}</p>
            </div>
            <div>
              <p className="label">Focus next</p>
              <p className="mt-2 text-xl font-medium text-ink-900">{CRITERIA_INFO[weakest.key].en}</p>
              <p className="mt-1 text-ink-500">
                {weakest.avg.toFixed(1)} on average, {(strongest.avg - weakest.avg).toFixed(1)} below your strongest skill.
              </p>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}

function MistakesSection({ stats }: { stats: Stats }) {
  const m = stats.mistakes;
  const maxCount = Math.max(1, ...m.byType.map((t) => t.count));
  const guessed = m.total - m.classifiedByModel;
  return (
    <Section
      id="mistakes-heading"
      title="Mistakes"
      intro="Every correction from your feedback, grouped by type. Spoken forms like “mä” and “me mennään” are never counted as mistakes."
    >
      <Tiles
        items={[
          { label: "Corrections", value: m.total, note: `Across ${stats.sessionCount} answers` },
          { label: "Per answer", value: m.perSession.toFixed(1), note: "Average" },
          { label: "Per minute", value: num(m.perMinute, 1), note: "Of speaking time" },
          { label: "Clean answers", value: m.cleanSessions, note: "With no corrections" },
        ]}
      />

      {m.total > 0 ? (
        <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <h3 className="label">By type</h3>
            <ul className="mt-3 border-t border-line">
              {m.byType.map((t) => (
                <li key={t.type} className="border-b border-line">
                  <details className="group">
                    <summary className="cursor-pointer list-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent [&::-webkit-details-marker]:hidden">
                      <BarRow
                        label={
                          <span className="flex items-center gap-2">
                            {MISTAKE_INFO[t.type].en}
                            <span lang="fi" className="text-[13px] text-ink-500">
                              {MISTAKE_INFO[t.type].fi}
                            </span>
                            <span aria-hidden="true" className="text-ink-300 transition-transform group-open:rotate-90">
                              ›
                            </span>
                          </span>
                        }
                        sub={
                          <>
                            {t.perSession.toFixed(1)} per answer
                            {t.earlierRate !== null && t.laterRate !== null ? (
                              <>
                                <span className="mx-1.5 text-ink-300">·</span>
                                <Delta value={t.laterRate - t.earlierRate} goodWhenUp={false} />
                                <span className="text-ink-500"> per answer lately</span>
                              </>
                            ) : null}
                          </>
                        }
                        value={t.count}
                        max={maxCount}
                        display={
                          <>
                            {t.count}
                            <span className="ml-1.5 text-[13px] font-normal text-ink-500">{pct(t.share)}</span>
                          </>
                        }
                      />
                    </summary>
                    <div className="pb-4">
                      <p className="text-[13px] text-ink-500">{MISTAKE_INFO[t.type].description} Most recent:</p>
                      <ul className="mt-2 flex flex-col gap-3">
                        {t.examples.map((e, i) => (
                          <li key={i} lang="fi" className="border-l-2 border-line pl-3 text-[15px] leading-relaxed">
                            <span className="text-ink-500 line-through decoration-danger/60">{e.original}</span>
                            <span className="mx-2 text-ink-300" aria-label="becomes">→</span>
                            <span className="font-medium text-ink-900">{e.corrected}</span>
                            <span className="block text-[13px] text-ink-500">{e.explanation}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
            {guessed > 0 && (
              <p className="mt-3 text-[13px] text-ink-500">
                {guessed} older correction{guessed === 1 ? " was" : "s were"} grouped automatically from the explanation text, so
                {guessed === 1 ? " its" : " their"} type is approximate.
              </p>
            )}
          </div>

          <div>
            <h3 className="label">Recurring mistakes</h3>
            {m.recurring.length > 0 ? (
              <ol className="mt-3 border-t border-line">
                {m.recurring.map((r) => (
                  <li key={r.corrected} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-line py-3">
                    <div lang="fi" className="min-w-0 text-[15px]">
                      <span className="font-medium text-ink-900">{r.corrected}</span>
                      {r.originals.length > 0 && (
                        <span className="block truncate text-[13px] text-ink-500">
                          You said: <span className="line-through decoration-danger/60">{r.originals.join(", ")}</span>
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="text-[15px] font-medium tabular-nums text-ink-900">{r.count}×</span>
                      <span className="block text-[13px] text-ink-500">{MISTAKE_INFO[r.type].en}</span>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 border-y border-line py-6 text-[15px] text-ink-500">
                No correction has come up twice yet. Recurring fixes will show here.
              </p>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-10 text-[15px] text-ink-500">No corrections in this range. Nicely done.</p>
      )}

      {stats.sessionCount > 1 && (
        <div className="mt-14">
          <h3 className="label">Corrections per answer over time</h3>
          <div className="mt-4">
            <SeriesChart
              ariaLabel={`Corrections in each answer. Average ${m.perSession.toFixed(1)}.`}
              points={m.perSessionTrend.map((p, i) => ({
                createdAt: p.createdAt,
                value: p.count,
                rolling: p.rolling,
                title: stats.trend[i]?.taskTitle ?? "",
                detail: `average ${p.rolling.toFixed(1)}`,
              }))}
              min={0}
              max={Math.max(4, ...m.perSessionTrend.map((p) => p.count))}
              ticks={niceTicks(Math.max(4, ...m.perSessionTrend.map((p) => p.count)))}
              valueLabel={(v) => `${v} correction${v === 1 ? "" : "s"}`}
              rollingLabel="5-session average"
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

function SpeechSection({ stats }: { stats: Stats }) {
  const s = stats.speech;
  return (
    <Section
      id="speech-heading"
      title="How you speak"
      intro="Measured from your transcripts. Vocabulary variety is the share of different words in the first 50 words of each answer: higher means fewer repeats."
    >
      <Tiles
        items={[
          { label: "Words per answer", value: Math.round(s.avgWords), note: `Longest: ${s.longestWords}` },
          { label: "Speech rate", value: num(s.wordsPerMinute), note: "Words per minute" },
          {
            label: "Vocabulary variety",
            value: pct(s.variety),
            note: s.varietyTrend !== null ? <Delta value={s.varietyTrend * 100} digits={0} suffix=" pts" /> : "Unique words",
          },
          { label: "Speaking time used", value: pct(s.timeUse), note: "Of the exam's time" },
        ]}
      />
    </Section>
  );
}

function ActivitySection({ activity: a }: { activity: Activity }) {
  const bestDaypart = [...a.byDaypart].filter((d) => d.count >= 2 && d.avgLevel !== null).sort((x, y) => y.avgLevel! - x.avgLevel!)[0];
  return (
    <Section id="activity-heading" title="Practice habits" intro="All of your sessions, whatever range is selected. Days and times are Finnish time.">
      <Tiles
        items={[
          { label: "Current streak", value: `${a.currentStreak} day${a.currentStreak === 1 ? "" : "s"}`, note: a.currentStreak ? "Keep it going today" : "Practise today to start one" },
          { label: "Longest streak", value: `${a.longestStreak} day${a.longestStreak === 1 ? "" : "s"}` },
          { label: "This week", value: a.thisWeek, note: <>Last week: {a.lastWeek}</> },
          { label: "Days practised", value: a.activeDays },
        ]}
      />

      <div className="mt-12">
        <h3 className="label">Calendar</h3>
        <div className="mt-4">
          <Heatmap weeks={a.heatmap} />
        </div>
      </div>

      <div className="mt-14 grid gap-14 md:grid-cols-2">
        <div>
          <h3 className="label">By weekday</h3>
          <div className="mt-4">
            <ColumnChart
              ariaLabel="Sessions per weekday"
              data={a.byWeekday.map((d) => ({
                key: String(d.weekday),
                label: WEEKDAYS[d.weekday],
                value: d.count,
                readout: (
                  <>
                    <span className="text-ink-900">{WEEKDAYS[d.weekday]}</span>: {d.count} session{d.count === 1 ? "" : "s"}
                    {d.avgLevel !== null ? <>, average level {d.avgLevel.toFixed(1)}</> : null}
                  </>
                ),
              }))}
            />
          </div>
        </div>
        <div>
          <h3 className="label">By time of day</h3>
          <div className="mt-4">
            <ColumnChart
              ariaLabel="Sessions per hour of the day"
              data={a.byHour.map((d) => ({
                key: String(d.hour),
                label: String(d.hour).padStart(2, "0"),
                value: d.count,
                readout: (
                  <>
                    <span className="text-ink-900">
                      {String(d.hour).padStart(2, "0")}:00–{String((d.hour + 1) % 24).padStart(2, "0")}:00
                    </span>
                    : {d.count} session{d.count === 1 ? "" : "s"}
                  </>
                ),
              }))}
            />
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h3 className="label">Level by time of day</h3>
        <dl className="mt-3 grid grid-cols-2 border-t border-line sm:grid-cols-4">
          {a.byDaypart.map((d) => (
            <div key={d.label} className="border-b border-line py-4 pr-4">
              <dt className="text-[15px] text-ink-900">
                {d.label} <span className="text-[13px] text-ink-500">{d.hours}</span>
              </dt>
              <dd className="mt-1 text-[24px] font-medium tabular-nums tracking-[-0.02em] text-ink-900">{lvl(d.avgLevel)}</dd>
              <dd className="text-[13px] text-ink-500">
                {d.count} session{d.count === 1 ? "" : "s"}
              </dd>
            </div>
          ))}
        </dl>
        {bestDaypart && (
          <p className="mt-3 text-[15px] text-ink-500">
            You score highest in the <span className="text-ink-900">{bestDaypart.label.toLowerCase()}</span>.
          </p>
        )}
      </div>
    </Section>
  );
}

function TaskList({ title, tasks, empty }: { title: string; tasks: TaskStats[]; empty?: string }) {
  return (
    <div>
      <h3 className="label">{title}</h3>
      {tasks.length ? (
        <ol className="mt-3 border-t border-line">
          {tasks.map((t) => {
            const task = getTask(t.taskId);
            const name = (
              <span lang="fi" className="text-[15px] font-medium text-ink-900">
                {t.taskTitle}
              </span>
            );
            return (
              <li key={t.taskId} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-line py-3">
                <div className="min-w-0">
                  {task ? (
                    <Link href={taskPath(task)} className="hover:text-accent [&>span]:hover:text-accent">
                      {name}
                    </Link>
                  ) : (
                    name
                  )}
                  <span className="block text-[13px] text-ink-500">
                    <span lang="fi">{CATEGORY_LABELS[t.category]}</span> · {t.attempts} attempt{t.attempts === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[15px] font-medium tabular-nums text-ink-900">{t.avgLevel.toFixed(1)}</span>
                  <span className="block text-[13px] tabular-nums text-ink-500">
                    {t.attempts > 1 ? `${t.firstLevel} → ${t.latestLevel}` : `Best ${t.bestLevel}`}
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

function TasksSection({ stats }: { stats: Stats }) {
  const t = stats.tasks;
  return (
    <Section
      id="tasks-heading"
      title="Tasks"
      intro={
        t.retried > 0 ? (
          <>
            You&rsquo;ve retried {t.retried} task{t.retried === 1 ? "" : "s"}. On a retry your level changes by{" "}
            <Delta value={t.retryGain} /> on average, from first to latest attempt.
          </>
        ) : (
          "Retry a task to see how much your level improves on a second go."
        )
      }
    >
      <div className="grid gap-12 md:grid-cols-3">
        <TaskList title="Most practised" tasks={t.mostPracticed} />
        <TaskList title="Strongest" tasks={t.strongest} />
        <TaskList title="Needs work" tasks={t.weakest} empty="Practise at least six different tasks to compare them." />
      </div>
    </Section>
  );
}
