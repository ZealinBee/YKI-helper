import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { btnPrimary, container } from "@/components/ui";
import {
  FREE_DAILY_LIMIT,
  PRO_PRICES,
  SITE_NAME,
  absoluteUrl,
  breadcrumbJsonLd,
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
  { band: "Perustaso", en: "Basic", levels: "1–2", cefr: "A1–A2" },
  { band: "Keskitaso", en: "Intermediate", levels: "3–4", cefr: "B1–B2" },
  { band: "Ylin taso", en: "Advanced", levels: "5–6", cefr: "C1–C2" },
];

function timingSentence() {
  return CATEGORY_ORDER.map((c) => {
    const t = typicalTiming(tasksInCategory(c));
    return `${CATEGORY_LABELS[c]} (${CATEGORY_INFO[c].en.toLowerCase()}): about ${t.prep} seconds to think and ${formatTime(t.speak)} to speak`;
  }).join("; ");
}

const FAQ: { q: string; a: string }[] = [
  {
    q: "What is the YKI test?",
    a: "YKI (Yleinen kielitutkinto, the National Certificates of Language Proficiency) is the Finnish state language test for adults, run by the Finnish National Agency for Education (Opetushallitus). It is offered at three levels (basic, intermediate and advanced) and has four subtests: speaking, listening comprehension, writing and reading comprehension. Each subtest gets its own level.",
  },
  {
    q: "What happens in the YKI speaking test?",
    a: "At the intermediate level you take the speaking test alone in a language studio. You hear and read short tasks, get a moment to think, and your spoken answers are recorded. There is no live conversation partner. The tasks are narration (kerronta), giving an opinion (mielipide), reacting to everyday situations (tilanne) and simulated dialogues such as phone calls (puhelu).",
  },
  {
    q: "How is the YKI speaking test scored?",
    a: "Trained raters listen to your recordings afterwards and give the speaking subtest a level on the 1–6 scale. In the intermediate test the result is level 3 or 4; below 3 the subtest is not passed. Raters look at how well you complete each task, how fluently and understandably you speak, and the range and accuracy of your vocabulary and grammar.",
  },
  {
    q: "What YKI level do I need for Finnish citizenship?",
    a: "Finnish citizenship requires at least satisfactory (level 3) skills in Finnish or Swedish, and an intermediate YKI certificate is the usual way to prove it. The Finnish Immigration Service (Migri) decides which subtest results count, and its rules have changed over time, so check Migri’s language skills requirement page before you book a test.",
  },
  {
    q: "How long do I have to think and speak in each task?",
    a: `It depends on the task type. Based on the official example tasks: ${timingSentence()}. Situation tasks are deliberately short, so practise answering straight away.`,
  },
  {
    q: "How accurate is the AI rating?",
    a: "The AI rating is an estimate based on the YKI level descriptions, not an official result. It is most useful for practice: seeing your recurring grammar mistakes, hearing what a polished version of your own answer sounds like, and tracking whether you are moving from level 3 towards level 4.",
  },
  {
    q: `Is ${SITE_NAME} free?`,
    a: `Yes. You get ${FREE_DAILY_LIMIT} rated answers a day for free, with no account needed. Pro removes the daily limit for €${PRO_PRICES.monthly} a month or €${PRO_PRICES.yearly} a year. Your recordings are stored only in your own browser. If you sign in, your transcripts and feedback are also saved to your account so you can review them on any device.`,
  },
];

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
    mainEntity: FAQ.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  },
];

const h2 = "text-[28px] font-medium leading-tight tracking-[-0.02em] text-ink-900";
const body = "max-w-[66ch] space-y-4 text-[17px] leading-[1.7] text-ink-700";
const link = "font-medium text-ink-900 underline underline-offset-4 hover:text-accent";

