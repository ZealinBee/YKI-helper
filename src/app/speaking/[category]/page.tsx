import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import SpeakingPractice from "@/components/SpeakingPractice";
import { TaskTypeTips } from "@/components/TaskGuideSections";
import { btnPrimary, btnText, container } from "@/components/ui";
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/site";
import {
  CATEGORY_INFO,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  categoryPath,
  formatTime,
  isTaskCategory,
  taskPath,
  tasksInCategory,
  typicalTiming,
} from "@/lib/speaking-tasks";
import { TASK_TYPE_GUIDES } from "@/lib/task-guides";

// Hub for one task type, e.g. /speaking/kerronta: what the task type is, the
// task browser opened on it, and how to answer it. Prerendered for all four.

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORY_ORDER.map((category) => ({ category }));
}

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  if (!isTaskCategory(category)) return {};
  const guide = TASK_TYPE_GUIDES[category];
  return pageMetadata({
    title: guide.metaTitle,
    description: guide.metaDescription,
    path: categoryPath(category),
    absoluteTitle: true,
  });
}

export default async function TaskTypePage({ params }: Props) {
  const { category } = await params;
  if (!isTaskCategory(category)) notFound();

  const guide = TASK_TYPE_GUIDES[category];
  const tasks = tasksInCategory(category);
  const timing = typicalTiming(tasks);
  const label = CATEGORY_LABELS[category];

  const jsonLd = [
    breadcrumbJsonLd([
      ["YKI Speaking Practice", "/speaking"],
      [`${label} (${CATEGORY_INFO[category].en})`, categoryPath(category)],
    ]),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: guide.metaTitle,
      description: guide.metaDescription,
      url: absoluteUrl(categoryPath(category)),
      inLanguage: "en",
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: tasks.length,
        itemListElement: tasks.map((t, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: t.title,
          url: absoluteUrl(taskPath(t)),
        })),
      },
    },
  ];

  const intro = (
    <section className={`${container} pt-16 pb-16 sm:pt-24 sm:pb-20`}>
      <div className="animate-rise">
        <nav aria-label="Breadcrumb" className="label">
          <Link href="/speaking" className="hover:text-ink-900">
            YKI speaking
          </Link>
          <span className="mx-2 text-ink-300">/</span>
          <span>Task type</span>
        </nav>
        <h1 className="mt-5 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[60px]">
          <span lang="fi">{label}</span>
          <span className="text-ink-500">: {guide.heading.toLowerCase()}</span>
        </h1>
        <p className="mt-6 max-w-[38rem] text-lg leading-[1.65] text-ink-700 sm:text-xl">
          {guide.intro}
        </p>
        <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6">
          <div>
            <dt className="label">Tasks</dt>
            <dd className="mt-1.5 text-[17px] tabular-nums text-ink-900">{tasks.length}</dd>
          </div>
          <div>
            <dt className="label">Thinking time</dt>
            <dd className="mt-1.5 text-[17px] tabular-nums text-ink-900">{timing.prep} s</dd>
          </div>
          <div>
            <dt className="label">Speaking time</dt>
            <dd className="mt-1.5 text-[17px] tabular-nums text-ink-900">
              {formatTime(timing.speak)}
            </dd>
          </div>
        </dl>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={taskPath(tasks[0])} className={btnPrimary}>
            Start with “<span lang="fi">{tasks[0].title}</span>”
          </Link>
          <a href="#tasks" className={btnText}>
            Browse all {tasks.length} tasks
          </a>
        </div>
      </div>
    </section>
  );

  return (
    <main className="flex-1">
      <JsonLd data={jsonLd} />
      <SpeakingPractice initialCategory={category} intro={intro} />
      <TaskTypeTips category={category} />
    </main>
  );
}
