"use client";

// The speaking-practice result. Shared between the live result (right after a
// recording is evaluated) and the history detail (an old, replayed session).
// Give it the feedback + transcript; pass `audioUrl` to show playback of the
// learner's own recording, and `footer` for the mode's action buttons.
//
// Labels are translated (src/i18n/messages/feedback); everything the AI wrote
// (and the learner said) is Finnish and marked lang="fi". Layout is typographic: hairlines, generous
// spacing, colour only where it carries meaning.

import type { ReactNode } from "react";
import Link from "next/link";
import AudioPlayer from "@/components/AudioPlayer";
import { btnPrimary } from "@/components/ui";
import { useI18n } from "@/i18n/client";
import { textDirection, type Locale } from "@/i18n/config";
import { PRO_PRICES } from "@/lib/site";
import type { Correction, Criteria, Feedback } from "@/lib/speaking-tasks";

const CRITERIA_KEYS: (keyof Criteria)[] = ["fluency", "vocabulary", "grammar", "task"];

// Level 3+ meets keskitaso (a pass). Colour is always paired with text.
function passes(level: number) {
  return level >= 3;
}

/** Corrections shown on the free plan; the rest (and the polished answer) need Pro. */
const FREE_CORRECTIONS = 3;

const BANDS = [
  { key: "basic", levels: [1, 2] },
  { key: "intermediate", levels: [3, 4] },
  { key: "advanced", levels: [5, 6] },
] as const;

/**
 * lang/dir for the AI's own words (level label, summary, strengths, tips,
 * explanations): Finnish on older sessions, else the language they were
 * rated in, which may differ from today's interface language.
 */
export function feedbackTextProps(language: Locale | undefined) {
  const lang = language ?? "fi";
  return { lang, dir: textDirection(lang) };
}

