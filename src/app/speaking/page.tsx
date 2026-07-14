"use client";

// Speaking practice tab. The learner picks a YKI keskitaso speaking task, records
// their spoken answer, and Claude (server-side) transcribes, corrects, and
// evaluates it against the exam's keskitaso criteria.

import { useEffect, useRef, useState, type ReactNode } from "react";
import TabNav from "@/components/TabNav";
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  Feedback,
  SPEAKING_TASKS,
  SpeakingTask,
  TaskCategory,
} from "@/lib/speaking-tasks";

type Phase =
  | "select"
  | "ready"
  | "prep"
  | "recording"
  | "processing"
  | "result";

// mm:ss for the prep countdown and the speaking count-up.
function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const CATEGORY_ORDER: TaskCategory[] = [
  "kerronta",
  "mielipide",
  "tilanne",
  "puhelu",
];

export default function SpeakingPractice() {
  const [task, setTask] = useState<SpeakingTask | null>(null);
  const [phase, setPhase] = useState<Phase>("select");
  const [statusLabel, setStatusLabel] = useState("");
  const [transcript, setTranscript] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [prepLeft, setPrepLeft] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Stop the mic if the user navigates away mid-recording.
  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
        recorder.stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Preparation countdown. When it reaches zero, recording starts on its own —
  // mirroring the real exam, where speaking begins automatically after the
  // thinking time. eslint-disable: startRecording is a hoisted, stable declaration.
  useEffect(() => {
    if (phase !== "prep") return;
    if (prepLeft <= 0) {
      void startRecording();
      return;
    }
    const id = setTimeout(() => setPrepLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, prepLeft]);

  // Count up while recording so the learner can see how long they've spoken.
  useEffect(() => {
    if (phase !== "recording") return;
    setElapsed(0);
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  function chooseTask(next: SpeakingTask) {
    setTask(next);
    setPhase("ready");
    setTranscript("");
    setFeedback(null);
    setError(null);
    setPrepLeft(0);
    setElapsed(0);
  }

  function startPrep() {
    if (!task) return;
    setError(null);
    setPrepLeft(task.prepSeconds);
    setPhase("prep");
  }

  function backToTopics() {
    setTask(null);
    setPhase("select");
    setTranscript("");
    setFeedback(null);
    setError(null);
  }

  async function startRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        void handleFinish(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setPhase("recording");
    } catch {
      setError(
        "Mikrofonin käyttö epäonnistui. Salli mikrofoni ja yritä uudelleen.",
      );
      // Back to the ready state so the prep-countdown effect doesn't retry
      // startRecording on a loop when the mic is blocked.
      setPhase("ready");
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setPhase("processing");
  }

  async function handleFinish(blob: Blob) {
    if (!task) return;
    try {
      setStatusLabel("Puretaan puhetta tekstiksi…");
      const form = new FormData();
      form.append("audio", blob, "recording.webm");
      const sttRes = await fetch("/api/transcribe", {
        method: "POST",
        body: form,
      });
      if (!sttRes.ok) throw new Error((await sttRes.json()).error);
      const spoken = ((await sttRes.json()) as { text: string }).text.trim();

      if (!spoken) {
        setError("En kuullut mitään. Yritä nauhoittaa uudelleen.");
        setPhase("ready");
        return;
      }
      setTranscript(spoken);

      setStatusLabel("Arvioidaan vastaustasi…");
      const evalRes = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: {
            category: CATEGORY_LABELS[task.category],
            title: task.title,
            prompt: task.prompt,
          },
          transcript: spoken,
        }),
      });
      if (!evalRes.ok) throw new Error((await evalRes.json()).error);
      const { feedback: result } = (await evalRes.json()) as {
        feedback: Feedback;
      };

      setFeedback(result);
      setPhase("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Jokin meni pieleen.");
      setPhase("ready");
    } finally {
      setStatusLabel("");
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto w-full max-w-[880px] px-6 pt-12 pb-6 lg:max-w-none lg:px-12 2xl:max-w-[1760px]">
        <h1 className="text-[32px] font-semibold leading-[38px] tracking-[-0.01em] text-ink-900">
          YKI Helper
        </h1>
        <p className="mt-1 text-ink-500">
          Puheharjoitus keskitason puhumisen osakokeeseen.
        </p>
        <div className="mt-5">
          <TabNav />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[880px] flex-1 px-6 pb-24 lg:max-w-none lg:px-12 2xl:max-w-[1760px]">
        {phase === "select" && <TopicPicker onChoose={chooseTask} />}

        {task && phase !== "select" && (
          <PracticeView
            task={task}
            phase={phase}
            statusLabel={statusLabel}
            transcript={transcript}
            feedback={feedback}
            error={error}
            prepLeft={prepLeft}
            elapsed={elapsed}
            onStartPrep={startPrep}
            onStartRecording={startRecording}
            onStop={stopRecording}
            onRetry={() => chooseTask(task)}
            onBack={backToTopics}
          />
        )}
      </main>
    </div>
  );
}

