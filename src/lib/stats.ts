// Practice statistics for the Pro statistics page. Pure functions over the
// learner's saved sessions (task, transcript, feedback), so it runs anywhere
// and is easy to reason about. Days, hours and weekdays are Helsinki time,
// the same clock as the daily practice limit.

import type { Locale } from "@/i18n/config";
import { classifyCorrection, MISTAKE_TYPES } from "./mistakes";
import {
  CATEGORY_ORDER,
  getTask,
  SPEAKING_TASKS,
  type Criteria,
  type Feedback,
  type MistakeType,
  type TaskCategory,
} from "./speaking-tasks";

export interface StatSession {
  id: string;
  taskId: string;
  taskTitle: string;
  taskCategory: TaskCategory;
  transcript: string;
  feedback: Feedback;
  durationSeconds: number;
  createdAt: number;
  /** The learner left this answer out of their statistics. */
  excludeFromStats?: boolean;
}

export const CRITERIA_KEYS = ["fluency", "vocabulary", "grammar", "task"] as const;
export type CriterionKey = (typeof CRITERIA_KEYS)[number];

export const CRITERIA_INFO: Record<CriterionKey, { en: string; fi: string }> = {
  fluency: { en: "Fluency", fi: "Sujuvuus" },
  vocabulary: { en: "Vocabulary", fi: "Sanasto" },
  grammar: { en: "Grammar", fi: "Kielioppi" },
  task: { en: "Task completion", fi: "Tehtävänanto" },
};

/** Level 3+ meets keskitaso, the level the exam is usually taken for. */
export const PASS_LEVEL = 3;
/** Answers needed before the free-plan preview (StatsTeaser) says anything worth reading. */
export const TEASER_MIN_SESSIONS = 2;
/** Window of the rolling average drawn over the level trend. */
const ROLLING_WINDOW = 5;
/** Weeks shown in the activity calendar. */
export const HEATMAP_WEEKS = 18;
/** Answers shorter than this (seconds) are left out of speech-rate figures. */
const MIN_SECONDS_FOR_RATE = 10;
/** Words used for the vocabulary-variety ratio, so long answers aren't penalised. */
const VARIETY_SAMPLE = 50;

const TZ = "Europe/Helsinki";
const DAY_MS = 86_400_000;

const dayFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const hourFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" });

/** Days since the epoch for the Helsinki calendar date of `ms`. */
function dayNumber(ms: number): number {
  const [y, m, d] = dayFmt.format(new Date(ms)).split("-").map(Number);
  return Date.UTC(y, m - 1, d) / DAY_MS;
}

function hourOf(ms: number): number {
  return Number(hourFmt.format(new Date(ms))) % 24;
}

/** 0 = Monday … 6 = Sunday. */
function weekdayOfDay(day: number): number {
  return (new Date(day * DAY_MS).getUTCDay() + 6) % 7;
}

/** ISO date ("2026-12-19") of a day number. */
export function dayIso(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

function mean(values: number[]): number | null {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}

function clampLevel(n: number): number {
  return Math.min(6, Math.max(1, Math.round(n)));
}

function words(text: string): string[] {
  return text
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}\p{N}'-]/gu, ""))
    .filter(Boolean);
}

/** Average of the later half minus the earlier half (null if too few values). */
function halfDelta(values: number[]): number | null {
  if (values.length < 4) return null;
  const mid = Math.floor(values.length / 2);
  return mean(values.slice(mid))! - mean(values.slice(0, mid))!;
}

function isCriteria(value: unknown): value is Criteria {
  if (!value || typeof value !== "object") return false;
  const c = value as Record<string, unknown>;
  return CRITERIA_KEYS.every((k) => typeof c[k] === "number");
}

// --- Result shape ---

export interface TrendPoint {
  createdAt: number;
  level: number;
  rolling: number;
  taskTitle: string;
  category: TaskCategory;
  corrections: number;
}

