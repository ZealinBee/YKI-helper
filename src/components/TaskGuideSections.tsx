// Server-rendered guide sections that sit under the practice UI on the task
// type hubs and task pages: how to answer this task type, and related topics.
// They give each page real, crawlable content and link the task pages together.

import Link from "next/link";
import { container } from "@/components/ui";
import {
  CATEGORY_INFO,
  CATEGORY_LABELS,
  type SpeakingTask,
  type TaskCategory,
  categoryPath,
  taskPath,
} from "@/lib/speaking-tasks";
import { TASK_TYPE_GUIDES } from "@/lib/task-guides";

export function TaskTypeTips({
  category,
  headingLevel = 2,
}: {
  category: TaskCategory;
  headingLevel?: 2 | 3;
}) {
  const guide = TASK_TYPE_GUIDES[category];
  const H = `h${headingLevel}` as const;
  return (
    <section aria-labelledby={`tips-${category}`} className="border-t border-line">
      <div className={`${container} py-16 sm:py-20`}>
        <H
          id={`tips-${category}`}
          className="text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink-900"
        >
          How to answer a <span lang="fi">{CATEGORY_LABELS[category]}</span> task
        </H>
        <ol className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {guide.tips.map((tip, i) => (
            <li key={tip.title} className="border-t border-line pt-5">
              <span className="font-mono text-sm tabular-nums text-ink-300">0{i + 1}</span>
              <p className="mt-2 text-[17px] font-medium text-ink-900">{tip.title}</p>
              <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-ink-700">
                {tip.text}
              </p>
              {tip.phrases && (
                <p lang="fi" className="mt-3 text-[15px] leading-relaxed text-ink-500">
                  {tip.phrases.map((phrase, j) => (
                    <span key={phrase}>
                      {j > 0 && <span className="mx-2 text-ink-300">·</span>}
                      <span className="text-ink-900">{phrase}</span>
                    </span>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ol>
        <p className="mt-12 text-[15px] text-ink-500">
          New to the exam? Read the{" "}
          <Link href="/yki-speaking-test" className="text-ink-900 underline underline-offset-4 hover:text-accent">
            guide to the YKI speaking test
          </Link>
          .
        </p>
      </div>
    </section>
  );
}

export function RelatedTasks({ task, all }: { task: SpeakingTask; all: SpeakingTask[] }) {
  // The next few tasks in the same category, wrapping around, so every task
  // page links forward and the whole category forms a chain.
  const start = all.findIndex((t) => t.id === task.id);
  const related = Array.from({ length: Math.min(6, all.length - 1) }, (_, i) =>
    all[(start + i + 1) % all.length],
  );

  return (
    <section aria-labelledby="related-heading" className="border-t border-line bg-surface">
      <div className={`${container} py-16 sm:py-20`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2
            id="related-heading"
            className="text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink-900"
          >
            More <span lang="fi">{CATEGORY_LABELS[task.category]}</span> tasks
          </h2>
          <Link
            href={`${categoryPath(task.category)}#tasks`}
            className="text-[15px] text-ink-900 underline underline-offset-4 hover:text-accent"
          >
            All {all.length} {CATEGORY_INFO[task.category].en.toLowerCase()} tasks
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-1 border-t border-line md:grid-cols-2 md:gap-x-12">
          {related.map((t) => (
            <li key={t.id} className="border-b border-line">
              <Link href={taskPath(t)} className="group block py-5">
                <span
                  lang="fi"
                  className="block text-[17px] font-medium text-ink-900 transition-colors duration-150 group-hover:text-accent"
                >
                  {t.title}
                </span>
                <span lang="fi" className="mt-1 line-clamp-2 text-[15px] leading-relaxed text-ink-500">
                  {t.prompt}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
