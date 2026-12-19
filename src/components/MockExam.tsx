"use client";

// A full mock speaking exam (Pro). The learner works through every part of the
// intermediate speaking test in one sitting, in the exam's order: thinking time
// runs out into recording, recording stops when the speaking time is up, and
// the next task follows straight away, as in the language studio. Each answer
// is transcribed and rated in the background while the exam carries on, then
// the results page combines them into one overall level.
//
// Every rated answer is also saved to the history like a normal practice, so it
// feeds the statistics too.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ExamFormat from "@/components/ExamFormat";
import FeedbackView, { CriteriaRow, LevelScale } from "@/components/FeedbackView";
import { btnDanger, btnPrimary, btnSecondary, btnSmall, linkQuiet } from "@/components/ui";
import { useSession } from "@/lib/auth-client";
import {
  EXAM_SECTIONS,
  buildExam,
  examMinutes,
  scoreExam,
  type ExamItem,
  type ExamResult,
} from "@/lib/mock-exam";
import { saveSession } from "@/lib/recordings";
import { formatTime, type Feedback } from "@/lib/speaking-tasks";

type Stage = "intro" | "exam" | "done";
type Phase = "prep" | "recording";

type Answer = {
  status: "processing" | "rated" | "silent" | "error";
  blob: Blob;
  durationSeconds: number;
  transcript: string;
  feedback: Feedback | null;
  audioUrl: string | null;
  error: string | null;
};

const CONFIRM_QUIT = "Quit the mock exam? Answers you've already given stay in your history.";