export interface CategoryStats {
  category: TaskCategory;
  sessions: number;
  avgLevel: number | null;
  bestLevel: number | null;
  passRate: number | null;
  avgSeconds: number | null;
  /** Share of the exam's speaking time used, averaged (1 = all of it). */
  timeUse: number | null;
  avgCorrections: number | null;
  wordsPerMinute: number | null;
  /** Later-half average minus earlier-half average. */
  trend: number | null;
  tasksPracticed: number;
  tasksTotal: number;
}

export interface MistakeExample {
  original: string;
  corrected: string;
  explanation: string;
  /** Language of `explanation`; missing means Finnish. */
  explanationLanguage?: Locale;
  taskTitle: string;
  createdAt: number;
}

export interface MistakeTypeStats {
  type: MistakeType;
  count: number;
  share: number;
  perSession: number;
  /** Mistakes of this type per session: earlier half vs later half. */
  earlierRate: number | null;
  laterRate: number | null;
  examples: MistakeExample[];
}

export interface RecurringMistake {
  corrected: string;
  originals: string[];
  count: number;
  type: MistakeType;
  lastSeen: number;
}

export interface TaskStats {
  taskId: string;
  taskTitle: string;
  category: TaskCategory;
  attempts: number;
  avgLevel: number;
  bestLevel: number;
  firstLevel: number;
  latestLevel: number;
  lastPracticed: number;
}

export interface Stats {
  sessionCount: number;
  overview: {
    avgLevel: number;
    bestLevel: number;
    latestLevel: number;
    passRate: number;
    totalSeconds: number;
    avgSeconds: number;
    activeDays: number;
    firstAt: number;
    lastAt: number;
    /** Change in average level, first sessions vs most recent ones. */
    improvement: { early: number; recent: number; window: number } | null;
    tasksPracticed: number;
    tasksTotal: number;
  };
  trend: TrendPoint[];
  levelDistribution: { level: number; count: number }[];
  categories: CategoryStats[];
  criteria: {
    sessions: number;
    items: { key: CriterionKey; avg: number; trend: number | null }[];
  };
  mistakes: {
    total: number;
    perSession: number;
    perMinute: number | null;
    cleanSessions: number;
    /** How many corrections were typed by the evaluator vs. guessed from text. */
    classifiedByModel: number;
    byType: MistakeTypeStats[];
    recurring: RecurringMistake[];
    /** Corrections per session over time. */
    perSessionTrend: { createdAt: number; count: number; rolling: number }[];
  };
  speech: {
    avgWords: number;
    wordsPerMinute: number | null;
    longestWords: number;
    /** Unique / total words in each answer's first VARIETY_SAMPLE words, averaged. */
    variety: number | null;
    varietyTrend: number | null;
    timeUse: number | null;
  };
  tasks: {
    mostPracticed: TaskStats[];
    strongest: TaskStats[];
    weakest: TaskStats[];
    retried: number;
    /** Average latest-minus-first level on tasks tried more than once. */
    retryGain: number | null;
  };
}

/** Activity covers all sessions regardless of the selected range. */
export interface Activity {
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  thisWeek: number;
  lastWeek: number;
  /** Columns of 7 days (Mon–Sun); null for days after today. */
  heatmap: ({ day: number; count: number } | null)[][];
  byWeekday: { weekday: number; count: number; avgLevel: number | null }[];
  byHour: { hour: number; count: number }[];
  /** `key` names the part of the day; the UI translates it (t.stats.activity.dayparts). */
  byDaypart: { key: Daypart; hours: string; count: number; avgLevel: number | null }[];
}

// --- Computation ---

