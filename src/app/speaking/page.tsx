"use client";

// Speaking practice tab. The learner picks a YKI keskitaso speaking task, records
// their spoken answer, and Claude (server-side) transcribes, corrects, and
// evaluates it against the exam's keskitaso criteria.

import { useEffect, useRef, useState } from "react";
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
      <header className="mx-auto w-full max-w-[720px] px-6 pt-12 pb-6">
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

      <main className="mx-auto w-full max-w-[720px] flex-1 px-6 pb-24">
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
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
        <p className="mt-3 leading-relaxed text-ink-900">{task.prompt}</p>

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

function FeedbackView({
  feedback,
  transcript,
  onRetry,
}: {
  feedback: Feedback;
  transcript: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      {/* Level + overall */}
      <div className="glass-strong rounded-lg p-6">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-mono text-2xl font-semibold tabular-nums ${levelTone(
              feedback.level,
            )}`}
          >
            {feedback.level}
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-500">
              Arvioitu taso
            </p>
            <p className="text-lg font-semibold text-ink-900">
              {feedback.levelLabel}
            </p>
          </div>
        </div>
        <p className="mt-4 leading-relaxed text-ink-900">{feedback.overall}</p>
      </div>

      {/* What you said */}
      <section className="rounded-lg border border-line bg-surface p-5">
        <h3 className="text-sm font-semibold text-ink-700">Mitä sanoit</h3>
        <p className="mt-2 leading-relaxed text-ink-900">{transcript}</p>
      </section>

      {/* Strengths */}
      {feedback.strengths.length > 0 && (
        <section>
          <h3 className="mb-2 text-[20px] font-semibold text-ink-900">
            Vahvuudet
          </h3>
          <ul className="flex flex-col gap-2">
            {feedback.strengths.map((s, i) => (
              <li
                key={i}
                className="flex gap-2 rounded-md bg-success-soft px-4 py-2.5 text-ink-900"
              >
                <svg
                  className="mt-0.5 shrink-0 text-success"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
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

      {/* Corrections */}
      {feedback.corrections.length > 0 && (
        <section>
          <h3 className="mb-2 text-[20px] font-semibold text-ink-900">
            Korjaukset
          </h3>
          <ul className="flex flex-col gap-3">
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

      {/* Model answer */}
      {feedback.improvedAnswer?.trim() && (
        <section>
          <h3 className="mb-2 text-[20px] font-semibold text-ink-900">
            Malliesimerkki
          </h3>
          <div className="glass rounded-lg p-5">
            <p className="leading-relaxed text-ink-900">
              {feedback.improvedAnswer}
            </p>
          </div>
        </section>
      )}

      {/* Tips */}
      {feedback.tips.length > 0 && (
        <section>
          <h3 className="mb-2 text-[20px] font-semibold text-ink-900">
            Vinkit ensi kertaa varten
          </h3>
          <ul className="flex flex-col gap-1.5 text-ink-700">
            {feedback.tips.map((t, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-accent-ink">→</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </section>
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