export default function MockExam() {
  const { data: authSession } = useSession();
  const userId = authSession?.user.id ?? null;

  const [stage, setStage] = useState<Stage>("intro");
  const [items, setItems] = useState<ExamItem[]>([]);
  const [current, setCurrent] = useState(0);
  const [phase, setPhase] = useState<Phase>("prep");
  const [left, setLeft] = useState(0);
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const [startError, setStartError] = useState<string | null>(null);

  // One mic stream for the whole exam, so the browser asks once and there's
  // no gap between tasks. A new recorder is made per answer.
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const startedAtRef = useRef(0);
  // Bumped on quit/restart so late results from an abandoned exam are ignored.
  const examIdRef = useRef(0);
  const urlsRef = useRef<string[]>([]);

  const item = items[current];
  const processing = Object.values(answers).some((a) => a.status === "processing");

  function releaseMic() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = null;
      recorder.stop();
    }
    recorderRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      releaseMic();
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  // Leaving mid-exam loses the exam (and any answer still being rated).
  useEffect(() => {
    if (stage !== "exam" && !processing) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [stage, processing]);

  // The exam clock: thinking time runs into recording, and recording stops
  // (moving on to the next task) when the speaking time is up.
  // eslint-disable: startRecording/finishAnswer are hoisted declarations.
  useEffect(() => {
    if (stage !== "exam") return;
    if (left <= 0) {
      if (phase === "prep") startRecording();
      else finishAnswer();
      return;
    }
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, phase, left]);

  async function startExam() {
    setStartError(null);
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setStartError(
        "Couldn't use the microphone. Allow microphone access in your browser and try again.",
      );
      return;
    }
    examIdRef.current += 1;
    const exam = buildExam();
    setItems(exam);
    setAnswers({});
    setCurrent(0);
    setPhase("prep");
    setLeft(exam[0].task.prepSeconds);
    setStage("exam");
    window.scrollTo({ top: 0 });
  }

  function startRecording() {
    const stream = streamRef.current;
    if (!stream || !item) return;
    const index = current;
    const examId = examIdRef.current;
    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      const duration = Math.round((Date.now() - startedAtRef.current) / 1000);
      // The last answer is in, so the mic can be released.
      if (index === items.length - 1) releaseMic();
      void rate(index, blob, duration, examId);
    };
    recorderRef.current = recorder;
    recorder.start();
    startedAtRef.current = Date.now();
    setPhase("recording");
    setLeft(item.task.speakSeconds);
  }

  // Stop this answer and go straight on to the next task (or the results).
  function finishAnswer() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state === "recording") recorder.stop();
    const next = current + 1;
    if (next < items.length) {
      setCurrent(next);
      setPhase("prep");
      setLeft(items[next].task.prepSeconds);
    } else {
      setStage("done");
    }
    window.scrollTo({ top: 0 });
  }

  function quit() {
    if (!window.confirm(CONFIRM_QUIT)) return;
    examIdRef.current += 1;
    releaseMic();
    setStage("intro");
    setAnswers({});
    setItems([]);
    window.scrollTo({ top: 0 });
  }

  function restart() {
    examIdRef.current += 1;
    setStage("intro");
    setAnswers({});
    setItems([]);
    window.scrollTo({ top: 0 });
  }

  function setAnswer(index: number, examId: number, patch: Partial<Answer>) {
    if (examId !== examIdRef.current) return;
    setAnswers((prev) => ({ ...prev, [index]: { ...prev[index], ...patch } }));
  }

  async function rate(index: number, blob: Blob, durationSeconds: number, examId: number) {
    const { task } = items[index];
    if (examId !== examIdRef.current) return;
    setAnswers((prev) => {
      if (prev[index]?.audioUrl) return { ...prev, [index]: { ...prev[index], status: "processing", error: null } };
      const audioUrl = URL.createObjectURL(blob);
      urlsRef.current.push(audioUrl);
      return {
        ...prev,
        [index]: {
          status: "processing",
          blob,
          durationSeconds,
          transcript: "",
          feedback: null,
          audioUrl,
          error: null,
        },
      };
    });

    try {
      const form = new FormData();
      form.append("audio", blob, "recording.webm");
      const sttRes = await fetch("/api/transcribe", { method: "POST", body: form });
      if (!sttRes.ok) throw new Error((await sttRes.json()).error);
      const spoken = ((await sttRes.json()) as { text: string }).text.trim();
      if (!spoken) {
        setAnswer(index, examId, { status: "silent" });
        return;
      }
      setAnswer(index, examId, { transcript: spoken });

      const evalRes = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: task.id, transcript: spoken }),
      });
      if (!evalRes.ok) throw new Error((await evalRes.json()).error);
      const { feedback } = (await evalRes.json()) as { feedback: Feedback };
      setAnswer(index, examId, { status: "rated", feedback });

      // Into the history like any practice; best-effort.
      try {
        await saveSession(
          {
            id: crypto.randomUUID(),
            taskId: task.id,
            taskTitle: task.title,
            taskCategory: task.category,
            taskPrompt: task.prompt,
            transcript: spoken,
            feedback,
            audio: blob,
            mimeType: blob.type || "audio/webm",
            durationSeconds,
            createdAt: Date.now(),
          },
          userId,
        );
      } catch (saveErr) {
        console.error("Saving the exam answer failed", saveErr);
      }
    } catch (err) {
      setAnswer(index, examId, {
        status: "error",
        error: err instanceof Error && err.message ? err.message : "Rating failed.",
      });
    }
  }

  if (stage === "intro") {
    return <Intro onStart={startExam} error={startError} />;
  }

  if (stage === "exam" && item) {
    return (
      <ExamTask
        items={items}
        current={current}
        phase={phase}
        left={left}
        onStartNow={startRecording}
        onFinish={finishAnswer}
        onQuit={quit}
      />
    );
  }

  return (
    <Results
      items={items}
      answers={answers}
      onRetry={(i) => {
        const a = answers[i];
        if (a) void rate(i, a.blob, a.durationSeconds, examIdRef.current);
      }}
      onRestart={restart}
    />
  );
}

// --- Intro ---

