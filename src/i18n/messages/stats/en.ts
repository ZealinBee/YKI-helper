// English source for the `stats` namespace (the Pro statistics page and the
// locked preview on the free plan). Other languages must match its shape.

import { pluralForms } from "../../i18n";

const en = {
  /** Shared bits used across the report and its charts. */
  common: {
    sessions: pluralForms({ one: "{n} session", other: "{n} sessions" }),
    /** Readout under a column chart: <b> is the column name. */
    columnReadout: pluralForms({ one: "<b>{label}</b>: {n} session", other: "<b>{label}</b>: {n} sessions" }),
    noChange: "No change",
    better: "(better)",
    worse: "(worse)",
    /** A rolling average shown beside a value in a chart readout. */
    average: "average {value}",
    rollingAverage: "5-session average",
    duration: {
      seconds: "{s}s",
      minutesSeconds: "{m}m {s}s",
      hoursMinutes: "{h}h {m}m",
    },
  },
  page: {
    label: "Statistics · Pro",
    title: "Your progress",
    intro: "Levels, skills, mistakes and habits across the sessions saved to your account.",
    rangeNav: "Time range",
    ranges: { all: "All time", "90d": "90 days", "30d": "30 days" },
  },
  locked: {
    title: "See exactly where you stand",
    intro:
      "Statistics are part of Pro. They turn your practice history into a clear picture of your level, your most common mistakes and what to work on next.",
    savedSessions: pluralForms({
      one: "You already have {n} saved session ready to analyse.",
      other: "You already have {n} saved sessions ready to analyse.",
    }),
    included: {
      level: {
        title: "Level over time",
        body: "Every rated answer on one chart, with a rolling average and how far you've come.",
      },
      mistakes: {
        title: "Mistake breakdown",
        body: "Your corrections grouped into cases, verb forms, word choice, word order and more, with examples.",
      },
      recurring: {
        title: "Recurring mistakes",
        body: "The fixes that keep coming back, so you know exactly what to drill.",
      },
      taskTypes: {
        title: "Task-type report",
        body: "Average and best level, time used and speech rate for Kerronta, Mielipide, Tilanne and Puhelu.",
      },
      skills: {
        title: "Skill scores",
        body: "Fluency, vocabulary, grammar and task completion, scored separately.",
      },
      habits: {
        title: "Habits",
        body: "Streaks, a practice calendar, and which days and times you speak best.",
      },
    },
    getPro: "Get Pro",
    viewHistory: "View your history",
    priceFrom: "From €{price}/month.",
    alreadyPro: "Already Pro? <link>Sign in</link>",
  },
  empty: {
    title: "No sessions yet",
    body: "Finish a speaking task while signed in and your statistics will start here.",
    cta: "Start practicing",
    /** No sessions in the selected range (90 or 30 days). */
    range: pluralForms({
      one: "No sessions in the last {n} day. Pick a longer range or practise a task.",
      other: "No sessions in the last {n} days. Pick a longer range or practise a task.",
    }),
    /** Every answer in the selected range is left out of the statistics. */
    excluded: "None of your answers in this period count towards your statistics. You can include them again from your history.",
  },
  overview: {
    label: "Overview",
    sessions: "Sessions",
    since: "Since {date}",
    avgLevel: "Average level",
    latest: "Latest: {level} / 6",
    bestLevel: "Best level",
    outOf6: "Out of 6",
    passRate: "Intermediate or above",
    passRateNote: "Answers at level {level}+",
    timeSpeaking: "Time speaking",
    perAnswer: "{duration} per answer",
    progress: "Progress",
    /** {arrow} is a right arrow between the two averages. */
    progressNote: "Last {window} vs first {window}: {early} {arrow} {recent}",
    progressNeeds: "Needs 6 sessions",
    activeDays: "Active days",
    /** {n} always has one decimal, e.g. 1.5. */
    sessionsPerDay: "{n} sessions a day",
    tasksPracticed: "Tasks practised",
    tasksOf: "Of {total} in the task bank",
  },
  level: {
    title: "Level over time",
    intro: "Each dot is one rated answer, oldest on the left. The line is the average of the last five.",
    chartLabel: "Level of each session. Average {avg}, latest {latest}.",
    value: "Level {level}",
    distribution: "Level distribution",
    distributionLabel: "Number of sessions at each level",
    distributionReadout: pluralForms({
      one: "<b>Level {level}</b>: {n} session ({share})",
      other: "<b>Level {level}</b>: {n} sessions ({share})",
    }),
    distributionNote: "Blue columns meet the intermediate level.",
  },
  categories: {
    title: "By task type",
    intro:
      "How you do in each part of the speaking test. Time used compares your answer to the exam's speaking time; trend compares your later answers with your earlier ones.",
    taskType: "Task type",
    columns: {
      sessions: "Sessions",
      avgLevel: "Avg level",
      best: "Best",
      passRate: "Level 3+",
      timeUse: "Time used",
      corrections: "Corrections",
      wpm: "Words/min",
      trend: "Trend",
    },
    /** Tasks practised out of the total, e.g. "3/12 tasks". */
    tasks: pluralForms({ one: "{done}/{n} task", other: "{done}/{n} tasks" }),
    notPracticed: "Not practised yet",
  },
  skills: {
    title: "Skills",
    introEmpty: "Fluency, vocabulary, grammar and task completion, each scored 1–6.",
    empty: "Skill scores are given for answers rated from now on. Practise a task and they’ll appear here.",
    intro: pluralForms({
      one: "Each answer is also scored per skill on the 1–6 scale. Based on {n} answer with skill scores.",
      other: "Each answer is also scored per skill on the 1–6 scale. Based on {n} answers with skill scores.",
    }),
    strongest: "Strongest skill",
    focusNext: "Focus next",
    gap: "{avg} on average, {gap} below your strongest skill.",
  },
  mistakes: {
    title: "Mistakes",
    intro:
      "Every correction from your feedback, grouped by type. Spoken forms like “mä” and “me mennään” are never counted as mistakes.",
    corrections: "Corrections",
    across: pluralForms({ one: "Across {n} answer", other: "Across {n} answers" }),
    perAnswer: "Per answer",
    average: "Average",
    perMinute: "Per minute",
    ofSpeakingTime: "Of speaking time",
    clean: "Clean answers",
    cleanNote: "With no corrections",
    byType: "By type",
    perAnswerValue: "{n} per answer",
    /** {delta} is the signed change, e.g. "↓ −0.4". */
    lately: "{delta} per answer lately",
    mostRecent: "Most recent:",
    becomes: "becomes",
    guessed: pluralForms({
      one: "{n} older correction was grouped automatically from the explanation text, so its type is approximate.",
      other:
        "{n} older corrections were grouped automatically from the explanation text, so their type is approximate.",
    }),
    recurring: "Recurring mistakes",
    /** <s> wraps the learner's original Finnish words ({list}), shown struck through. */
    youSaid: "You said: <s>{list}</s>",
    recurringEmpty: "No correction has come up twice yet. Recurring fixes will show here.",
    none: "No corrections in this range. Nicely done.",
    overTime: "Corrections per answer over time",
    chartLabel: "Corrections in each answer. Average {avg}.",
    count: pluralForms({ one: "{n} correction", other: "{n} corrections" }),
  },
  speech: {
    title: "How you speak",
    intro:
      "Measured from your transcripts. Vocabulary variety is the share of different words in the first 50 words of each answer: higher means fewer repeats.",
    words: "Words per answer",
    longest: "Longest: {n}",
    rate: "Speech rate",
    wpm: "Words per minute",
    variety: "Vocabulary variety",
    /** Suffix after a change in percentage points, e.g. "+5 pts". */
    points: " pts",
    unique: "Unique words",
    timeUse: "Speaking time used",
    ofExamTime: "Of the exam's time",
  },
  activity: {
    title: "Practice habits",
    intro: "All of your sessions, whatever range is selected. Days and times are Finnish time.",
    currentStreak: "Current streak",
    days: pluralForms({ one: "{n} day", other: "{n} days" }),
    keepGoing: "Keep it going today",
    startStreak: "Practise today to start one",
    longestStreak: "Longest streak",
    thisWeek: "This week",
    lastWeek: "Last week: {n}",
    daysPracticed: "Days practised",
    calendar: "Calendar",
    byWeekday: "By weekday",
    weekdayLabel: "Sessions per weekday",
    weekdayReadoutLevel: pluralForms({
      one: "<b>{label}</b>: {n} session, average level {level}",
      other: "<b>{label}</b>: {n} sessions, average level {level}",
    }),
    byHour: "By time of day",
    hourLabel: "Sessions per hour of the day",
    levelByDaypart: "Level by time of day",
    dayparts: {
      morning: "Morning",
      afternoon: "Afternoon",
      evening: "Evening",
      night: "Night",
    },
    /** <b> wraps the part of the day. */
    bestDaypart: {
      morning: "You score highest in the <b>morning</b>.",
      afternoon: "You score highest in the <b>afternoon</b>.",
      evening: "You score highest in the <b>evening</b>.",
      night: "You score highest in the <b>night</b>.",
    },
  },
  tasks: {
    title: "Tasks",
    /** {delta} is the signed level change, e.g. "↑ +0.5". */
    retried: pluralForms({
      one: "You’ve retried {n} task. On a retry your level changes by {delta} on average, from first to latest attempt.",
      other:
        "You’ve retried {n} tasks. On a retry your level changes by {delta} on average, from first to latest attempt.",
    }),
    retryHint: "Retry a task to see how much your level improves on a second go.",
    mostPracticed: "Most practised",
    strongest: "Strongest",
    weakest: "Needs work",
    weakestEmpty: "Practise at least six different tasks to compare them.",
    attempts: pluralForms({ one: "{n} attempt", other: "{n} attempts" }),
    best: "Best {level}",
  },
  charts: {
    eachSession: "Each session",
    hoverChart: "Hover or tap the chart for details",
    hoverColumn: "Hover or tap a column for details",
    hoverDay: "Hover or tap a day",
    less: "Less",
    more: "More",
  },
  /** The locked preview on the free plan. */
  teaser: {
    label: "Your statistics · Pro",
    /**
     * The headline, by the learner's most common mistake type. {n} is about how
     * many mistakes of that type per answer (e.g. 3 or 1.4); {answers} is how
     * many answers it's based on (always 2 or more).
     */
    headline: {
      case: pluralForms({
        one: "Across your {answers} answers you make about {n} noun-case mistake per answer.",
        other: "Across your {answers} answers you make about {n} noun-case mistakes per answer.",
      }),
      verb: pluralForms({
        one: "Across your {answers} answers you make about {n} verb-form mistake per answer.",
        other: "Across your {answers} answers you make about {n} verb-form mistakes per answer.",
      }),
      word_form: pluralForms({
        one: "Across your {answers} answers you make about {n} word-form mistake per answer.",
        other: "Across your {answers} answers you make about {n} word-form mistakes per answer.",
      }),
      agreement: pluralForms({
        one: "Across your {answers} answers you make about {n} agreement mistake per answer.",
        other: "Across your {answers} answers you make about {n} agreement mistakes per answer.",
      }),
      word_order: pluralForms({
        one: "Across your {answers} answers you make about {n} word-order mistake per answer.",
        other: "Across your {answers} answers you make about {n} word-order mistakes per answer.",
      }),
      word_choice: pluralForms({
        one: "Across your {answers} answers you make about {n} word-choice mistake per answer.",
        other: "Across your {answers} answers you make about {n} word-choice mistakes per answer.",
      }),
      structure: pluralForms({
        one: "Across your {answers} answers you make about {n} sentence-structure mistake per answer.",
        other: "Across your {answers} answers you make about {n} sentence-structure mistakes per answer.",
      }),
      other: pluralForms({
        one: "Across your {answers} answers you make about {n} other mistake per answer.",
        other: "Across your {answers} answers you make about {n} other mistakes per answer.",
      }),
    },
    /** Headline when there are no corrections at all. */
    headlineLevel: "Across your {answers} answers your average level is {level}.",
    body: "Pro shows the full breakdown: every mistake type with examples, the fixes that keep coming back, your skill scores and your level over time.",
    perAnswer: "{n} per answer",
    levelOverTime: "Level over time",
    levelAverage: "{n} average",
    recurring: "Recurring mistakes",
    found: "{n} found",
    skills: "Skill scores",
    skillsCount: "4 skills",
    unlock: "Unlock your full statistics",
    price: "Pro from €{price}/month.",
  },
};

export default en;
