"use client";

// The speaking-practice result dashboard. Shared between the live result (right
// after a recording is evaluated) and the history detail (an old, replayed
// session). Give it the feedback + transcript; pass `audioUrl` to show a
// playback card for the learner's own recording, and `footer` for the mode's
// action buttons (e.g. "try again" live, "delete" in history).

import type { ReactNode } from "react";
import type { Feedback } from "@/lib/speaking-tasks";

// Level 3–4 is the keskitaso target: green. Below is warning, above is a strong
// success. Colour is always paired with the numeric level + label (never colour
// alone) per the design system's colourblind-safe rule.
function levelTone(level: number): string {
  // Level 3+ meets keskitaso (a pass) → success; below that → warning.
  if (level >= 3) return "bg-success-soft text-success ring-1 ring-success/40";
  return "bg-[color-mix(in_srgb,var(--color-warning)_16%,transparent)] text-warning ring-1 ring-warning/40";
}

// A tight, dashboard-style result: an optional recording player, a hero score
// card, a side-by-side before→after (what you said vs. your polished text),
// paired strength/tip columns, a two-up corrections grid, and the fresh model
// answer tucked into a collapsible so it doesn't stretch the page. Cards tile on
// ≥sm, stack on mobile. At most three glass surfaces are ever visible (hero,
// polished, model), honouring the design system's blur-stacking cap.
export default function FeedbackView({
  feedback,
  transcript,
  audioUrl,
  mimeType,
  footer,
}: {
  feedback: Feedback;
  transcript: string;
  /** Object URL for the learner's recording; omit to hide the player. */
  audioUrl?: string | null;
  /** MIME type of the recording, for the <source> hint. */
  mimeType?: string;
  /** Mode-specific action buttons rendered at the bottom. */
  footer?: ReactNode;
}) {
  // Word-level diff so the before/after columns highlight exactly what the
  // polish changed. Null when there's no polished text to compare against.
  const diff = feedback.polishedText?.trim()
    ? diffWords(transcript, feedback.polishedText)
    : null;

  return (
    <div className="flex flex-col gap-4">
      {/* Playback of the learner's own recording, so the review pairs what they
          hear with the corrections below. A solid surface (not glass) — it sits
          above the hero glass and we never stack two blurred layers. */}
      {audioUrl && (
        <section className="rounded-lg border border-line bg-surface p-5">
          <Eyebrow>Nauhoituksesi</Eyebrow>
          <audio controls src={audioUrl} className="mt-3 w-full">
            {mimeType && <source src={audioUrl} type={mimeType} />}
          </audio>
        </section>
      )}

      {/* Hero: score + quick stats + summary */}
      <div className="glass-strong rounded-lg p-6">
        <div className="flex flex-wrap items-center gap-4">
          <span
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full font-mono text-3xl font-semibold tabular-nums ${levelTone(
              feedback.level,
            )}`}
          >
            {feedback.level}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-500">
              Arvioitu taso
            </p>
            <p className="text-lg font-semibold text-ink-900">
              {feedback.levelLabel}
            </p>
          </div>
          <div className="ml-auto flex gap-2">
            <StatChip value={feedback.strengths.length} label="Vahvuutta" tone="success" />
            <StatChip value={feedback.corrections.length} label="Korjausta" tone="accent" />
          </div>
        </div>
        <p className="mt-4 max-w-[72ch] leading-relaxed text-ink-900">
          {feedback.overall}
        </p>
      </div>

      {/* Before → after: the learner's own words next to the same answer
          polished to YKI level 4. The glass fill on the right marks it as the
          "improved" side. */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section className="flex flex-col rounded-lg border border-line bg-surface p-5">
          <Eyebrow>Mitä sanoit</Eyebrow>
          <p className="mt-2 max-w-[62ch] leading-relaxed text-ink-900">
            {diff ? (
              <DiffText segments={diff.original} tone="removed" />
            ) : (
              transcript
            )}
          </p>
        </section>

        {feedback.polishedText?.trim() && (
          <section className="glass flex flex-col rounded-lg p-5">
            <Eyebrow accent>Viimeistelty versio</Eyebrow>
            <p className="mt-2 max-w-[62ch] leading-relaxed text-ink-900">
              {diff ? (
                <DiffText segments={diff.polished} tone="added" />
              ) : (
                feedback.polishedText
              )}
            </p>
            <p className="mt-3 border-t border-line pt-3 text-xs text-ink-500">
              Sama sisältö ja tyyli, vain kieli hiottu YKI-tason 4 tasolle.
            </p>
          </section>
        )}
      </div>

      {/* Strengths + tips, paired */}
      {(feedback.strengths.length > 0 || feedback.tips.length > 0) && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {feedback.strengths.length > 0 && (
            <section className="rounded-lg border border-line bg-surface p-5">
              <Eyebrow>Vahvuudet</Eyebrow>
              <ul className="mt-3 flex flex-col gap-2">
                {feedback.strengths.map((s, i) => (
                  <li key={i} className="flex gap-2 text-sm text-ink-900">
                    <svg
                      className="mt-0.5 shrink-0 text-success"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {feedback.tips.length > 0 && (
            <section className="rounded-lg border border-line bg-surface p-5">
              <Eyebrow>Vinkit ensi kertaa varten</Eyebrow>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-ink-700">
                {feedback.tips.map((t, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-accent-ink">→</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Corrections, two-up */}
      {feedback.corrections.length > 0 && (
        <section>
          <Eyebrow>Korjaukset</Eyebrow>
          <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {feedback.corrections.map((c, i) => (
              <li
                key={i}
                className="rounded-lg border border-line bg-surface p-4"
              >
                <div className="flex flex-col gap-1 text-sm">
                  <span className="text-danger line-through decoration-danger/50">
                    {c.original}
                  </span>
                  <span className="font-medium text-success">
                    {c.corrected}
                  </span>
                </div>
                <p className="mt-2 text-sm text-ink-700">{c.explanation}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Model answer — a fresh example, secondary to the polished version
          above, so it's collapsed by default to keep the dashboard compact. */}
      {feedback.improvedAnswer?.trim() && (
        <details className="group glass rounded-lg">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-500">
              Malliesimerkki
            </span>
            <svg
              className="shrink-0 text-ink-500 transition-transform duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <p className="max-w-[72ch] px-5 pb-5 leading-relaxed text-ink-900">
            {feedback.improvedAnswer}
          </p>
        </details>
      )}

      {footer}
    </div>
  );
}

// A small uppercase section label — the dashboard's consistent card eyebrow.
export function Eyebrow({
  children,
  accent = false,
}: {
  children: ReactNode;
  accent?: boolean;
}) {
  return (
    <h3
      className={`text-xs font-semibold uppercase tracking-wide ${
        accent ? "text-accent-ink" : "text-ink-500"
      }`}
    >
      {children}
    </h3>
  );
}

// A compact count chip for the hero (strengths / corrections at a glance).
function StatChip({
  value,
  label,
  tone,
}: {
  value: number;
  label: string;
  tone: "success" | "accent";
}) {
  return (
    <div className="flex flex-col items-center rounded-md border border-line bg-surface/60 px-3 py-1.5 text-center">
      <span
        className={`font-mono text-lg font-semibold leading-none tabular-nums ${
          tone === "success" ? "text-success" : "text-accent-ink"
        }`}
      >
        {value}
      </span>
      <span className="mt-1 text-[10px] font-medium uppercase tracking-wide text-ink-500">
        {label}
      </span>
    </div>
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

// Renders diff segments inline, emphasising the changed words. "removed" (in the
// original) gets a danger underline; "added" (in the polished version) gets a
// bold accent underline so what improved is unmistakable.
function DiffText({
  segments,
  tone,
}: {
  segments: DiffSegment[];
  tone: "removed" | "added";
}) {
  const changedClass =
    tone === "removed"
      ? "underline decoration-danger decoration-2 underline-offset-2"
      : "font-semibold text-accent-ink underline decoration-accent decoration-2 underline-offset-2";

  return (
    <>
      {segments.map((seg, i) => (
        <span key={i}>
          {seg.changed ? (
            <span className={changedClass}>{seg.text}</span>
          ) : (
            seg.text
          )}
          {i < segments.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}
