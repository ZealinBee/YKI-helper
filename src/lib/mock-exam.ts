// The mock exam: a full intermediate (keskitaso) speaking test, built from the
// practice task bank and taken in one sitting, in the real exam's order.
//
// Structure of the real puhumisen osakoe at keskitaso (about 25 minutes in the
// language studio, including instructions), per the YKI structure sheet from
// Helsingin aikuisopisto's OPH-funded YKIIN project (updated 2019):
//   1. Kertominen   1 task   tell about a topic (1 min prep, 1½ min speaking)
//   2. Keskustelut  2 tasks  simulated conversations
//   3. Tilanteet    5 tasks  react to situations (20 s to read, 20–30 s each)
//   4. Puheenvuoro  1 task   give your opinion (prep, then about 2 min)
// OPH's own description (Yleisten kielitutkintojen perusteet) lists the same
// task kinds: simulated conversations, reacting to situations, giving an
// opinion and telling about a topic. Each answer uses its task's own timing,
// which already follows the exam.

import {
  tasksInCategory,
  typicalTiming,
  type Criteria,
  type Feedback,
  type SpeakingTask,
  type TaskCategory,
} from "@/lib/speaking-tasks";

export interface ExamSection {
  category: TaskCategory;
  /** The part's name in the exam booklet. */
  fi: string;
  en: string;
  count: number;
  description: string;
}

export const EXAM_SECTIONS: ExamSection[] = [
  {
    category: "kerronta",
    fi: "Kertominen",
    en: "Narration",
    count: 1,
    description: "Talk about a familiar topic on your own.",
  },
  {
    category: "puhelu",
    fi: "Keskustelut",
    en: "Conversations",
    count: 2,
    description: "Two simulated conversations, such as phone calls to sort out an errand.",
  },
  {
    category: "tilanne",
    fi: "Tilanteet",
    en: "Situations",
    count: 5,
    description: "React quickly to short everyday situations, about half a minute each.",
  },
  {
    category: "mielipide",
    fi: "Puheenvuoro",
    en: "Opinion",
    count: 1,
    description: "Give your opinion on a topic and justify it.",
  },
];

export const EXAM_TASK_COUNT = EXAM_SECTIONS.reduce((n, s) => n + s.count, 0);

export interface ExamItem {
  task: SpeakingTask;
  section: ExamSection;
  /** 1-based position within its section. */
  indexInSection: number;
}

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A fresh exam: random tasks for every part, in the exam's order. */
export function buildExam(): ExamItem[] {
  return EXAM_SECTIONS.flatMap((section) =>
    shuffle(tasksInCategory(section.category))
      .slice(0, section.count)
      .map((task, i) => ({ task, section, indexInSection: i + 1 })),
  );
}

/** Typical thinking and speaking seconds of one task in a section. */
export function sectionTiming(section: ExamSection): { prep: number; speak: number } {
  return typicalTiming(tasksInCategory(section.category));
}

/** Thinking plus speaking time of a whole section. */
export function sectionSeconds(section: ExamSection): number {
  const t = sectionTiming(section);
  return section.count * (t.prep + t.speak);
}

/** Total thinking and speaking time of a whole exam, in whole minutes. */
export function examMinutes(): number {
  return Math.round(EXAM_SECTIONS.reduce((n, s) => n + sectionSeconds(s), 0) / 60);
}

// --- Overall rating ---

/** A rated answer: its level, or "silent" when nothing was heard. */
export interface RatedAnswer {
  section: ExamSection;
  feedback: Feedback | null;
  /** True when the recording had no speech (scored as level 1, as in the exam). */
  silent: boolean;
}

export interface SectionResult {
  section: ExamSection;
  levels: number[];
  /** Average level of the part, or null if none of its answers could be rated. */
  average: number | null;
}

export interface ExamResult {
  /** Overall level 1–6. */
  level: number;
  /** The unrounded average behind `level`. */
  average: number;
  sections: SectionResult[];
  /** Per-skill averages over every answer that has them. */
  criteria: Criteria | null;
}

const clampLevel = (n: number) => Math.min(6, Math.max(1, Math.round(n)));
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/**
 * The overall speaking level. Each of the four parts counts equally (so five
 * short situations don't outweigh the opinion), and a part's score is the
 * average of its answers. Answers that couldn't be rated are left out; silent
 * ones count as level 1. Null when nothing could be rated.
 */
export function scoreExam(answers: RatedAnswer[]): ExamResult | null {
  const sections = EXAM_SECTIONS.map((section) => {
    const levels = answers
      .filter((a) => a.section.category === section.category)
      .flatMap((a) => (a.silent ? [1] : a.feedback ? [clampLevel(a.feedback.level)] : []));
    return { section, levels, average: levels.length ? mean(levels) : null };
  });
  const scored = sections.flatMap((s) => (s.average === null ? [] : [s.average]));
  if (scored.length === 0) return null;
  const average = mean(scored);

  const withCriteria = answers.flatMap((a) => (a.feedback?.criteria ? [a.feedback.criteria] : []));
  const criteria = withCriteria.length
    ? {
        fluency: mean(withCriteria.map((c) => c.fluency)),
        vocabulary: mean(withCriteria.map((c) => c.vocabulary)),
        grammar: mean(withCriteria.map((c) => c.grammar)),
        task: mean(withCriteria.map((c) => c.task)),
      }
    : null;

  return { level: clampLevel(average), average, sections, criteria };
}
