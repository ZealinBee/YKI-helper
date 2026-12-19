// The mock exam's structure, part by part, as the learner will meet it. Shared
// by the locked (free) view and the exam's own intro, so it renders on the
// server too.

import {
  EXAM_SECTIONS,
  EXAM_TASK_COUNT,
  examMinutes,
  sectionSeconds,
  sectionTiming,
  type ExamSection,
} from "@/lib/mock-exam";

function timingLabel(section: ExamSection): string {
  const { prep, speak } = sectionTiming(section);
  const speakLabel = speak >= 60 ? `${speak / 60} min`.replace(".5", "½") : `${speak} s`;
  return `${prep} s to think, ${speakLabel} to speak`;
}

export default function ExamFormat() {
  // First task number of each part.
  const starts = EXAM_SECTIONS.map((_, i) =>
    EXAM_SECTIONS.slice(0, i).reduce((n, s) => n + s.count, 1),
  );
  return (
    <div>
      <ol className="border-t border-line">
        {EXAM_SECTIONS.map((s, i) => {
          const first = starts[i];
          const range = s.count === 1 ? `Task ${first}` : `Tasks ${first}–${first + s.count - 1}`;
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
                    {s.en} · {s.count} {s.count === 1 ? "task" : "tasks"}
                  </span>
                </p>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-500">{s.description}</p>
              </div>
              <p className="col-start-2 mt-2 text-sm text-ink-500 sm:col-start-3 sm:mt-0 sm:pt-1 sm:text-right">
                <span className="text-ink-700">{range}</span>
                <br />
                {s.count > 1 ? "Each: " : ""}
                {timingLabel(s)}
                <span className="sr-only"> ({Math.round(sectionSeconds(s) / 60)} minutes in total)</span>
              </p>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-sm text-ink-500">
        {EXAM_TASK_COUNT} tasks, about {examMinutes()} minutes of
        thinking and speaking. The order follows the intermediate speaking test.
      </p>
    </div>
  );
}
