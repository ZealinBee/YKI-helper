import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SpeakingPractice from "@/components/SpeakingPractice";
import { container } from "@/components/ui";
import {
  FREE_DAILY_LIMIT,
  PRO_PRICES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  absoluteUrl,
  pageMetadata,
} from "@/lib/site";
import {
  CATEGORY_INFO,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  SPEAKING_TASKS,
  categoryPath,
  formatTime,
  tasksInCategory,
  typicalTiming,
} from "@/lib/speaking-tasks";
import { TASK_TYPE_GUIDES } from "@/lib/task-guides";

// The main page: the practice app (a client component, still fully
// server-rendered) plus a short overview of the four task types that links to
// each task-type hub.

export const metadata: Metadata = pageMetadata({
  title: `${SITE_NAME} – ${SITE_TAGLINE}`,
  absoluteTitle: true,
  description: SITE_DESCRIPTION,
  path: "/speaking",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: absoluteUrl("/speaking"),
  description: SITE_DESCRIPTION,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any (web browser)",
  inLanguage: ["en", "fi"],
  isAccessibleForFree: true,
  offers: [
    {
      "@type": "Offer",
      name: `Free: ${FREE_DAILY_LIMIT} rated answers a day`,
      price: "0",
      priceCurrency: "EUR",
    },
    {
      "@type": "Offer",
      name: "Pro monthly",
      price: String(PRO_PRICES.monthly),
      priceCurrency: "EUR",
      url: absoluteUrl("/pricing"),
    },
    {
      "@type": "Offer",
      name: "Pro yearly",
      price: String(PRO_PRICES.yearly),
      priceCurrency: "EUR",
      url: absoluteUrl("/pricing"),
    },
  ],
  featureList: [
    `${SPEAKING_TASKS.length} YKI keskitaso speaking tasks: Kerronta, Mielipide, Tilanne, Puhelu`,
    "Record your spoken answer in the browser with exam prep and speaking timers",
    "AI rates your answer on the YKI 1–6 proficiency scale",
    "Sentence-by-sentence corrections with explanations",
    "Polished version of your own answer and a model answer",
    "Concrete tips on what to improve next",
  ],
  audience: {
    "@type": "EducationalAudience",
    educationalRole: "student",
    audienceType: "Finnish learners preparing for the YKI test",
  },
};

export default function SpeakingPage() {
  return (
    <main className="flex-1">
      <JsonLd data={jsonLd} />
      <SpeakingPractice />

      <section aria-labelledby="task-types-heading" className="border-t border-line">
        <div className={`${container} py-16 sm:py-20`}>
          <h2
            id="task-types-heading"
            className="text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink-900"
          >
            The four YKI speaking task types
          </h2>
          <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-ink-700">
            The intermediate (keskitaso) YKI speaking test is recorded in a language studio,
            with no live partner. Every task here follows one of its four task types and uses
            the exam&rsquo;s own thinking and speaking times.{" "}
            <Link
              href="/yki-speaking-test"
              className="text-ink-900 underline underline-offset-4 hover:text-accent"
            >
              Read the full guide
            </Link>
            .
          </p>
          <ul className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {CATEGORY_ORDER.map((c) => {
              const list = tasksInCategory(c);
              const timing = typicalTiming(list);
              return (
                <li key={c} className="border-t border-line pt-5">
                  <h3 className="text-[17px] font-medium text-ink-900">
                    <Link href={categoryPath(c)} className="hover:text-accent">
                      <span lang="fi">{CATEGORY_LABELS[c]}</span>
                      <span className="text-ink-500"> · {CATEGORY_INFO[c].en}</span>
                    </Link>
                  </h3>
                  <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-ink-700">
                    {TASK_TYPE_GUIDES[c].intro}
                  </p>
                  <p className="mt-2 text-sm text-ink-500">
                    {list.length} tasks · thinking {timing.prep} s · speaking{" "}
                    {formatTime(timing.speak)}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </main>
  );
}
