import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SpeakingPractice from "@/components/SpeakingPractice";
import { btnPrimary, container } from "@/components/ui";
import { type ServerI18n, getI18n } from "@/i18n/dictionary";
import {
  FREE_PLAN,
  FREE_SUMMARY,
  PRO_PRICES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  absoluteUrl,
  pageMetadata,
} from "@/lib/site";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  SPEAKING_TASKS,
  categoryPath,
  formatTime,
  tasksInCategory,
  typicalTiming,
} from "@/lib/speaking-tasks";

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
      name: `Free: ${FREE_SUMMARY}`,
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

function plans({ t, fmt, plural }: ServerI18n) {
  const free = t.guides.speaking.plans.free;
  const pro = t.guides.speaking.plans.pro;
  return [
    {
      id: "free",
      name: free.name,
      price: free.price,
      per: "",
      items: [
        fmt(free.answers, {
          summary: plural(t.guides.freeSummary[FREE_PLAN.period], FREE_PLAN.answers),
          anon: FREE_PLAN.anonAnswers,
        }),
        free.feedback,
        free.timings,
      ],
    },
    {
      id: "pro",
      name: "Pro",
      price: fmt(pro.price, { n: PRO_PRICES.monthly }),
      per: fmt(pro.per, { yearly: PRO_PRICES.yearly }),
      items: [pro.unlimited, pro.corrections, pro.stats, pro.mockExams],
    },
  ];
}

export default async function SpeakingPage({ params }: PageProps<"/[lang]/speaking">) {
  const { lang } = await params;
  const i18n = getI18n(lang);
  const { t, plural, rich, locale } = i18n;
  const copy = t.guides.speaking;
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
            {copy.taskTypes.heading}
          </h2>
          <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-ink-700">
            {rich(copy.taskTypes.intro, {
              fi: (chunk) => <span lang="fi">{chunk}</span>,
              link: (chunk) => (
                <Link
                  href="/yki-speaking-test"
                  className="text-ink-900 underline underline-offset-4 hover:text-accent"
                >
                  {chunk}
                </Link>
              ),
            })}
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
                      {locale !== "fi" && (
                        <span className="text-ink-500"> · {t.common.categories[c].name}</span>
                      )}
                    </Link>
                  </h3>
                  <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-ink-700">
                    {t.guides.taskTypes[c].intro}
                  </p>
                  <p className="mt-2 text-sm text-ink-500">
                    {plural(copy.taskTypes.meta, list.length, {
                      prep: timing.prep,
                      speak: formatTime(timing.speak),
                    })}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="plans-heading" className="border-t border-line">
        <div className={`${container} py-16 sm:py-20`}>
          <h2
            id="plans-heading"
            className="text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink-900"
          >
            {copy.plans.heading}
          </h2>
          <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-ink-700">
            {copy.plans.intro}
          </p>
          <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {plans(i18n).map((plan) => (
              <div key={plan.id} className="border-t border-line pt-5">
                <h3 className="label">{plan.name}</h3>
                <p className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-[32px] font-medium leading-none tracking-[-0.02em] text-ink-900">
                    {plan.price}
                  </span>
                  {plan.per ? <span className="text-[15px] text-ink-500">{plan.per}</span> : null}
                </p>
                <ul className="mt-5 space-y-2 text-[15px] leading-relaxed text-ink-700">
                  {plan.items.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span aria-hidden="true" className="text-ink-300">
                        –
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                {plan.id === "pro" ? (
                  <Link prefetch={false} href="/pricing" className={`${btnPrimary} mt-6`}>
                    {copy.plans.pro.cta}
                  </Link>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
