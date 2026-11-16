"use client";

// Speaking practice tab. The learner picks a YKI keskitaso speaking task, records
// their spoken answer, and Claude (server-side) transcribes, corrects, and
// evaluates it against the exam's keskitaso criteria.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import TabNav from "@/components/TabNav";
import FeedbackView from "@/components/FeedbackView";
import { saveRecording } from "@/lib/recordings";
import {
  getCompletedTasksState,
  getServerCompletedTasksState,
  setTaskDone,
  subscribeCompletedTasks,
} from "@/lib/completed-tasks";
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
  // Object URL for the just-finished recording, so the result view can play it
  // back. Held in state to render, and mirrored in a ref so cleanup can revoke
  // it without re-subscribing effects.
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  // Topics the learner has marked as done (persisted in localStorage).
  const { done } = useSyncExternalStore(
    subscribeCompletedTasks,
    getCompletedTasksState,
    getServerCompletedTasksState,
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingUrlRef = useRef<string | null>(null);
  // How long the learner spoke, captured from the count-up when recording stops
  // (the `elapsed` state has already reset by the time handleFinish runs).
  const durationRef = useRef(0);

  // Swap in a fresh playback URL, revoking any previous one so blobs don't leak.
  function setRecordingBlobUrl(url: string | null) {
    if (recordingUrlRef.current) URL.revokeObjectURL(recordingUrlRef.current);
    recordingUrlRef.current = url;
    setRecordingUrl(url);
  }

  // Stop the mic if the user navigates away mid-recording, and release any
  // playback URL still held.
  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
        recorder.stream.getTracks().forEach((t) => t.stop());
      }
      if (recordingUrlRef.current) URL.revokeObjectURL(recordingUrlRef.current);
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
  // durationRef shadows the count so the final length survives into handleFinish.
  useEffect(() => {
    if (phase !== "recording") return;
    setElapsed(0);
    durationRef.current = 0;
    const id = setInterval(
      () =>
        setElapsed((e) => {
          durationRef.current = e + 1;
          return e + 1;
        }),
      1000,
    );
    return () => clearInterval(id);
  }, [phase]);

  function toggleDone(target: SpeakingTask) {
    setTaskDone(target.id, !done[target.id]);
  }

  function chooseTask(next: SpeakingTask) {
    setTask(next);
    setPhase("ready");
    setTranscript("");
    setFeedback(null);
    setError(null);
    setPrepLeft(0);
    setElapsed(0);
    setRecordingBlobUrl(null);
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
    setRecordingBlobUrl(null);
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
      // Play the learner's own recording back alongside the feedback.
      setRecordingBlobUrl(URL.createObjectURL(blob));
      setPhase("result");

      // Persist the whole session locally so it can be reopened from the
      // history view. A save failure shouldn't wreck the result the learner is
      // already looking at, so it's best-effort.
      try {
        await saveRecording({
          id: crypto.randomUUID(),
          taskId: task.id,
          taskTitle: task.title,
          taskCategory: task.category,
          taskPrompt: task.prompt,
          transcript: spoken,
          feedback: result,
          audio: blob,
          mimeType: blob.type || "audio/webm",
          durationSeconds: durationRef.current,
          createdAt: Date.now(),
        });
      } catch (saveErr) {
        console.error("Nauhoituksen tallennus epäonnistui", saveErr);
      }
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
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <TabNav />
          <Link
            href="/speaking/history"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/60 px-4 py-1.5 text-sm font-medium text-ink-700 transition-colors duration-[120ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 3v5h5" />
              <path d="M3.05 13A9 9 0 1 0 6 5.3L3 8" />
              <path d="M12 7v5l4 2" />
            </svg>
            Aiemmat harjoitukset
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[880px] flex-1 px-6 pb-24 lg:max-w-none lg:px-12 2xl:max-w-[1760px]">
        {phase === "select" && (
          <TopicPicker
            done={done}
            onChoose={chooseTask}
            onToggleDone={toggleDone}
          />
        )}

        {task && phase !== "select" && (
          <PracticeView
            task={task}
            phase={phase}
            statusLabel={statusLabel}
            transcript={transcript}
            feedback={feedback}
            recordingUrl={recordingUrl}
            error={error}
            prepLeft={prepLeft}
            elapsed={elapsed}
            onStartPrep={startPrep}
            onStartRecording={startRecording}
            onStop={stopRecording}
            onRetry={() => chooseTask(task)}
            onBack={backToTopics}
            isDone={Boolean(done[task.id])}
            onToggleDone={() => toggleDone(task)}
          />
        )}
      </main>
    </div>
  );
}

