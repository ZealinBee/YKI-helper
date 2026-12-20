import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { btnPrimary, container } from "@/components/ui";
import { type ServerI18n, getI18n } from "@/i18n/dictionary";
import {
  FREE_PLAN,
  PRO_PRICES,
  SITE_NAME,
  absoluteUrl,
  breadcrumbJsonLd,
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

// Long-form guide to the YKI speaking test (puhumisen osakoe), with an FAQ that
// is mirrored in FAQPage structured data. Keep claims conservative and point to
// the official sources: exam rules and citizenship requirements change.

const PATH = "/yki-speaking-test";
const TITLE = "YKI Speaking Test Guide: Tasks, Levels and Tips";
const DESCRIPTION =
  "How the YKI speaking test (puhumisen osakoe) works: the four task types, thinking and speaking times, how the 1–6 levels are scored, and how to prepare.";
const UPDATED = "2026-12-18";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  absoluteTitle: true,
});

const OFFICIAL = {
  oph: "https://www.oph.fi/en/national-certificates-language-proficiency-yki",
  results: "https://www.oph.fi/en/education-and-qualifications/after-yki-test",
  examples: "https://ykitesti.solki.jyu.fi/en/tutustu-testiin/in-english/",
  migri: "https://migri.fi/en/language-skills-requirement",
};

const LEVELS = [
  { band: "Perustaso", key: "basic", levels: "1–2", cefr: "A1–A2" },
  { band: "Keskitaso", key: "intermediate", levels: "3–4", cefr: "B1–B2" },
  { band: "Ylin taso", key: "advanced", levels: "5–6", cefr: "C1–C2" },
] as const;

/** FAQ order; the text is in t.guides.yki.faq.items. */
const FAQ_KEYS = [
  "what",
  "happens",
  "scored",
  "citizenship",
  "timing",
  "accuracy",
  "free",
] as const;

/** The FAQ in one language, with every placeholder filled. */
function faqEntries({ t, fmt, plural, intl }: ServerI18n): { q: string; a: string }[] {
  const faq = t.guides.yki.faq;
  const timings = CATEGORY_ORDER.map((c) => {
    const timing = typicalTiming(tasksInCategory(c));
    return fmt(faq.timingItem, {
      label: CATEGORY_LABELS[c],
      type: t.common.categories[c].name.toLocaleLowerCase(intl),
      prep: timing.prep,
      speak: formatTime(timing.speak),
    });
  }).join(faq.timingSeparator);
  const vars = {
    site: SITE_NAME,
    timings,
    summary: plural(t.guides.freeSummary[FREE_PLAN.period], FREE_PLAN.answers),
    anon: FREE_PLAN.anonAnswers,
    monthly: PRO_PRICES.monthly,
    yearly: PRO_PRICES.yearly,
  };
  return FAQ_KEYS.map((key) => ({
    q: fmt(faq.items[key].q, vars),
    a: fmt(faq.items[key].a, vars),
  }));
}

// Structured data stays English (SEO), whatever the interface language.
const FAQ_EN = faqEntries(getI18n("en"));

const jsonLd = [
  breadcrumbJsonLd([
    ["YKI Speaking Practice", "/speaking"],
    ["YKI speaking test guide", PATH],
  ]),
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl(PATH),
    inLanguage: "en",
    dateModified: UPDATED,
    author: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
    publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
    image: absoluteUrl("/opengraph-image"),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_EN.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  },
];

const h2 = "text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink-900";
const body = "max-w-[66ch] space-y-4 text-[17px] leading-[1.7] text-ink-700";
const link = "font-medium text-ink-900 underline underline-offset-4 hover:text-accent";