function TopicPicker({
  onChoose,
}: {
  onChoose: (task: SpeakingTask) => void;
}) {
  return (
    <div className="flex flex-col gap-8">
      <p className="text-ink-700">
        Valitse aihe. Saat tehtävänannon, nauhoitat vastauksesi ja tekoäly
        korjaa ja arvioi puheesi.
      </p>

      {CATEGORY_ORDER.map((category) => {
        const tasks = SPEAKING_TASKS.filter((t) => t.category === category);
        if (tasks.length === 0) return null;
        return (
          <section key={category}>
            <h2 className="text-[20px] font-semibold text-ink-900">
              {CATEGORY_LABELS[category]}
            </h2>
            <p className="mt-0.5 mb-3 text-sm text-ink-500">
              {CATEGORY_DESCRIPTIONS[category]}
            </p>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {tasks.map((task) => (
                <li key={task.id}>
                  <button
                    type="button"
                    onClick={() => onChoose(task)}
                    className="group flex h-full w-full flex-col items-start rounded-lg border border-line bg-surface px-4 py-3 text-left transition-colors duration-[120ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    <span className="font-medium text-ink-900">
                      {task.title}
                    </span>
                    <span className="mt-1 line-clamp-2 text-sm text-ink-500">
                      {task.prompt}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function PracticeView({
  task,
  phase,
  statusLabel,
  transcript,
  feedback,
  error,
  prepLeft,
  elapsed,
  onStartPrep,
  onStartRecording,
  onStop,
  onRetry,
  onBack,
}: {
  task: SpeakingTask;
  phase: Phase;
  statusLabel: string;
  transcript: string;
  feedback: Feedback | null;
  error: string | null;
  prepLeft: number;
  elapsed: number;
  onStartPrep: () => void;
  onStartRecording: () => void;
  onStop: () => void;
  onRetry: () => void;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-ink-500 transition-colors hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Kaikki aiheet
      </button>

      {/* Task card */}
      <div className="glass rounded-lg p-6">
        <span className="text-xs font-medium uppercase tracking-wide text-accent-ink">
          {CATEGORY_LABELS[task.category]}
        </span>
        <h2 className="mt-1 text-[20px] font-semibold text-ink-900">
          {task.title}
        </h2>
        <p className="mt-3 max-w-[70ch] leading-relaxed text-ink-900">
          {task.prompt}
        </p>

        {task.hints && task.hints.length > 0 && (
          <ul className="mt-4 flex flex-col gap-1.5 border-t border-line pt-4 text-sm text-ink-700">
            {task.hints.map((hint, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-accent-ink">•</span>
                <span>{hint}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex gap-4 text-xs font-medium text-ink-500">
          <span>Miettimisaika n. {task.prepSeconds} s</span>
          <span>Puheaika n. {task.speakSeconds} s</span>
        </div>
      </div>

      {error && (
        <p className="text-center text-sm text-danger" role="alert">
          {error}
        </p>
      )}

      {/* Recording controls */}
      {(phase === "ready" ||
        phase === "prep" ||
        phase === "recording" ||
        phase === "processing") && (
        <div className="flex flex-col items-center gap-3 py-4">
          {phase === "prep" && (
            <div className="flex flex-col items-center gap-1">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-500">
                Miettimisaika
              </p>
              <p
                className="font-mono text-5xl font-semibold tabular-nums text-ink-900"
                role="timer"
                aria-live="off"
              >
                {formatTime(prepLeft)}
              </p>
            </div>
          )}

          {phase === "recording" && (
            <div className="flex flex-col items-center gap-1">
              <p
                className="font-mono text-5xl font-semibold tabular-nums text-ink-900"
                role="timer"
                aria-live="off"
              >
                {formatTime(elapsed)}
              </p>
              <p className="text-xs font-medium text-ink-500">
                Suositeltu puheaika n. {formatTime(task.speakSeconds)}
              </p>
            </div>
          )}

          {/* Miettimisaika: a distinct secondary button, offered only before
              recording. The mic below always starts speaking straight away. */}
          {phase === "ready" && (
            <button
              type="button"
              onClick={onStartPrep}
              className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink-900 transition-colors hover:bg-bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              Miettimisaika ({task.prepSeconds} s)
            </button>
          )}

          {phase === "recording" ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Lopeta nauhoitus"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-danger text-white shadow-[0_8px_24px_-6px_rgba(193,85,63,0.5)] transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
            >
              <span className="h-5 w-5 rounded-[3px] bg-white" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartRecording}
              disabled={phase === "processing"}
              aria-label="Aloita nauhoitus"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-white shadow-[0_8px_24px_-6px_rgba(224,122,75,0.5)] transition-transform hover:scale-105 hover:bg-accent-hover active:scale-95 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
                <path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4" />
              </svg>
            </button>
          )}
          <p className="text-xs font-medium text-ink-500">
            {phase === "recording"
              ? "Nauhoitetaan — paina lopettaaksesi"
              : phase === "prep"
                ? "Puhe alkaa automaattisesti, tai paina puhuaksesi heti"
                : phase === "processing"
                  ? statusLabel || "Odota hetki…"
                  : "Valmistaudu ensin tai paina puhuaksesi heti"}
          </p>
        </div>
      )}

      {phase === "result" && feedback && (
        <FeedbackView
          feedback={feedback}
          transcript={transcript}
          onRetry={onRetry}
        />
      )}
    </div>
  );
}

// Level 3–4 is the keskitaso target: green. Below is warning, above is a strong
// success. Colour is always paired with the numeric level + label (never colour
// alone) per the design system's colourblind-safe rule.
function levelTone(level: number): string {
  // Level 3+ meets keskitaso (a pass) → success; below that → warning.
  if (level >= 3) return "bg-success-soft text-success ring-1 ring-success/40";
  return "bg-[color-mix(in_srgb,var(--color-warning)_16%,transparent)] text-warning ring-1 ring-warning/40";
}

// A tight, dashboard-style result: a hero score card, a side-by-side
// before→after (what you said vs. your polished text), paired strength/tip
// columns, a two-up corrections grid, and the fresh model answer tucked into a
// collapsible so it doesn't stretch the page. Cards tile on ≥sm, stack on
// mobile. At most three glass surfaces are ever visible (hero, polished,
// model), honouring the design system's blur-stacking cap.
function FeedbackView({
  feedback,
  transcript,
  onRetry,
}: {
  feedback: Feedback;
  transcript: string;
  onRetry: () => void;
}) {
  // Word-level diff so the before/after columns highlight exactly what the
  // polish changed. Null when there's no polished text to compare against.
  const diff = feedback.polishedText?.trim()
    ? diffWords(transcript, feedback.polishedText)
    : null;

  return (
    <div className="flex flex-col gap-4">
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

      <button
        type="button"
        onClick={onRetry}
        className="mt-2 self-start rounded-md bg-accent px-6 py-3 font-medium text-white shadow-[0_8px_24px_-6px_rgba(224,122,75,0.5)] transition-transform hover:scale-105 hover:bg-accent-hover active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        Yritä uudelleen
      </button>
    </div>
  );
}

// A small uppercase section label — the dashboard's consistent card eyebrow.
function Eyebrow({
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