export default function FeedbackView({
  feedback,
  transcript,
  audioUrl,
  footer,
  locked = false,
}: {
  feedback: Feedback;
  transcript: string;
  /** Object URL for the learner's recording; omit to hide the player. */
  audioUrl?: string | null;
  /** Mode-specific action buttons rendered at the bottom. */
  footer?: ReactNode;
  /**
   * Free plan: hide the polished answer and all but the first few corrections
   * behind a Pro prompt. The full feedback is still saved, so upgrading
   * unlocks past sessions too.
   */
  locked?: boolean;
}) {
  const { t, plural } = useI18n();
  const fbText = feedbackTextProps(feedback.feedbackLanguage);
  const tv = t.feedback.view;
  // Word-level diff so the before/after columns highlight exactly what the
  // polish changed. Null when there's no polished text to compare against.
  const diff = feedback.polishedText?.trim()
    ? diffWords(transcript, feedback.polishedText)
    : null;
  const level = Math.min(6, Math.max(1, Math.round(feedback.level)));
  const ok = passes(level);
  const shownCorrections = locked
    ? feedback.corrections.slice(0, FREE_CORRECTIONS)
    : feedback.corrections;
  const hiddenCorrections = feedback.corrections.slice(shownCorrections.length);

  return (
    <div className="flex flex-col gap-16">
      {/* Score */}
      <section
        aria-labelledby="score-heading"
        className="animate-rise rounded-lg border border-line bg-surface"
      >
        <div className="grid gap-10 p-6 sm:p-10 md:grid-cols-[220px_minmax(0,1fr)] md:gap-14">
          <div>
            <p className="label">{tv.estimatedLevel}</p>
            <p className="mt-3 flex items-baseline gap-2">
              <span className="text-[96px] font-medium leading-[0.85] tracking-[-0.05em] tabular-nums text-ink-900">
                {level}
              </span>
              <span className="text-2xl text-ink-300">/ 6</span>
            </p>
            <p
              className={`mt-5 flex items-center gap-2 text-sm ${ok ? "text-success" : "text-warning"}`}
            >
              {ok ? <CheckGlyph /> : <span aria-hidden="true" className="font-semibold">!</span>}
              {ok ? tv.meetsIntermediate : tv.belowIntermediate}
            </p>
          </div>

          <div className="min-w-0">
            <h2
              id="score-heading"
              {...fbText}
              className="text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink-900"
            >
              {feedback.levelLabel}
            </h2>
            <LevelScale level={level} />
            <p {...fbText} className="mt-8 max-w-[68ch] text-[17px] leading-[1.7] text-ink-700">
              {feedback.overall}
            </p>
            {feedback.criteria ? <CriteriaRow criteria={feedback.criteria} /> : null}
          </div>
        </div>

        {audioUrl && (
          <div className="flex flex-col gap-3 border-t border-line px-6 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-10">
            <span className="label shrink-0">{tv.yourRecording}</span>
            <div className="w-full sm:flex-1">
              <AudioPlayer src={audioUrl} />
            </div>
          </div>
        )}
      </section>

      {/* What went well / what to improve */}
      {(feedback.strengths.length > 0 || feedback.tips.length > 0) && (
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-16">
          {feedback.strengths.length > 0 && (
            <section>
              <SectionHeading>{tv.wentWell}</SectionHeading>
              <ul {...fbText} className="mt-5 border-t border-line">
                {feedback.strengths.map((s, i) => (
                  <li
                    key={i}
                    className="flex gap-4 border-b border-line py-4 text-[17px] leading-relaxed text-ink-900"
                  >
                    <span className="mt-1.5 text-success">
                      <CheckGlyph />
                    </span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {feedback.tips.length > 0 && (
            <section>
              <SectionHeading>{tv.improveNext}</SectionHeading>
              <ol {...fbText} className="mt-5 border-t border-line">
                {feedback.tips.map((tip, i) => (
                  <li
                    key={i}
                    className="flex gap-4 border-b border-line py-4 text-[17px] leading-relaxed text-ink-900"
                  >
                    <span className="w-4 shrink-0 pt-0.5 font-mono text-sm tabular-nums text-accent">
                      {i + 1}
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}

      {/* Before → after */}
      <section aria-labelledby="compare-heading">
        <SectionHeading id="compare-heading">{tv.polishedHeading}</SectionHeading>
        <p className="mt-2 max-w-[60ch] text-[15px] text-ink-500">
          {diff ? tv.polishedIntro : tv.noPolished}
        </p>
        <div
          className={`mt-6 grid grid-cols-1 overflow-hidden rounded-lg border border-line ${
            diff ? "md:grid-cols-2" : ""
          }`}
        >
          <div className="bg-surface p-6 sm:p-8">
            <p className="label">{tv.whatYouSaid}</p>
            <p lang="fi" className="mt-4 text-[17px] leading-[1.75] text-ink-700">
              {diff ? <DiffText segments={diff.original} tone="removed" /> : transcript}
            </p>
          </div>

          {feedback.polishedText?.trim() && (
            <div className="border-t border-line bg-accent-soft/40 p-6 sm:p-8 md:border-t-0 md:border-s">
              <p className="label !text-accent">{tv.polished}</p>
              {locked ? (
                <ProLock
                  title={t.feedback.lock.polishedTitle}
                  body={t.feedback.lock.polishedBody}
                >
                  <p lang="fi" className="mt-4 text-[17px] leading-[1.75] text-ink-900">
                    {feedback.polishedText}
                  </p>
                </ProLock>
              ) : (
                <p lang="fi" className="mt-4 text-[17px] leading-[1.75] text-ink-900">
                  {diff ? (
                    <DiffText segments={diff.polished} tone="added" />
                  ) : (
                    feedback.polishedText
                  )}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Corrections */}
      {feedback.corrections.length > 0 && (
        <section aria-labelledby="corrections-heading">
          <SectionHeading id="corrections-heading" count={feedback.corrections.length}>
            {tv.corrections}
          </SectionHeading>
          <ol className="mt-5 border-t border-line">
            {shownCorrections.map((c, i) => (
              <CorrectionItem key={i} correction={c} n={i + 1} language={feedback.feedbackLanguage} />
            ))}
          </ol>
          {hiddenCorrections.length > 0 && (
            <ProLock
              title={plural(t.feedback.lock.moreCorrections, hiddenCorrections.length)}
              body={t.feedback.lock.correctionsBody}
            >
              <ol>
                {hiddenCorrections.slice(0, 2).map((c, i) => (
                  <CorrectionItem
                    key={i}
                    correction={c}
                    n={shownCorrections.length + i + 1}
                    language={feedback.feedbackLanguage}
                  />
                ))}
              </ol>
            </ProLock>
          )}
        </section>
      )}

      {/* Model answer — collapsed by default. */}
      {feedback.improvedAnswer?.trim() && (
        <details className="group border-y border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block text-xl font-medium tracking-[-0.01em] text-ink-900">
                {tv.modelAnswer}
              </span>
              <span className="mt-1 block text-[15px] text-ink-500">
                {tv.modelAnswerIntro}
              </span>
            </span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink-500 transition-transform duration-200 ease-out group-open:rotate-45">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
          </summary>
          <p lang="fi" className="max-w-[68ch] pb-8 text-[17px] leading-[1.75] text-ink-700">
            {feedback.improvedAnswer}
          </p>
        </details>
      )}

      {footer}
    </div>
  );
}

function CorrectionItem({
  correction: c,
  n,
  language,
}: {
  correction: Correction;
  n: number;
  language?: Locale;
}) {
  const { t } = useI18n();
  // Older sessions may carry no type, or one this version doesn't know.
  const mistake = c.type ? t.common.mistakes[c.type] : undefined;
  return (
    <li className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-4 border-b border-line py-5 md:grid-cols-[28px_minmax(0,1fr)_minmax(0,1.2fr)] md:gap-x-10">
      <span className="pt-0.5 font-mono text-sm tabular-nums text-ink-300">{n}</span>
      <div lang="fi" className="text-[17px] leading-relaxed">
        <span className="text-ink-500 line-through decoration-danger/60">{c.original}</span>
        <span className="block font-medium text-ink-900">
          <span className="me-2 text-ink-300" aria-label={t.feedback.view.becomes}>
            →
          </span>
          {c.corrected}
        </span>
      </div>
      <p className="col-start-2 mt-2 text-[15px] leading-relaxed text-ink-500 md:col-start-3 md:mt-0">
        {mistake ? <span className="label mb-1 block">{mistake.name}</span> : null}
        <span {...feedbackTextProps(language)}>{c.explanation}</span>
      </p>
    </li>
  );
}

// Pro-only content: the preview underneath is blurred, unreadable to screen
// readers and not selectable, with an upgrade prompt laid over it.
function ProLock({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: ReactNode;
}) {
  const { t, fmt } = useI18n();
  return (
    <div className="relative min-h-[280px]">
      <div
        aria-hidden="true"
        inert
        className="pointer-events-none select-none blur-[6px] [mask-image:linear-gradient(to_bottom,black_40%,transparent)]"
      >
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-lg border border-line bg-surface p-6 text-center">
          <p className="label">Pro</p>
          <p className="mt-2 text-[17px] font-medium text-ink-900">{title}</p>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink-500">{body}</p>
          <Link prefetch={false} href="/pricing" className={`${btnPrimary} mt-5`}>
            {t.feedback.lock.getPro}
          </Link>
          <p className="mt-3 text-sm text-ink-500">
            {fmt(t.feedback.lock.fromPrice, { price: PRO_PRICES.monthly })}
          </p>
        </div>
      </div>
    </div>
  );
}

// The 1–6 YKI scale with the learner's level filled in and the three bands
// (perustaso / keskitaso / ylin taso) labelled underneath.
export function LevelScale({ level }: { level: number }) {
  const { t, fmt } = useI18n();
  return (
    <div
      className="mt-6 max-w-lg"
      aria-label={fmt(t.feedback.view.levelScale, { level })}
      role="img"
    >
      <div className="grid grid-cols-6 gap-1">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n}>
            <span
              className={`block h-1 rounded-full ${n <= level ? "bg-accent" : "bg-line"}`}
            />
            <span
              className={`mt-2 block text-xs tabular-nums ${
                n === level ? "font-medium text-ink-900" : "text-ink-300"
              }`}
            >
              {n}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1 text-xs">
        {BANDS.map((b) => (
          <span
            key={b.key}
            className={(b.levels as readonly number[]).includes(level) ? "text-ink-700" : "text-ink-300"}
          >
            {t.common.bands[b.key]}
          </span>
        ))}
      </div>
    </div>
  );
}

// Per-skill sub-scores, shown under the summary when the evaluator gave them.
export function CriteriaRow({ criteria }: { criteria: Criteria }) {
  const { t } = useI18n();
  return (
    <dl className="mt-8 grid max-w-lg grid-cols-2 gap-x-8 gap-y-4 border-t border-line pt-6 sm:grid-cols-4">
      {CRITERIA_KEYS.map((key) => {
        const v = Math.min(6, Math.max(1, Math.round(Number(criteria[key]) || 1)));
        return (
          <div key={key}>
            <dt className="text-xs text-ink-500">{t.common.criteria[key]}</dt>
            <dd className="mt-1 text-xl font-medium tabular-nums text-ink-900">
              {v}
              <span className="text-sm font-normal text-ink-300"> / 6</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function SectionHeading({
  children,
  count,
  id,
}: {
  children: ReactNode;
  count?: number;
  id?: string;
}) {
  return (
    <h3
      id={id}
      className="flex items-baseline gap-3 text-xl font-medium tracking-[-0.01em] text-ink-900"
    >
      {children}
      {count !== undefined && (
        <span className="text-sm font-normal tabular-nums text-ink-300">{count}</span>
      )}
    </h3>
  );
}

function CheckGlyph() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

// --- Word-level diff for the before/after columns ---

interface DiffSegment {
  text: string;
  /** True when this word differs between the original and the polished text. */
  changed: boolean;
}

interface WordDiff {
  /** The original transcript, with removed/replaced words flagged. */
  original: DiffSegment[];
  /** The polished text, with added/replaced words flagged. */
  polished: DiffSegment[];
}

// Compared case- and punctuation-insensitively so that a mere capitalisation or
// comma change isn't flagged as a substantive edit; the original spelling is
// still what gets displayed.
function normalizeWord(w: string): string {
  return w.toLowerCase().replace(/[.,!?;:"'«»…()\-]/g, "");
}

// A classic LCS word diff. Words on the longest common subsequence are
// "unchanged"; everything else is flagged so the UI can highlight it. Answers
// here are short (a spoken paragraph), so the O(n·m) table is cheap.
function diffWords(a: string, b: string): WordDiff {
  const A = a.trim().split(/\s+/).filter(Boolean);
  const B = b.trim().split(/\s+/).filter(Boolean);
  const n = A.length;
  const m = B.length;

  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(m + 1).fill(0),
  );
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] =
        normalizeWord(A[i]) === normalizeWord(B[j])
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const original: DiffSegment[] = [];
  const polished: DiffSegment[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (normalizeWord(A[i]) === normalizeWord(B[j])) {
      original.push({ text: A[i], changed: false });
      polished.push({ text: B[j], changed: false });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      original.push({ text: A[i], changed: true });
      i++;
    } else {
      polished.push({ text: B[j], changed: true });
      j++;
    }
  }
  while (i < n) original.push({ text: A[i++], changed: true });
  while (j < m) polished.push({ text: B[j++], changed: true });

  return { original, polished };
}

// Renders diff segments inline. "removed" (in the original) gets a thin danger
// underline; "added" (in the polished version) gets an accent underline.
function DiffText({
  segments,
  tone,
}: {
  segments: DiffSegment[];
  tone: "removed" | "added";
}) {
  const changedClass =
    tone === "removed"
      ? "underline decoration-danger/70 decoration-1 underline-offset-[5px]"
      : "font-medium text-accent underline decoration-accent/50 decoration-1 underline-offset-[5px]";

  return (
    <>
      {segments.map((seg, i) => (
        <span key={i}>
          {seg.changed ? <span className={changedClass}>{seg.text}</span> : seg.text}
          {i < segments.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}