export default function GuidePage() {
  return (
    <main className={`${container} flex-1 py-16 sm:py-24`}>
      <JsonLd data={jsonLd} />
      <article className="mx-auto max-w-[760px]">
        <header className="animate-rise">
          <p className="label">Guide · Updated December 2026</p>
          <h1 className="mt-5 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
            The YKI speaking test, explained
          </h1>
          <p className="mt-6 text-lg leading-[1.65] text-ink-700 sm:text-xl">
            Everything you need to know about the speaking part of the intermediate YKI test
            (<span lang="fi">puhumisen osakoe</span>): what the tasks look like, how long you get,
            how it is scored, and how to prepare.
          </p>
        </header>

        <section aria-labelledby="what" className="mt-16 border-t border-line pt-10">
          <h2 id="what" className={h2}>What the speaking test is</h2>
          <div className={`mt-5 ${body}`}>
            <p>
              YKI (<span lang="fi">Yleinen kielitutkinto</span>, the National Certificates of
              Language Proficiency) is Finland&rsquo;s state language test for adults. It has four
              subtests (speaking, listening comprehension, writing and reading comprehension) and
              each one gets its own level.
            </p>
            <p>
              At the intermediate level (<span lang="fi">keskitaso</span>) the speaking test is
              taken in a language studio. You hear and read each task, get a short time to think,
              and your answer is recorded. There is nobody to talk to, so you have to keep going on
              your own, which is exactly what makes practising out loud so useful.
            </p>
          </div>
        </section>

        <section aria-labelledby="tasks" className="mt-16 border-t border-line pt-10">
          <h2 id="tasks" className={h2}>The four task types</h2>
          <p className={`mt-5 ${body}`}>
            Times below are typical for each task type, based on the official example tasks.
          </p>
          <ul className="mt-8 border-t border-line">
            {CATEGORY_ORDER.map((c) => {
              const list = tasksInCategory(c);
              const t = typicalTiming(list);
              return (
                <li key={c} className="border-b border-line py-6">
                  <h3 className="text-[20px] font-medium text-ink-900">
                    <span lang="fi">{CATEGORY_LABELS[c]}</span>
                    <span className="text-ink-500"> · {CATEGORY_INFO[c].en}</span>
                  </h3>
                  <p className="mt-2 max-w-[66ch] text-[16px] leading-relaxed text-ink-700">
                    {TASK_TYPE_GUIDES[c].intro}
                  </p>
                  <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-500">
                    <span>Thinking {t.prep} s</span>
                    <span>Speaking {formatTime(t.speak)}</span>
                    <Link href={categoryPath(c)} className={link}>
                      {list.length} practice tasks and tips
                    </Link>
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="levels" className="mt-16 border-t border-line pt-10">
          <h2 id="levels" className={h2}>How the levels work</h2>
          <div className={`mt-5 ${body}`}>
            <p>
              YKI uses a six-level scale, grouped into three test levels. In the intermediate test
              each subtest is rated 3 or 4; if your performance is below level 3, that subtest is
              not passed. The YKI levels line up roughly with the European CEFR scale.
            </p>
          </div>
          <div className="mt-8 overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[440px] text-left text-[15px]">
              <thead className="border-b border-line text-sm text-ink-500">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Test level</th>
                  <th scope="col" className="px-4 py-3 font-medium">YKI levels</th>
                  <th scope="col" className="px-4 py-3 font-medium">About CEFR</th>
                </tr>
              </thead>
              <tbody>
                {LEVELS.map((l) => (
                  <tr key={l.band} className="border-b border-line last:border-0">
                    <th scope="row" className="px-4 py-3 font-medium text-ink-900">
                      <span lang="fi">{l.band}</span>
                      <span className="font-normal text-ink-500"> · {l.en}</span>
                    </th>
                    <td className="px-4 py-3 tabular-nums text-ink-700">{l.levels}</td>
                    <td className="px-4 py-3 text-ink-700">{l.cefr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={`mt-6 ${body}`}>
            <p>
              Raters judge how well you complete each task, how fluently and understandably you
              speak, and the range and accuracy of your vocabulary and grammar. A level 4 answer
              typically covers everything the task asks, links ideas with reasons and examples, and
              keeps going without long pauses.
            </p>
          </div>
        </section>

        <section aria-labelledby="citizenship" className="mt-16 border-t border-line pt-10">
          <h2 id="citizenship" className={h2}>YKI and Finnish citizenship</h2>
          <div className={`mt-5 ${body}`}>
            <p>
              Finnish citizenship requires at least satisfactory (level 3) skills in Finnish or
              Swedish, and an intermediate YKI certificate is the usual way to prove it. The
              Finnish Immigration Service decides which subtest results count, and the rules have
              changed over time, so check{" "}
              <a href={OFFICIAL.migri} className={link} target="_blank" rel="noopener noreferrer">
                Migri&rsquo;s language skills requirement
              </a>{" "}
              before you book a test.
            </p>
          </div>
        </section>

        <section aria-labelledby="prepare" className="mt-16 border-t border-line pt-10">
          <h2 id="prepare" className={h2}>How to prepare</h2>
          <ol className={`mt-5 list-decimal pl-5 ${body} [&_li]:pl-1`}>
            <li>
              <strong className="font-medium text-ink-900">Practise out loud, against the clock.</strong>{" "}
              Thinking an answer through is not the same as saying it. Use the real thinking and
              speaking times so the exam pace feels normal.
            </li>
            <li>
              <strong className="font-medium text-ink-900">Learn a few frames for each task type.</strong>{" "}
              Openers like <span lang="fi">&ldquo;Minun mielestäni…&rdquo;</span> or{" "}
              <span lang="fi">&ldquo;Soitan, koska…&rdquo;</span> give you a confident start.
            </li>
            <li>
              <strong className="font-medium text-ink-900">Listen back and fix one thing at a time.</strong>{" "}
              Most learners repeat the same few mistakes, often cases after verbs and past tense
              forms. Fixing those raises your level faster than learning new words.
            </li>
            <li>
              <strong className="font-medium text-ink-900">Cover the whole topic range.</strong>{" "}
              The exam draws on everyday domains: home, work, studies, health, services, travel,
              free time and the environment. {SPEAKING_TASKS.length} practice tasks here span all of them.
            </li>
          </ol>
          <Link href="/speaking" className={`${btnPrimary} mt-10`}>
            Start practising
          </Link>
        </section>

        <section aria-labelledby="faq" className="mt-16 border-t border-line pt-10">
          <h2 id="faq" className={h2}>Frequently asked questions</h2>
          <dl className="mt-8 border-t border-line">
            {FAQ.map(({ q, a }) => (
              <div key={q} className="border-b border-line py-6">
                <dt className="text-[17px] font-medium text-ink-900">{q}</dt>
                <dd className="mt-2 max-w-[66ch] text-[16px] leading-relaxed text-ink-700">{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <footer className="mt-16 border-t border-line pt-6 text-sm leading-relaxed text-ink-500">
          Official sources:{" "}
          <a href={OFFICIAL.oph} className={link} target="_blank" rel="noopener noreferrer">
            Finnish National Agency for Education (YKI)
          </a>
          ,{" "}
          <a href={OFFICIAL.results} className={link} target="_blank" rel="noopener noreferrer">
            YKI results
          </a>
          ,{" "}
          <a href={OFFICIAL.examples} className={link} target="_blank" rel="noopener noreferrer">
            example tasks (University of Jyväskylä)
          </a>
          . {SITE_NAME} is an independent practice tool and is not affiliated with the YKI test.
        </footer>
      </article>
    </main>
  );
}
