import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import SpeakingPractice from "@/components/SpeakingPractice";
import { RelatedTasks, TaskTypeTips } from "@/components/TaskGuideSections";
import { SITE_NAME, absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/site";
import {
  CATEGORY_INFO,
  CATEGORY_LABELS,
  SPEAKING_TASKS,
  type SpeakingTask,
  categoryPath,
  getTaskBySlug,
  isTaskCategory,
  taskPath,
  taskSlug,
  tasksInCategory,
} from "@/lib/speaking-tasks";

// One speaking task, e.g. /speaking/kerronta/harrastus. The page is the
// practice screen itself (prompt, hints, timings, recorder), followed by tips
// for the task type and links to related tasks. Prerendered for every task.

export const dynamicParams = false;

export function generateStaticParams() {
  return SPEAKING_TASKS.map((t) => ({ category: t.category, slug: taskSlug(t) }));
}

type Props = PageProps<"/[lang]/speaking/[category]/[slug]">;

async function resolveTask(params: Props["params"]): Promise<SpeakingTask | undefined> {
  const { category, slug } = await params;
  return isTaskCategory(category) ? getTaskBySlug(category, slug) : undefined;
}

// Cut text at a word boundary so meta descriptions stay within ~155 chars.
function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[.,;:!?]+$/, "")}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const task = await resolveTask(params);
  if (!task) return {};
  const label = CATEGORY_LABELS[task.category];
  return pageMetadata({
    title: `${task.title} – YKI ${label.toLowerCase()} speaking task`,
    absoluteTitle: true,
    description: `${clip(task.prompt, 90)} Practice this YKI ${CATEGORY_INFO[task.category].en.toLowerCase()} task and get an AI rating on the 1–6 scale.`,
    path: taskPath(task),
  });
}

export default async function TaskPage({ params }: Props) {
  const { lang } = await params;
  const task = await resolveTask(params);
  if (!task) notFound();

  const label = CATEGORY_LABELS[task.category];
  const en = CATEGORY_INFO[task.category].en;
  const url = absoluteUrl(taskPath(task));

  const jsonLd = [
    breadcrumbJsonLd([
      ["YKI Speaking Practice", "/speaking"],
      [`${label} (${en})`, categoryPath(task.category)],
      [task.title, taskPath(task)],
    ]),
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: task.title,
      description: task.prompt,
      url,
      inLanguage: "fi",
      learningResourceType: "Speaking exercise",
      educationalLevel: "YKI keskitaso (intermediate, levels 3–4)",
      teaches: "Speaking Finnish",
      timeRequired: `PT${task.prepSeconds + task.speakSeconds}S`,
      isAccessibleForFree: true,
      about: `YKI speaking test – ${label} (${en})`,
      isPartOf: {
        "@type": "CollectionPage",
        name: `YKI ${label} speaking tasks`,
        url: absoluteUrl(categoryPath(task.category)),
      },
      provider: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
    },
  ];

  return (
    <main className="flex-1">
      <JsonLd data={jsonLd} />
      <SpeakingPractice key={task.id} initialTask={task} />
      <TaskTypeTips lang={lang} category={task.category} />
      <RelatedTasks lang={lang} task={task} all={tasksInCategory(task.category)} />
    </main>
  );
}
