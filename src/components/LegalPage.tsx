// Shared layout for legal documents: one readable column (66ch measure), a
// short "plain English" summary card, then numbered sections. The documents
// are English only: in other interface languages a short notice in that
// language comes first, and the English text is marked lang="en" dir="ltr".

import type { ReactNode } from "react";
import Link from "next/link";
import { container } from "@/components/ui";
import { LEGAL } from "@/lib/legal";
import { getI18n } from "@/i18n/dictionary";

export function LegalPage({
  lang,
  title,
  intro,
  summary,
  children,
}: {
  /** The interface language (the route's [lang]). */
  lang: string;
  title: string;
  intro: ReactNode;
  summary: string[];
  children: ReactNode;
}) {
  const { t, locale } = getI18n(lang);
  return (
    <main className={`${container} flex-1 py-12 sm:py-16`}>
      {locale === "en" ? null : (
        <p
          role="note"
          className="mx-auto mb-8 max-w-[720px] rounded-[var(--radius-sm)] border border-line bg-surface px-4 py-3 text-sm text-ink-700"
        >
          {t.common.legalEnglishOnly}
        </p>
      )}
      <article lang="en" dir="ltr" className="mx-auto max-w-[720px]">
        <header className="animate-rise">
          <p className="text-sm font-medium text-ink-500">
            Effective {LEGAL.effectiveDate}
          </p>
          <h1 className="mt-2 text-[32px] leading-[38px] font-semibold tracking-[-0.01em] text-ink-900">
            {title}
          </h1>
          <div className="mt-4 max-w-[66ch] text-[17px] leading-7 text-ink-700">{intro}</div>
        </header>

        <section
          aria-label="Summary"
          className="glass-strong mt-8 rounded-[var(--radius-lg)] p-6 sm:p-7"
        >
          <h2 className="text-sm font-semibold tracking-wide text-ink-500 uppercase">
            The short version
          </h2>
          <ul className="mt-3 space-y-2 text-[16px] leading-[26px] text-ink-900">
            {summary.map((line) => (
              <li key={line} className="flex gap-3">
                <span aria-hidden="true" className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-10 space-y-10">{children}</div>

        <footer className="mt-14 border-t border-line pt-6 text-sm text-ink-500">
          Questions? Email{" "}
          <a href={`mailto:${LEGAL.contactEmail}`} className="font-medium text-ink-900 underline underline-offset-4">
            {LEGAL.contactEmail}
          </a>
          . See also the{" "}
          <Link href="/privacy" className="font-medium text-ink-900 underline underline-offset-4">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/tos" className="font-medium text-ink-900 underline underline-offset-4">
            Terms of Service
          </Link>
          .
        </footer>
      </article>
    </main>
  );
}

export function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-[20px] leading-7 font-semibold text-ink-900">
        <span className="mr-2 font-mono text-ink-500 tabular-nums">{n}.</span>
        {title}
      </h2>
      <div className="mt-3 max-w-[66ch] space-y-3 text-[16px] leading-[26px] text-ink-700 [&_a]:font-medium [&_a]:text-ink-900 [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-ink-900 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