// Circle marker for the done state: an empty ring, or a filled success circle
// with a check, so the state reads from shape as well as color.
function DoneMark({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-[120ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        done
          ? "border-success bg-success text-white"
          : "border-ink-300 bg-surface text-transparent group-hover/done:border-success group-hover/done:text-success"
      }`}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  );
}

function TopicPicker({
  done,
  onChoose,
  onToggleDone,
}: {
  done: Record<string, number>;
  onChoose: (task: SpeakingTask) => void;
  onToggleDone: (task: SpeakingTask) => void;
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
        const doneCount = tasks.filter((t) => done[t.id]).length;
        return (
          <section key={category}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-[20px] font-semibold text-ink-900">
                {CATEGORY_LABELS[category]}
              </h2>
              <span className="text-sm font-medium tabular-nums text-ink-500">
                {doneCount} / {tasks.length} tehty
              </span>
            </div>
            <p className="mt-0.5 mb-3 text-sm text-ink-500">
              {CATEGORY_DESCRIPTIONS[category]}
            </p>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {tasks.map((task) => {
                const isDone = Boolean(done[task.id]);
                return (
                  <li key={task.id} className="relative">
                    <button
                      type="button"
                      onClick={() => onChoose(task)}
                      className={`group flex h-full w-full flex-col items-start rounded-lg border py-3 pr-12 pl-4 text-left transition-colors duration-[120ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                        isDone
                          ? "border-success/40 bg-success-soft/50 hover:bg-success-soft"
                          : "border-line bg-surface hover:bg-bg-subtle"
                      }`}
                    >
                      <span className="font-medium text-ink-900">
                        {task.title}
                      </span>
                      <span className="mt-1 line-clamp-2 text-sm text-ink-500">
                        {task.prompt}
                      </span>
                    </button>
                    {/* Sibling of the card button (buttons can't nest). */}
                    <button
                      type="button"
                      onClick={() => onToggleDone(task)}
                      aria-pressed={isDone}
                      aria-label={`Tehty: ${task.title}`}
                      title={isDone ? "Poista tehty-merkintä" : "Merkitse tehdyksi"}
                      className="group/done absolute top-1.5 right-1.5 flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <DoneMark done={isDone} />
                    </button>
                  </li>
                );
              })}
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
  recordingUrl,
  error,
  prepLeft,
  elapsed,
  onStartPrep,
  onStartRecording,
  onStop,
  onRetry,
  onBack,
  isDone,
  onToggleDone,
}: {
  task: SpeakingTask;
  phase: Phase;
  statusLabel: string;
  transcript: string;
  feedback: Feedback | null;
  recordingUrl: string | null;
  error: string | null;
  prepLeft: number;
  elapsed: number;
  onStartPrep: () => void;
  onStartRecording: () => void;
  onStop: () => void;
  onRetry: () => void;
  onBack: () => void;
  isDone: boolean;
  onToggleDone: () => void;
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
        <div className="flex items-start justify-between gap-3">
          <span className="text-xs font-medium uppercase tracking-wide text-accent-ink">
            {CATEGORY_LABELS[task.category]}
          </span>
          <button
            type="button"
            onClick={onToggleDone}
            aria-pressed={isDone}
            title={isDone ? "Poista tehty-merkintä" : "Merkitse tehdyksi"}
            className={`group/done -mt-1 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium transition-colors duration-[120ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              isDone
                ? "border-success/50 bg-success-soft text-ink-900"
                : "border-line bg-surface/60 text-ink-700 hover:text-ink-900"
            }`}
          >
            <DoneMark done={isDone} />
            Tehty
          </button>
        </div>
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
          audioUrl={recordingUrl}
          footer={
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 self-start rounded-md bg-accent px-6 py-3 font-medium text-white shadow-[0_8px_24px_-6px_rgba(224,122,75,0.5)] transition-transform hover:scale-105 hover:bg-accent-hover active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              Yritä uudelleen
            </button>
          }
        />
      )}
    </div>
  );
}