export default async function GuidePage({ params }: PageProps<"/[lang]/yki-speaking-test">) {
  const { lang } = await params;
  const i18n = getI18n(lang);
  const { t, fmt, plural, rich, locale, intl } = i18n;
  const copy = t.guides.yki;
  const fi = (chunk: ReactNode) => <span lang="fi">{chunk}</span>;
  const b = (chunk: ReactNode) => <strong className="font-medium text-ink-900">{chunk}</strong>;
  const external = (href: string) =>
    function ExternalLink(chunk: ReactNode) {
      return (
        <a href={href} className={link} target="_blank" rel="noopener noreferrer">
          {chunk}
        </a>
      );
    };
  const updated = new Intl.DateTimeFormat(intl, {
    month: "long",
    year: "numeric",
    calendar: "gregory",
    timeZone: "UTC",
  }).format(new Date(`${UPDATED}T00:00:00Z`));

  return (
    <main className={`${container} flex-1 py-16 sm:py-24`}>
      <JsonLd data={jsonLd} />
      <article className="mx-auto max-w-[760px]">
        <header className="animate-rise">
          <p className="label">{fmt(copy.updated, { date: updated })}</p>
          <h1 className="mt-5 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
            {copy.title}
          </h1>
          <p className="mt-6 text-lg leading-[1.65] text-ink-700 sm:text-xl">
            {rich(copy.lead, { fi })}
          </p>
        </header>

        <section aria-labelledby="what" className="mt-16 border-t border-line pt-10">
          <h2 id="what" className={h2}>{copy.what.heading}</h2>
          <div className={`mt-5 ${body}`}>
            <p>{rich(copy.what.p1, { fi })}</p>
            <p>{rich(copy.what.p2, { fi })}</p>
          </div>
        </section>

        <section aria-labelledby="tasks" className="mt-16 border-t border-line pt-10">
          <h2 id="tasks" className={h2}>{copy.tasks.heading}</h2>
          <p className={`mt-5 ${body}`}>{copy.tasks.intro}</p>
          <ul className="mt-8 border-t border-line">
            {CATEGORY_ORDER.map((c) => {
              const list = tasksInCategory(c);
              const timing = typicalTiming(list);
              return (
                <li key={c} className="border-b border-line py-6">
                  <h3 className="text-[20px] font-medium text-ink-900">
                    <span lang="fi">{CATEGORY_LABELS[c]}</span>
                    {locale !== "fi" && (
                      <span className="text-ink-500"> · {t.common.categories[c].name}</span>
                    )}
                  </h3>
                  <p className="mt-2 max-w-[66ch] text-[16px] leading-relaxed text-ink-700">
                    {t.guides.taskTypes[c].intro}
                  </p>
                  <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-500">
                    <span>{fmt(copy.tasks.thinking, { prep: timing.prep })}</span>
                    <span>{fmt(copy.tasks.speaking, { speak: formatTime(timing.speak) })}</span>
                    <Link href={categoryPath(c)} className={link}>
                      {plural(copy.tasks.link, list.length)}
                    </Link>
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="levels" className="mt-16 border-t border-line pt-10">
          <h2 id="levels" className={h2}>{copy.levels.heading}</h2>
          <div className={`mt-5 ${body}`}>
            <p>{copy.levels.intro}</p>
          </div>
          <div className="mt-8 overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[440px] text-start text-[15px]">
              <thead className="border-b border-line text-sm text-ink-500">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">{copy.levels.colTestLevel}</th>
                  <th scope="col" className="px-4 py-3 font-medium">{copy.levels.colYkiLevels}</th>
                  <th scope="col" className="px-4 py-3 font-medium">{copy.levels.colCefr}</th>
                </tr>
              </thead>
              <tbody>
                {LEVELS.map((l) => (
                  <tr key={l.band} className="border-b border-line last:border-0">
                    <th scope="row" className="px-4 py-3 font-medium text-ink-900">
                      <span lang="fi">{l.band}</span>
                      {locale !== "fi" && (
                        <span className="font-normal text-ink-500"> · {t.common.bands[l.key]}</span>
                      )}
                    </th>
                    <td className="px-4 py-3 tabular-nums text-ink-700">
                      <bdi dir="ltr">{l.levels}</bdi>
                    </td>
                    <td className="px-4 py-3 text-ink-700">
                      <bdi dir="ltr">{l.cefr}</bdi>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={`mt-6 ${body}`}>
            <p>{copy.levels.outro}</p>
          </div>
        </section>

        <section aria-labelledby="citizenship" className="mt-16 border-t border-line pt-10">
          <h2 id="citizenship" className={h2}>{copy.citizenship.heading}</h2>
          <div className={`mt-5 ${body}`}>
            <p>{rich(copy.citizenship.body, { link: external(OFFICIAL.migri) })}</p>
          </div>
        </section>

        <section aria-labelledby="prepare" className="mt-16 border-t border-line pt-10">
          <h2 id="prepare" className={h2}>{copy.prepare.heading}</h2>
          <ol className={`mt-5 list-decimal ps-5 ${body} [&_li]:ps-1`}>
            <li>{rich(copy.prepare.aloud, { b })}</li>
            <li>{rich(copy.prepare.frames, { b, fi })}</li>
            <li>{rich(copy.prepare.fix, { b })}</li>
            <li>{rich(copy.prepare.range, { b }, { count: SPEAKING_TASKS.length })}</li>
          </ol>
          <Link href="/speaking" className={`${btnPrimary} mt-10`}>
            {copy.prepare.cta}
          </Link>
        </section>

        <section aria-labelledby="faq" className="mt-16 border-t border-line pt-10">
          <h2 id="faq" className={h2}>{copy.faq.heading}</h2>
          <dl className="mt-8 border-t border-line">
            {faqEntries(i18n).map(({ q, a }) => (
              <div key={q} className="border-b border-line py-6">
                <dt className="text-[17px] font-medium text-ink-900">{q}</dt>
                <dd className="mt-2 max-w-[66ch] text-[16px] leading-relaxed text-ink-700">{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <footer className="mt-16 border-t border-line pt-6 text-sm leading-relaxed text-ink-500">
          {rich(
            copy.sources,
            {
              oph: external(OFFICIAL.oph),
              results: external(OFFICIAL.results),
              examples: external(OFFICIAL.examples),
            },
            { site: SITE_NAME },
          )}
        </footer>
      </article>
    </main>
  );
}
