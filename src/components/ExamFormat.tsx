"use client";

// The mock exam's structure, part by part, as the learner will meet it. Shared
// by the locked (free) view and the exam's own intro. A client component so it
// can read the translations in both; it still renders on the server.

import { useI18n, type ClientI18n } from "@/i18n/client";
import {
  EXAM_SECTIONS,
  EXAM_TASK_COUNT,
  examMinutes,
  sectionSeconds,
  sectionTiming,
  type ExamSection,
} from "@/lib/mock-exam";

function timingLabel(section: ExamSection, { t, fmt }: ClientI18n): string {
  const f = t.mockExam.format;
  const { prep, speak } = sectionTiming(section);
  const speakLabel =
    speak >= 60
      ? fmt(f.minutes, { n: `${speak / 60}`.replace(".5", "½") })
      : fmt(f.seconds, { n: speak });
  return fmt(f.timing, { prep: fmt(f.seconds, { n: prep }), speak: speakLabel });
}

export default function ExamFormat() {
  const i18n = useI18n();
  const { t, fmt, plural, locale } = i18n;
  const f = t.mockExam.format;
  // First task number of each part.
  const starts = EXAM_SECTIONS.map((_, i) =>
    EXAM_SECTIONS.slice(0, i).reduce((n, s) => n + s.count, 1),
  );
  return (
    <div>
      <ol className="border-t border-line">
        {EXAM_SECTIONS.map((s, i) => {
          const first = starts[i];
          const range =
            s.count === 1
              ? fmt(f.taskSingle, { n: first })
              : fmt(f.taskRange, { first, last: first + s.count - 1 });
          const count = plural(f.taskCount, s.count);
          const timing = timingLabel(s, i18n);
          return (
            <li
              key={s.category}
              className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-4 border-b border-line py-5 sm:grid-cols-[28px_minmax(0,1fr)_200px] sm:gap-x-8"
            >
              <span className="pt-1 font-mono text-sm tabular-nums text-ink-300">{i + 1}</span>
              <div>
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span lang="fi" className="text-[17px] font-medium text-ink-900">
                    {s.fi}
                  </span>
                  <span className="text-sm text-ink-500">
                    {locale === "fi" ? count : `${t.mockExam.sections[s.category].name} · ${count}`}
                  </span>
                </p>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-500">
                  {t.mockExam.sections[s.category].description}
                </p>
              </div>
              <p className="col-start-2 mt-2 text-sm text-ink-500 sm:col-start-3 sm:mt-0 sm:pt-1 sm:text-end">
                <span className="text-ink-700">{range}</span>
                <br />
                {s.count > 1 ? fmt(f.each, { timing }) : timing}
                <span className="sr-only">
                  {" "}
                  {plural(f.totalMinutes, Math.round(sectionSeconds(s) / 60))}
                </span>
              </p>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-sm text-ink-500">
        {fmt(f.summary, { count: EXAM_TASK_COUNT, minutes: examMinutes() })}
      </p>
    </div>
  );
}