export function computeStats(input: StatSession[]): Stats | null {
  if (input.length === 0) return null;
  const sessions = [...input].sort((a, b) => a.createdAt - b.createdAt);
  const levels = sessions.map((s) => clampLevel(s.feedback.level));
  const n = sessions.length;

  // Overview
  const totalSeconds = sessions.reduce((sum, s) => sum + s.durationSeconds, 0);
  const days = new Set(sessions.map((s) => dayNumber(s.createdAt)));
  const window = n >= 6 ? Math.min(ROLLING_WINDOW, Math.floor(n / 2)) : 0;
  const tasksPracticed = new Set(sessions.map((s) => s.taskId)).size;

  // Level trend with a trailing rolling average.
  const trend: TrendPoint[] = sessions.map((s, i) => {
    const from = Math.max(0, i - ROLLING_WINDOW + 1);
    return {
      createdAt: s.createdAt,
      level: levels[i],
      rolling: mean(levels.slice(from, i + 1))!,
      taskTitle: s.taskTitle,
      category: s.taskCategory,
      corrections: s.feedback.corrections.length,
    };
  });

  const levelDistribution = [1, 2, 3, 4, 5, 6].map((level) => ({
    level,
    count: levels.filter((l) => l === level).length,
  }));

  // Per-session derived figures, reused below.
  const perSession = sessions.map((s, i) => {
    const w = words(s.transcript);
    const task = getTask(s.taskId);
    return {
      s,
      level: levels[i],
      words: w,
      wpm: s.durationSeconds >= MIN_SECONDS_FOR_RATE ? w.length / (s.durationSeconds / 60) : null,
      timeUse: task && task.speakSeconds > 0 ? Math.min(1.5, s.durationSeconds / task.speakSeconds) : null,
      variety:
        w.length >= 20 ? new Set(w.slice(0, VARIETY_SAMPLE)).size / Math.min(w.length, VARIETY_SAMPLE) : null,
    };
  });

  // By task type
  const categories: CategoryStats[] = CATEGORY_ORDER.map((category) => {
    const rows = perSession.filter((r) => r.s.taskCategory === category);
    const lv = rows.map((r) => r.level);
    return {
      category,
      sessions: rows.length,
      avgLevel: mean(lv),
      bestLevel: lv.length ? Math.max(...lv) : null,
      passRate: lv.length ? lv.filter((l) => l >= PASS_LEVEL).length / lv.length : null,
      avgSeconds: mean(rows.map((r) => r.s.durationSeconds)),
      timeUse: mean(rows.flatMap((r) => (r.timeUse === null ? [] : [r.timeUse]))),
      avgCorrections: mean(rows.map((r) => r.s.feedback.corrections.length)),
      wordsPerMinute: mean(rows.flatMap((r) => (r.wpm === null ? [] : [r.wpm]))),
      trend: halfDelta(lv),
      tasksPracticed: new Set(rows.map((r) => r.s.taskId)).size,
      tasksTotal: SPEAKING_TASKS.filter((t) => t.category === category).length,
    };
  });

  // Skill sub-scores (only sessions rated since they were introduced).
  const withCriteria = sessions.flatMap((s) => (isCriteria(s.feedback.criteria) ? [s.feedback.criteria] : []));
  const criteria = {
    sessions: withCriteria.length,
    items: CRITERIA_KEYS.map((key) => {
      const values = withCriteria.map((c) => clampLevel(c[key]));
      return { key, avg: mean(values) ?? 0, trend: halfDelta(values) };
    }),
  };

  // Mistakes
  const typeCounts = new Map<MistakeType, number>();
  const examples = new Map<MistakeType, MistakeExample[]>();
  const perSessionByType: Map<MistakeType, number>[] = [];
  const recurring = new Map<string, RecurringMistake>();
  let total = 0;
  let classifiedByModel = 0;

  for (const s of sessions) {
    const counts = new Map<MistakeType, number>();
    for (const c of s.feedback.corrections) {
      if (!c || typeof c.corrected !== "string") continue;
      const { type, fromModel } = classifyCorrection(c);
      total++;
      if (fromModel) classifiedByModel++;
      typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1);
      counts.set(type, (counts.get(type) ?? 0) + 1);
      const list = examples.get(type) ?? [];
      list.push({
        original: c.original,
        corrected: c.corrected,
        explanation: c.explanation,
        explanationLanguage: s.feedback.feedbackLanguage,
        taskTitle: s.taskTitle,
        createdAt: s.createdAt,
      });
      examples.set(type, list);

      // The same fix showing up again across answers is a habit worth seeing.
      const key = c.corrected.toLowerCase().replace(/[.,!?;:"«»…]/g, "").trim();
      if (key && key.length <= 80) {
        const r = recurring.get(key) ?? { corrected: c.corrected, originals: [], count: 0, type, lastSeen: 0 };
        r.count++;
        r.lastSeen = Math.max(r.lastSeen, s.createdAt);
        if (c.original && !r.originals.includes(c.original) && r.originals.length < 3) r.originals.push(c.original);
        recurring.set(key, r);
      }
    }
    perSessionByType.push(counts);
  }

  const mid = Math.floor(n / 2);
  const byType: MistakeTypeStats[] = MISTAKE_TYPES.flatMap((type) => {
    const count = typeCounts.get(type) ?? 0;
    if (count === 0) return [];
    const series = perSessionByType.map((m) => m.get(type) ?? 0);
    return [
      {
        type,
        count,
        share: count / total,
        perSession: count / n,
        earlierRate: n >= 4 ? mean(series.slice(0, mid)) : null,
        laterRate: n >= 4 ? mean(series.slice(mid)) : null,
        examples: (examples.get(type) ?? []).slice(-4).reverse(),
      },
    ];
  }).sort((a, b) => b.count - a.count);

  const correctionCounts = sessions.map((s) => s.feedback.corrections.length);
  const perSessionTrend = sessions.map((s, i) => ({
    createdAt: s.createdAt,
    count: correctionCounts[i],
    rolling: mean(correctionCounts.slice(Math.max(0, i - ROLLING_WINDOW + 1), i + 1))!,
  }));

  // Speech
  const wordCounts = perSession.map((r) => r.words.length);
  const wpms = perSession.flatMap((r) => (r.wpm === null ? [] : [r.wpm]));
  const varieties = perSession.flatMap((r) => (r.variety === null ? [] : [r.variety]));
  const timeUses = perSession.flatMap((r) => (r.timeUse === null ? [] : [r.timeUse]));

  // Tasks
  const byTask = new Map<string, typeof perSession>();
  for (const r of perSession) byTask.set(r.s.taskId, [...(byTask.get(r.s.taskId) ?? []), r]);
  const taskStats: TaskStats[] = [...byTask.entries()].map(([taskId, rows]) => {
    const lv = rows.map((r) => r.level);
    const last = rows[rows.length - 1].s;
    return {
      taskId,
      taskTitle: last.taskTitle,
      category: last.taskCategory,
      attempts: rows.length,
      avgLevel: mean(lv)!,
      bestLevel: Math.max(...lv),
      firstLevel: lv[0],
      latestLevel: lv[lv.length - 1],
      lastPracticed: last.createdAt,
    };
  });
  const retriedTasks = taskStats.filter((t) => t.attempts > 1);
  const byLevelDesc = [...taskStats].sort((a, b) => b.avgLevel - a.avgLevel || b.attempts - a.attempts);

  return {
    sessionCount: n,
    overview: {
      avgLevel: mean(levels)!,
      bestLevel: Math.max(...levels),
      latestLevel: levels[n - 1],
      passRate: levels.filter((l) => l >= PASS_LEVEL).length / n,
      totalSeconds,
      avgSeconds: totalSeconds / n,
      activeDays: days.size,
      firstAt: sessions[0].createdAt,
      lastAt: sessions[n - 1].createdAt,
      improvement: window
        ? { early: mean(levels.slice(0, window))!, recent: mean(levels.slice(-window))!, window }
        : null,
      tasksPracticed,
      tasksTotal: SPEAKING_TASKS.length,
    },
    trend,
    levelDistribution,
    categories,
    criteria,
    mistakes: {
      total,
      perSession: total / n,
      perMinute: totalSeconds >= 60 ? total / (totalSeconds / 60) : null,
      cleanSessions: correctionCounts.filter((c) => c === 0).length,
      classifiedByModel,
      byType,
      recurring: [...recurring.values()]
        .filter((r) => r.count >= 2)
        .sort((a, b) => b.count - a.count || b.lastSeen - a.lastSeen)
        .slice(0, 8),
      perSessionTrend,
    },
    speech: {
      avgWords: mean(wordCounts)!,
      wordsPerMinute: mean(wpms),
      longestWords: Math.max(...wordCounts),
      variety: mean(varieties),
      varietyTrend: halfDelta(varieties),
      timeUse: mean(timeUses),
    },
    tasks: {
      mostPracticed: [...taskStats]
        .sort((a, b) => b.attempts - a.attempts || b.lastPracticed - a.lastPracticed)
        .slice(0, 5),
      // With few tasks a "weakest" list would just repeat the strongest one.
      strongest: byLevelDesc.slice(0, byLevelDesc.length >= 6 ? 3 : 5),
      weakest: byLevelDesc.length >= 6 ? [...byLevelDesc].reverse().slice(0, 3) : [],
      retried: retriedTasks.length,
      retryGain: mean(retriedTasks.map((t) => t.latestLevel - t.firstLevel)),
    },
  };
}

export type Daypart = "morning" | "afternoon" | "evening" | "night";

const DAYPARTS: { key: Daypart; hours: string; from: number; to: number }[] = [
  { key: "morning", hours: "5–12", from: 5, to: 12 },
  { key: "afternoon", hours: "12–17", from: 12, to: 17 },
  { key: "evening", hours: "17–22", from: 17, to: 22 },
  { key: "night", hours: "22–5", from: 22, to: 29 },
];

/**
 * Practice activity. Every session counts as practice (streaks, calendar,
 * time of day); level averages by weekday and daypart skip the ones the
 * learner left out of their statistics.
 */
export function computeActivity(sessions: StatSession[], now: number): Activity {
  const today = dayNumber(now);
  const perDay = new Map<number, number>();
  const weekdayLevels: number[][] = Array.from({ length: 7 }, () => []);
  const hourCounts = new Array<number>(24).fill(0);
  const daypartLevels: number[][] = DAYPARTS.map(() => []);

  for (const s of sessions) {
    const day = dayNumber(s.createdAt);
    const level = clampLevel(s.feedback.level);
    perDay.set(day, (perDay.get(day) ?? 0) + 1);
    const hour = hourOf(s.createdAt);
    hourCounts[hour]++;
    if (s.excludeFromStats) continue;
    weekdayLevels[weekdayOfDay(day)].push(level);
    const h = hour < 5 ? hour + 24 : hour;
    daypartLevels[DAYPARTS.findIndex((p) => h >= p.from && h < p.to)].push(level);
  }

  // Streaks: consecutive days with at least one session. The current streak
  // stays alive until the end of today, so it counts from yesterday if needed.
  const sortedDays = [...perDay.keys()].sort((a, b) => a - b);
  let longestStreak = 0;
  let run = 0;
  for (let i = 0; i < sortedDays.length; i++) {
    run = i > 0 && sortedDays[i] === sortedDays[i - 1] + 1 ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
  }
  let currentStreak = 0;
  for (let d = perDay.has(today) ? today : today - 1; perDay.has(d); d--) currentStreak++;

  // Calendar: HEATMAP_WEEKS columns ending with the current week (Mon–Sun).
  const thisMonday = today - weekdayOfDay(today);
  const heatmap: Activity["heatmap"] = [];
  for (let w = HEATMAP_WEEKS - 1; w >= 0; w--) {
    const monday = thisMonday - w * 7;
    heatmap.push(
      Array.from({ length: 7 }, (_, i) => {
        const day = monday + i;
        return day > today ? null : { day, count: perDay.get(day) ?? 0 };
      }),
    );
  }

  const countBetween = (from: number, to: number) =>
    [...perDay.entries()].reduce((sum, [d, c]) => (d >= from && d <= to ? sum + c : sum), 0);

  return {
    currentStreak,
    longestStreak,
    activeDays: perDay.size,
    thisWeek: countBetween(thisMonday, today),
    lastWeek: countBetween(thisMonday - 7, thisMonday - 1),
    heatmap,
    byWeekday: weekdayLevels.map((lv, weekday) => ({ weekday, count: lv.length, avgLevel: mean(lv) })),
    byHour: hourCounts.map((count, hour) => ({ hour, count })),
    byDaypart: DAYPARTS.map((p, i) => ({
      key: p.key,
      hours: p.hours,
      count: daypartLevels[i].length,
      avgLevel: mean(daypartLevels[i]),
    })),
  };
}