function Intro({ onStart, error }: { onStart: () => void; error: string | null }) {
  return (
    <div className="max-w-3xl animate-rise">
      <p className="label">Mock exam · Pro</p>
      <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
        Take the speaking test, start to finish
      </h1>
      <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-ink-500">
        All four parts of the intermediate speaking test in one sitting, with new tasks every
        time. At the end you get an overall level and full feedback on every answer.
      </p>

      <h2 className="mt-14 text-xl font-medium tracking-[-0.01em] text-ink-900">The format</h2>
      <div className="mt-5">
        <ExamFormat />
      </div>

      <h2 className="mt-14 text-xl font-medium tracking-[-0.01em] text-ink-900">
        Before you start
      </h2>
      <ul className="mt-5 border-t border-line text-[15px] leading-relaxed text-ink-700">
        {[
          `Set aside about ${examMinutes() + 5} minutes somewhere quiet. There's no pause button, just like the real test.`,
          "Recording starts on its own when the thinking time ends, and stops when the speaking time is up.",
          "Say something in every task. A short answer scores better than silence.",
          "Answers are rated in the background while you carry on, so there's no waiting between tasks.",
        ].map((t) => (
          <li key={t} className="border-b border-line py-3.5">
            {t}
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="mt-8 border-l-2 border-danger bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="button" onClick={onStart} className={btnPrimary}>
          <MicIcon />
          Start the mock exam
        </button>
        <p className="text-sm text-ink-500">Your browser will ask to use the microphone.</p>
      </div>
    </div>
  );
}

// --- During the exam ---

function ExamTask({
  items,
  current,
  phase,
  left,
  onStartNow,
  onFinish,
  onQuit,
}: {
  items: ExamItem[];
  current: number;
  phase: Phase;
  left: number;
  onStartNow: () => void;
  onFinish: () => void;
  onQuit: () => void;
}) {
  const { task, section, indexInSection } = items[current];
  const part = EXAM_SECTIONS.indexOf(section) + 1;
  const total = phase === "prep" ? task.prepSeconds : task.speakSeconds;
  const recording = phase === "recording";

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className="label">
          Mock exam · Task {current + 1} of {items.length}
        </p>
        <button type="button" onClick={onQuit} className={linkQuiet}>
          Quit exam
        </button>
      </div>
      <Progress items={items} current={current} />

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
        <aside
          aria-label="Timer"
          className="self-start rounded-lg border border-line bg-surface p-6 lg:sticky lg:top-24 lg:order-last"
        >
          <p
            className={`label inline-flex items-center gap-2 ${recording ? "!text-danger" : ""}`}
          >
            {recording && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-danger" />}
            {recording ? "Recording" : "Thinking time"}
          </p>
          <p
            role="timer"
            aria-live="off"
            className="mt-2 text-5xl font-medium tracking-[-0.03em] tabular-nums text-ink-900"
          >
            {formatTime(left)}
          </p>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-line">
            <div
              className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${recording ? "bg-danger" : "bg-ink-900"}`}
              style={{ width: `${total ? (left / total) * 100 : 0}%` }}
            />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-500">
            {recording
              ? "Recording stops on its own when the time is up."
              : "Recording starts on its own at 0:00."}
          </p>
          <div className="mt-6">
            {recording ? (
              <button type="button" onClick={onFinish} className={`${btnDanger} w-full`}>
                <span className="h-3 w-3 rounded-[2px] bg-white" />
                {current + 1 < items.length ? "Finish and go on" : "Finish the exam"}
              </button>
            ) : (
              <button type="button" onClick={onStartNow} className={`${btnPrimary} w-full`}>
                <MicIcon />
                Start speaking now
              </button>
            )}
          </div>
        </aside>

        <article key={current} className="animate-rise">
          <p className="label">
            Part {part} · <span lang="fi">{section.fi}</span>
            {section.count > 1 ? ` · ${indexInSection} of ${section.count}` : ""}
          </p>
          <h1
            lang="fi"
            className="mt-4 text-[28px] font-medium leading-tight tracking-[-0.025em] text-ink-900 sm:text-[34px]"
          >
            {task.title}
          </h1>
          <p lang="fi" className="mt-5 max-w-[60ch] text-xl leading-[1.6] text-ink-900">
            {task.prompt}
          </p>
          {task.hints && task.hints.length > 0 && (
            <ol lang="fi" className="mt-8 max-w-[60ch] border-t border-line">
              {task.hints.map((hint, i) => (
                <li
                  key={i}
                  className="flex gap-5 border-b border-line py-3 text-[17px] leading-relaxed text-ink-700"
                >
                  <span className="w-5 shrink-0 pt-0.5 font-mono text-sm tabular-nums text-ink-300">
                    {i + 1}
                  </span>
                  <span>{hint}</span>
                </li>
              ))}
            </ol>
          )}
        </article>
      </div>
    </div>
  );
}

// One segment per task, grouped by part.
function Progress({ items, current }: { items: ExamItem[]; current: number }) {
  return (
    <div className="mt-4 flex gap-3" aria-hidden="true">
      {EXAM_SECTIONS.map((s) => (
        <div key={s.category} className="min-w-0" style={{ flex: s.count }}>
          <div className="flex gap-1">
            {items.map((it, i) =>
              it.section === s ? (
                <span
                  key={i}
                  className={`h-1 flex-1 rounded-full ${
                    i < current ? "bg-ink-900" : i === current ? "bg-accent" : "bg-line"
                  }`}
                />
              ) : null,
            )}
          </div>
          <span lang="fi" className="mt-2 block truncate text-xs text-ink-500">
            {s.fi}
          </span>
        </div>
      ))}
    </div>
  );
}

// --- Results ---

function Results({
  items,
  answers,
  onRetry,
  onRestart,
}: {
  items: ExamItem[];
  answers: Record<number, Answer>;
  onRetry: (index: number) => void;
  onRestart: () => void;
}) {
  const settled = items.filter((_, i) => answers[i] && answers[i].status !== "processing").length;
  const allSettled = settled === items.length;
  const failed = items.filter((_, i) => answers[i]?.status === "error").length;
  const result = allSettled
    ? scoreExam(
        items.map((it, i) => ({
          section: it.section,
          feedback: answers[i]?.feedback ?? null,
          silent: answers[i]?.status === "silent",
        })),
      )
    : null;

  return (
    <div className="flex flex-col gap-16">
      <header className="animate-rise">
        <p className="label">Mock exam · Results</p>
        <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
          {allSettled ? "Your speaking result" : "Rating your answers"}
        </h1>
        {!allSettled && (
          <div className="mt-6 max-w-md" aria-live="polite">
            <p className="text-[15px] text-ink-500">
              {settled} of {items.length} answers rated. This takes a minute or so.
            </p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-500"
                style={{ width: `${(settled / items.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </header>

      {result && <OverallScore result={result} />}

      {allSettled && !result && (
        <p className="border-l-2 border-danger bg-danger-soft px-4 py-3 text-sm text-danger">
          None of the answers could be rated. Retry them below.
        </p>
      )}

      {failed > 0 && allSettled && (
        <p className="border-l-2 border-warning bg-warning-soft px-4 py-3 text-sm text-ink-900">
          {failed} {failed === 1 ? "answer" : "answers"} couldn&rsquo;t be rated and{" "}
          {failed === 1 ? "is" : "are"} left out of the overall level. Retry below.
        </p>
      )}

      <section aria-labelledby="answers-heading">
        <h2 id="answers-heading" className="text-xl font-medium tracking-[-0.01em] text-ink-900">
          Every answer
        </h2>
        <ol className="mt-5 border-t border-line">
          {items.map((it, i) => (
            <AnswerRow key={i} n={i + 1} item={it} answer={answers[i]} onRetry={() => onRetry(i)} />
          ))}
        </ol>
      </section>

      <div className="flex flex-col gap-3 border-t border-line pt-8 sm:flex-row sm:justify-end">
        <Link href="/speaking/history" className={btnSecondary}>
          View history
        </Link>
        <button type="button" onClick={onRestart} className={btnPrimary} disabled={!allSettled}>
          Take another mock exam
        </button>
      </div>
    </div>
  );
}

function OverallScore({ result }: { result: ExamResult }) {
  const ok = result.level >= 3;
  const ranked = result.sections
    .filter((s) => s.average !== null)
    .sort((a, b) => (b.average ?? 0) - (a.average ?? 0));
  const best = ranked[0];
  const worst = ranked[ranked.length - 1];
  const spread = best && worst && (best.average ?? 0) - (worst.average ?? 0) >= 0.5;

  return (
    <section
      aria-labelledby="overall-heading"
      className="animate-rise rounded-lg border border-line bg-surface"
    >
      <div className="grid gap-10 p-6 sm:p-10 md:grid-cols-[220px_minmax(0,1fr)] md:gap-14">
        <div>
          <p className="label">Overall level</p>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="text-[96px] font-medium leading-[0.85] tracking-[-0.05em] tabular-nums text-ink-900">
              {result.level}
            </span>
            <span className="text-2xl text-ink-300">/ 6</span>
          </p>
          <p className={`mt-5 text-sm ${ok ? "text-success" : "text-warning"}`}>
            {ok ? "Meets the intermediate level" : "Below the intermediate level"}
          </p>
        </div>

        <div className="min-w-0">
          <h2
            id="overall-heading"
            className="text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink-900"
          >
            {ok
              ? result.level >= 4
                ? "A solid pass at the intermediate level"
                : "A pass at the intermediate level"
              : "Not yet at the intermediate level"}
          </h2>
          <LevelScale level={result.level} />
          <p className="mt-8 max-w-[68ch] text-[17px] leading-[1.7] text-ink-700">
            Average across the four parts: {result.average.toFixed(1)}. Each part counts equally.
            {spread && best && worst ? (
              <>
                {" "}
                Your strongest part was <span lang="fi">{best.section.fi}</span> (
                {best.section.en.toLowerCase()}) and the one to work on is{" "}
                <span lang="fi">{worst.section.fi}</span> ({worst.section.en.toLowerCase()}).
              </>
            ) : null}
          </p>
          {result.criteria && <CriteriaRow criteria={result.criteria} />}
        </div>
      </div>

      <dl className="grid grid-cols-2 border-t border-line sm:grid-cols-4">
        {result.sections.map((s, i) => (
          <div
            key={s.section.category}
            className={`px-6 py-5 sm:px-8 ${i > 0 ? "sm:border-l sm:border-line" : ""} ${i % 2 === 1 ? "border-l border-line" : ""} ${i >= 2 ? "max-sm:border-t max-sm:border-line" : ""}`}
          >
            <dt lang="fi" className="text-xs text-ink-500">
              {s.section.fi}
            </dt>
            <dd className="mt-1 text-xl font-medium tabular-nums text-ink-900">
              {s.average === null ? "–" : s.average.toFixed(1)}
              <span className="text-sm font-normal text-ink-300"> / 6</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function AnswerRow({
  n,
  item,
  answer,
  onRetry,
}: {
  n: number;
  item: ExamItem;
  answer: Answer | undefined;
  onRetry: () => void;
}) {
  const status = answer?.status ?? "processing";
  const level =
    status === "rated" && answer?.feedback
      ? Math.min(6, Math.max(1, Math.round(answer.feedback.level)))
      : null;

  const summary = (
    <span className="grid flex-1 grid-cols-[28px_minmax(0,1fr)_auto] items-baseline gap-x-4">
      <span className="font-mono text-sm tabular-nums text-ink-300">{n}</span>
      <span className="min-w-0">
        <span lang="fi" className="block truncate text-[17px] font-medium text-ink-900">
          {item.task.title}
        </span>
        <span className="block text-sm text-ink-500">
          <span lang="fi">{item.section.fi}</span> · {item.section.en}
        </span>
      </span>
      <span className="text-sm tabular-nums">
        {status === "processing" && (
          <span className="inline-flex items-center gap-2 text-ink-500">
            <span className="h-3 w-3 animate-spin rounded-full border-[1.5px] border-ink-500 border-t-transparent" />
            Rating
          </span>
        )}
        {status === "silent" && <span className="text-warning">No speech · 1 / 6</span>}
        {status === "error" && <span className="text-danger">Not rated</span>}
        {level !== null && (
          <span className="text-ink-900">
            <span className="text-lg font-medium">{level}</span>
            <span className="text-ink-300"> / 6</span>
          </span>
        )}
      </span>
    </span>
  );

  if (status === "rated" && answer?.feedback) {
    return (
      <li className="border-b border-line">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-4 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden">
            {summary}
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-ink-500 transition-transform duration-200 ease-out group-open:rotate-45">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
          </summary>
          <div className="pb-12 pt-4">
            <p lang="fi" className="mb-8 max-w-[60ch] text-[17px] leading-relaxed text-ink-700">
              {item.task.prompt}
            </p>
            <FeedbackView
              feedback={answer.feedback}
              transcript={answer.transcript}
              audioUrl={answer.audioUrl}
            />
          </div>
        </details>
      </li>
    );
  }

  return (
    <li className="border-b border-line py-5">
      <div className="flex items-center gap-4">
        {summary}
        <span className="w-8 shrink-0" />
      </div>
      {status === "silent" && (
        <p className="mt-2 pl-[44px] text-sm text-ink-500">
          We didn&rsquo;t hear anything in this answer, so it counts as level 1.
        </p>
      )}
      {status === "error" && (
        <div className="mt-3 flex flex-wrap items-center gap-3 pl-[44px]">
          <p className="text-sm text-ink-500">{answer?.error}</p>
          <button type="button" onClick={onRetry} className={btnSmall}>
            Retry rating
          </button>
        </div>
      )}
    </li>
  );
}

function MicIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}
