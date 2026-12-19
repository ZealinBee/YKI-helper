"use client";

// Speaking practice. The learner picks a YKI keskitaso speaking task, records
// their spoken answer, and Claude (server-side) transcribes, corrects, and
// evaluates it against the exam's keskitaso criteria.
//
// Rendered by three kinds of page, all server-rendered for search engines:
//   /speaking                   task browser with the main hero
//   /speaking/[category]        task browser opened on one task type, with an
//                               intro passed in from the server page
//   /speaking/[category]/[slug] one task, ready to practice
// Tasks are real links, so every task has its own crawlable URL.
//
// UI chrome is English; exam content (tasks, AI feedback) stays Finnish and is
// marked lang="fi".

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import FeedbackView from "@/components/FeedbackView";
import UsageNotice, {
  practiceBlockedReason,
  usePracticeUsage,
} from "@/components/UsageNotice";
import {
  btnDanger,
  btnPrimary,
  btnSecondary,
  btnSmall,
  btnText,
  container,
  linkQuiet,
} from "@/components/ui";
import { useSession } from "@/lib/auth-client";
import { saveSession, uploadPendingSessions } from "@/lib/recordings";
import { getTaskNotes, setTaskNotes } from "@/lib/task-notes";
import {
  getCompletedTasksState,
  getServerCompletedTasksState,
  setTaskDone,
  subscribeCompletedTasks,
  syncCompletedTasksWithAccount,
} from "@/lib/completed-tasks";
import {
  CATEGORY_INFO,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  Feedback,
  SPEAKING_TASKS,
  SpeakingTask,
  TaskCategory,
  categoryPath,
  formatTime,
  taskPath,
  typicalTiming,
} from "@/lib/speaking-tasks";

type Phase =
  | "select"
  | "ready"
  | "prep"
  | "recording"
  | "processing"
  | "result";

const STATUS_TRANSCRIBING = "Transcribing your speech";
const STATUS_RATING = "Rating your answer";

export default function SpeakingPractice({
  initialTask,
  initialCategory,
  intro,
}: {
  /** Open straight on this task (the task's own page). */
  initialTask?: SpeakingTask;
  /** Task type whose tab starts open in the browser. */
  initialCategory?: TaskCategory;
  /** Replaces the main hero above the task browser (task-type hub pages). */
  intro?: ReactNode;
} = {}) {
  const router = useRouter();
  const [task, setTask] = useState<SpeakingTask | null>(initialTask ?? null);
  const [phase, setPhase] = useState<Phase>(initialTask ? "ready" : "select");
  const [category, setCategory] = useState<TaskCategory>(
    initialCategory ?? initialTask?.category ?? "kerronta",
  );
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

  // Signed-in state and today's free practices left (Pro is unlimited).
  const { usage, refresh: refreshUsage } = usePracticeUsage();

  // Once signed in, merge the done-marks made in this browser into the
  // account (and pull in marks from other devices), and upload sessions saved
  // here before signing in, so none are lost.
  const signedIn = usage?.signedIn ?? false;
  const { data: authSession } = useSession();
  const userId = authSession?.user.id ?? null;
  useEffect(() => {
    if (signedIn) void syncCompletedTasksWithAccount();
  }, [signedIn]);
  useEffect(() => {
    if (userId) void uploadPendingSessions(userId);
  }, [userId]);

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
  // (The count is reset in startRecording, before the phase flips.)
  useEffect(() => {
    if (phase !== "recording") return;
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

  const totalDone = useMemo(
    () => SPEAKING_TASKS.filter((t) => done[t.id]).length,
    [done],
  );

  function toggleDone(target: SpeakingTask) {
    setTaskDone(target.id, !done[target.id]);
  }

  function chooseTask(next: SpeakingTask) {
    setTask(next);
    setCategory(next.category);
    setPhase("ready");
    setTranscript("");
    setFeedback(null);
    setError(null);
    setPrepLeft(0);
    setElapsed(0);
    setRecordingBlobUrl(null);
    window.scrollTo({ top: 0 });
  }

  // Open a task on its own page (or restart it if it's already open).
  function goToTask(next: SpeakingTask) {
    if (task && next.id === task.id) chooseTask(next);
    else router.push(taskPath(next));
  }

  // A random task from the pool, preferring ones not yet marked done.
  function chooseRandom(pool: SpeakingTask[]) {
    const fresh = pool.filter((t) => !done[t.id]);
    const from = fresh.length > 0 ? fresh : pool;
    if (from.length === 0) return;
    goToTask(from[Math.floor(Math.random() * from.length)]);
  }

  // The next task in the same category, skipping ones already done.
  function chooseNext() {
    if (!task) return;
    const list = SPEAKING_TASKS.filter((t) => t.category === task.category);
    const start = list.findIndex((t) => t.id === task.id);
    for (let step = 1; step <= list.length; step++) {
      const candidate = list[(start + step) % list.length];
      if (!done[candidate.id] && candidate.id !== task.id) {
        goToTask(candidate);
        return;
      }
    }
    goToTask(list[(start + 1) % list.length]);
  }

  function startPrep() {
    if (!task) return;
    const blocked = practiceBlockedReason(usage);
    if (blocked) {
      setError(blocked);
      return;
    }
    setError(null);
    setPrepLeft(task.prepSeconds);
    setPhase("prep");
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
      setElapsed(0);
      durationRef.current = 0;
      setPhase("recording");
    } catch {
      setError(
        "Couldn't use the microphone. Allow microphone access in your browser and try again.",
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
      setStatusLabel(STATUS_TRANSCRIBING);
      const form = new FormData();
      form.append("audio", blob, "recording.webm");
      const sttRes = await fetch("/api/transcribe", {
        method: "POST",
        body: form,
      });
      if (!sttRes.ok) throw new Error((await sttRes.json()).error);
      const spoken = ((await sttRes.json()) as { text: string }).text.trim();

      if (!spoken) {
        setError("We didn't hear anything. Check your microphone and try again.");
        setPhase("ready");
        return;
      }
      setTranscript(spoken);

      setStatusLabel(STATUS_RATING);
      const evalRes = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: task.id, transcript: spoken }),
      });
      if (!evalRes.ok) throw new Error((await evalRes.json()).error);
      const { feedback: result } = (await evalRes.json()) as {
        feedback: Feedback;
      };

      setFeedback(result);
      void refreshUsage();
      // Play the learner's own recording back alongside the feedback.
      setRecordingBlobUrl(URL.createObjectURL(blob));
      setPhase("result");
      window.scrollTo({ top: 0 });

      // Persist the whole session (in this browser, and on the account when
      // signed in) so it can be reopened from the history view on any device.
      // A save failure shouldn't wreck the result the learner is already
      // looking at, so it's best-effort.
      try {
        await saveSession({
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
        }, userId);
      } catch (saveErr) {
        console.error("Saving the recording failed", saveErr);
      }
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Something went wrong. Please try again.",
      );
      // A 401/429 from the API changes what the usage notice should say.
      void refreshUsage();
      setPhase("ready");
    } finally {
      setStatusLabel("");
    }
  }

  return (
    <>
      {phase === "select" || !task ? (
        <>
          {intro ?? <Hero onRandom={() => chooseRandom(SPEAKING_TASKS)} />}
          <TaskBrowser
            category={category}
            onCategoryChange={setCategory}
            done={done}
            totalDone={totalDone}
            onToggleDone={toggleDone}
            onRandom={(pool) => chooseRandom(pool)}
            linkCategoryHubs={!intro}
          />
        </>
      ) : (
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
          onNext={chooseNext}
          backHref={`${categoryPath(task.category)}#tasks`}
          notice={<UsageNotice usage={usage} />}
          locked={usage ? !usage.pro : false}
          isDone={Boolean(done[task.id])}
          onToggleDone={() => toggleDone(task)}
        />
      )}
    </>
  );
}

// --- Icons (1.5 stroke, quiet) ---

function Icon({
  children,
  size = 18,
  className,
  strokeWidth = 1.5,
}: {
  children: ReactNode;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

const MicIcon = (p: { size?: number }) => (
  <Icon size={p.size}>
    <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </Icon>
);
const ArrowRight = (p: { size?: number; className?: string }) => (
  <Icon size={p.size} className={p.className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);
const ArrowLeft = (p: { size?: number }) => (
  <Icon size={p.size}>
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </Icon>
);
const CheckIcon = (p: { size?: number; className?: string }) => (
  <Icon size={p.size} className={p.className} strokeWidth={2.25}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
);
const SearchIcon = (p: { size?: number; className?: string }) => (
  <Icon size={p.size} className={p.className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
);

// --- Intro ---

function Hero({ onRandom }: { onRandom: () => void }) {
  return (
    <section className={`${container} pt-16 pb-20 sm:pt-24 sm:pb-28`}>
      <div className="grid items-end gap-14 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-20">
        <div className="animate-rise">
          <p className="label">YKI · Intermediate level 3–4</p>
          <h1 className="mt-5 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[60px]">
            YKI Speaking Practice
          </h1>
          <p className="mt-6 max-w-[33rem] text-lg leading-[1.65] text-ink-700 sm:text-xl">
            Practice the speaking section of the YKI test. AI rates your answer
            on the 1–6 scale and tells you what to improve.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" onClick={onRandom} className={btnPrimary}>
              Start a random task
            </button>
            <a href="#tasks" className={btnText}>
              Browse all tasks
              <ArrowRight size={16} />
            </a>
          </div>
        </div>

        <SampleResult />
      </div>

      <ol className="mt-20 grid gap-8 border-t border-line pt-8 sm:mt-24 sm:grid-cols-3 sm:gap-10">
        {[
          {
            title: "Choose a task",
            text: "Narration, opinion, situation or phone call: the four task types of the YKI speaking test.",
          },
          {
            title: "Record your answer",
            text: "Take the thinking time if you like, then speak. Timings follow the real exam.",
          },
          {
            title: "Get your level",
            text: "A level from 1 to 6, sentence-level corrections, a polished version of your answer and tips.",
          },
        ].map((step, i) => (
          <li key={step.title}>
            <span className="font-mono text-sm tabular-nums text-ink-300">
              0{i + 1}
            </span>
            <h3 className="mt-3 text-[17px] font-medium text-ink-900">{step.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-500">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

// A static preview of a result — shows the product's core value at a glance.
function SampleResult() {
  return (
    <figure
      className="hidden animate-rise rounded-lg border border-line bg-surface [animation-delay:100ms] md:block"
      aria-label="Example of an AI rating"
    >
      <div className="flex items-baseline justify-between border-b border-line px-6 py-4">
        <span className="label">Example result</span>
        <span lang="fi" className="text-sm text-ink-500">
          Kerronta · Harrastus
        </span>
      </div>
      <div className="px-6 pt-6 pb-5">
        <p className="label">Estimated level</p>
        <p className="mt-2 flex items-baseline gap-1.5">
          <span className="text-[64px] font-medium leading-none tracking-[-0.04em] tabular-nums text-ink-900">
            4
          </span>
          <span className="text-xl text-ink-300">/ 6</span>
        </p>
        <div className="mt-5 grid grid-cols-6 gap-1">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <span
              key={n}
              className={`h-1 rounded-full ${n <= 4 ? "bg-accent" : "bg-line"}`}
            />
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 text-sm text-success">
          <CheckIcon size={14} />
          Meets the intermediate level
        </p>
      </div>
      <div className="border-t border-line px-6 py-5">
        <p className="label">Correction</p>
        <p lang="fi" className="mt-3 text-[15px]">
          <span className="text-ink-500 line-through decoration-ink-300">menen kauppa</span>
          <span className="mx-2 text-ink-300">→</span>
          <span className="font-medium text-ink-900">menen kauppaan</span>
        </p>
        <p lang="fi" className="mt-1.5 text-sm text-ink-500">
          Mihin? → illatiivi.
        </p>
      </div>
    </figure>
  );
}

// --- Task browser ---

function TaskBrowser({
  category,
  onCategoryChange,
  done,
  totalDone,
  onToggleDone,
  onRandom,
  linkCategoryHubs,
}: {
  category: TaskCategory;
  onCategoryChange: (c: TaskCategory) => void;
  done: Record<string, number>;
  totalDone: number;
  onToggleDone: (task: SpeakingTask) => void;
  onRandom: (pool: SpeakingTask[]) => void;
  /** Link each task type to its hub page (on /speaking, not on the hubs). */
  linkCategoryHubs: boolean;
}) {
  const [query, setQuery] = useState("");
  const [hideDone, setHideDone] = useState(false);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const byCategory = useMemo(() => {
    const map = {} as Record<TaskCategory, SpeakingTask[]>;
    for (const c of CATEGORY_ORDER) {
      map[c] = SPEAKING_TASKS.filter((t) => t.category === c);
    }
    return map;
  }, []);

  const inCategory = byCategory[category];
  const timing = typicalTiming(inCategory);
  const q = query.trim().toLowerCase();
  const visible = inCategory.filter(
    (t) =>
      (!hideDone || !done[t.id]) &&
      (!q ||
        t.title.toLowerCase().includes(q) ||
        t.prompt.toLowerCase().includes(q)),
  );

  // Arrow keys move between category tabs (WAI-ARIA tabs pattern).
  function onTabKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const idx = CATEGORY_ORDER.indexOf(category);
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % CATEGORY_ORDER.length;
    else if (e.key === "ArrowLeft")
      next = (idx - 1 + CATEGORY_ORDER.length) % CATEGORY_ORDER.length;
    else return;
    e.preventDefault();
    const c = CATEGORY_ORDER[next];
    onCategoryChange(c);
    tabRefs.current[c]?.focus();
  }

  return (
    <section
      id="tasks"
      aria-labelledby="tasks-heading"
      className="border-t border-line bg-surface"
    >
      <div className={`${container} py-16 sm:py-20`}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="tasks-heading"
              className="text-[32px] font-medium leading-tight tracking-[-0.02em] text-ink-900"
            >
              Tasks
            </h2>
            <p className="mt-2 text-ink-500">
              {SPEAKING_TASKS.length} exam-style topics in four task types.
            </p>
          </div>
          <div className="w-full sm:w-56">
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-ink-500">Completed</span>
              <span className="tabular-nums text-ink-900">
                {totalDone} / {SPEAKING_TASKS.length}
              </span>
            </div>
            <div className="mt-2 h-px bg-line">
              <div
                className="h-px bg-ink-900 transition-[width] duration-500 ease-out"
                style={{ width: `${(totalDone / SPEAKING_TASKS.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Category tabs */}
        <div
          role="tablist"
          aria-label="Task type"
          className="no-scrollbar -mx-5 mt-12 flex gap-8 overflow-x-auto border-b border-line px-5 sm:mx-0 sm:gap-10 sm:px-0"
        >
          {CATEGORY_ORDER.map((c) => {
            const active = c === category;
            const list = byCategory[c];
            const doneCount = list.filter((t) => done[t.id]).length;
            return (
              <button
                key={c}
                ref={(el) => {
                  tabRefs.current[c] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${c}`}
                aria-selected={active}
                aria-controls="task-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => onCategoryChange(c)}
                onKeyDown={onTabKeyDown}
                className={`relative shrink-0 py-4 text-left transition-colors duration-150 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                  active
                    ? "text-ink-900 after:bg-ink-900"
                    : "text-ink-500 after:bg-transparent hover:text-ink-900"
                }`}
              >
                <span lang="fi" className="text-[17px] font-medium">
                  {CATEGORY_LABELS[c]}
                </span>
                <span className="ml-2 text-sm tabular-nums text-ink-300">
                  {doneCount}/{list.length}
                </span>
                <span className="block text-sm text-ink-500">{CATEGORY_INFO[c].en}</span>
              </button>
            );
          })}
        </div>

        <div
          id="task-panel"
          role="tabpanel"
          aria-labelledby={`tab-${category}`}
        >
          {/* Category summary + tools */}
          <div className="flex flex-col gap-5 py-6 md:flex-row md:items-center md:justify-between">
            <p className="text-[15px] text-ink-700">
              {CATEGORY_INFO[category].description}{" "}
              <span className="text-ink-500">
                Thinking time {timing.prep} s, speaking time{" "}
                {formatTime(timing.speak)}.
              </span>
              {linkCategoryHubs && (
                <>
                  {" "}
                  <Link
                    href={categoryPath(category)}
                    className="whitespace-nowrap text-ink-900 underline underline-offset-4 hover:text-accent"
                  >
                    How to answer <span lang="fi">{CATEGORY_LABELS[category]}</span> tasks
                  </Link>
                </>
              )}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <label className="relative basis-full md:w-60 md:basis-auto md:flex-none">
                <span className="sr-only">Search topics</span>
                <SearchIcon
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-300"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search topics"
                  className="h-9 w-full rounded-md border border-line bg-surface pr-3 pl-9 text-sm text-ink-900 placeholder:text-ink-300 transition-colors focus:border-ink-500 focus:outline-none"
                />
              </label>
              <label className="flex h-9 cursor-pointer items-center gap-2 text-sm text-ink-700 select-none">
                <input
                  type="checkbox"
                  checked={hideDone}
                  onChange={(e) => setHideDone(e.target.checked)}
                  className="h-4 w-4 accent-ink-900"
                />
                Hide completed
              </label>
              <button
                type="button"
                onClick={() => onRandom(inCategory)}
                className={`${btnSmall} ml-auto md:ml-0`}
              >
                Random topic
              </button>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="border-t border-line py-16 text-center">
              <p className="text-ink-900">
                {q ? "No topics match your search." : "You've completed every topic here."}
              </p>
              <p className="mt-1 text-sm text-ink-500">
                {q
                  ? "Try another word, or clear the search."
                  : "Turn off “Hide completed” to practice them again."}
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 border-t border-line md:grid-cols-2 md:gap-x-12">
              {visible.map((t) => (
                <TaskRow
                  key={t.id}
                  task={t}
                  isDone={Boolean(done[t.id])}
                  onToggleDone={() => onToggleDone(t)}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

// Square check for the done state. Filled + check when done, so the state
// reads from shape as well as color.
function DoneBox({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-sm border transition-colors duration-150 ${
        done
          ? "border-success bg-success text-white"
          : "border-ink-300 bg-surface text-transparent group-hover/done:border-ink-500"
      }`}
    >
      <CheckIcon size={12} />
    </span>
  );
}

function TaskRow({
  task,
  isDone,
  onToggleDone,
}: {
  task: SpeakingTask;
  isDone: boolean;
  onToggleDone: () => void;
}) {
  return (
    <li className="relative border-b border-line">
      <Link
        href={taskPath(task)}
        className="group flex w-full items-start gap-4 py-5 pr-12 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        <span className="min-w-0 flex-1">
          <span
            lang="fi"
            className={`block text-[17px] font-medium transition-colors duration-150 group-hover:text-accent ${
              isDone ? "text-ink-500" : "text-ink-900"
            }`}
          >
            {task.title}
            {isDone && (
              <span className="ml-2 align-middle text-xs font-normal text-success">
                Completed
              </span>
            )}
          </span>
          <span
            lang="fi"
            className="mt-1 line-clamp-2 text-[15px] leading-relaxed text-ink-500 md:line-clamp-1"
          >
            {task.prompt}
          </span>
        </span>
        <ArrowRight
          size={18}
          className="mt-1 shrink-0 -translate-x-1 text-ink-300 opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0 group-hover:opacity-100"
        />
      </Link>
      {/* Sibling of the row link (interactive elements can't nest). */}
      <button
        type="button"
        onClick={onToggleDone}
        aria-pressed={isDone}
        aria-label={`Completed: ${task.title}`}
        title={isDone ? "Mark as not completed" : "Mark as completed"}
        className="group/done absolute top-4 right-0 flex h-9 w-9 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <DoneBox done={isDone} />
      </button>
    </li>
  );
}

// --- Practice ---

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
  onNext,
  backHref,
  notice,
  isDone,
  onToggleDone,
  locked,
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
  onNext: () => void;
  backHref: string;
  notice: React.ReactNode;
  isDone: boolean;
  onToggleDone: () => void;
  /** Free plan: show only part of the feedback (see FeedbackView). */
  locked: boolean;
}) {
  const showResult = phase === "result" && feedback;

  return (
    <div className={`${container} pt-8 pb-20 sm:pt-10 ${showResult ? "" : "max-lg:pb-36"}`}>
      <Link href={backHref} className={linkQuiet}>
        <ArrowLeft size={16} />
        <span>
          All <span lang="fi">{CATEGORY_LABELS[task.category]}</span> tasks
        </span>
      </Link>

      {showResult ? null : notice}

      {showResult ? (
        <div className="mt-10">
          <TaskPrompt task={task} isDone={isDone} onToggleDone={onToggleDone} compact />
          <div className="mt-10">
            <FeedbackView
              feedback={feedback}
              transcript={transcript}
              audioUrl={recordingUrl}
              locked={locked}
              footer={
                <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-ink-500">Saved to your history.</p>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={onRetry} className={btnSecondary}>
                      Try again
                    </button>
                    <button type="button" onClick={onNext} className={btnPrimary}>
                      Next task
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              }
            />
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
          <TaskPrompt
            task={task}
            isDone={isDone}
            onToggleDone={onToggleDone}
            notes={<TaskNotes key={task.id} taskId={task.id} phase={phase} />}
          />
          <RecorderPanel
            task={task}
            phase={phase}
            statusLabel={statusLabel}
            error={error}
            prepLeft={prepLeft}
            elapsed={elapsed}
            onStartPrep={onStartPrep}
            onStartRecording={onStartRecording}
            onStop={onStop}
          />
          <MobileActionBar
            task={task}
            phase={phase}
            statusLabel={statusLabel}
            prepLeft={prepLeft}
            elapsed={elapsed}
            onStartPrep={onStartPrep}
            onStartRecording={onStartRecording}
            onStop={onStop}
          />
        </div>
      )}
    </div>
  );
}

function TaskPrompt({
  task,
  isDone,
  onToggleDone,
  compact = false,
  notes,
}: {
  task: SpeakingTask;
  isDone: boolean;
  onToggleDone: () => void;
  compact?: boolean;
  notes?: ReactNode;
}) {
  return (
    <article className="animate-rise">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="label">
          <span lang="fi">{CATEGORY_LABELS[task.category]}</span>
          <span className="mx-2 text-ink-300">·</span>
          {CATEGORY_INFO[task.category].en}
        </p>
        <button
          type="button"
          onClick={onToggleDone}
          aria-pressed={isDone}
          className="group/done -my-2 flex items-center gap-2 rounded-md py-2 text-sm text-ink-700 transition-colors hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <DoneBox done={isDone} />
          {isDone ? "Completed" : "Mark as completed"}
        </button>
      </div>

      <h1
        lang="fi"
        className={`font-medium tracking-[-0.025em] text-ink-900 ${
          compact ? "mt-3 text-[28px] leading-tight" : "mt-5 text-[40px] leading-[1.1] sm:text-[48px]"
        }`}
      >
        {task.title}
      </h1>
      <p
        lang="fi"
        className={`max-w-[60ch] text-ink-900 ${
          compact ? "mt-3 text-[17px] leading-relaxed text-ink-700" : "mt-6 text-xl leading-[1.6]"
        }`}
      >
        {task.prompt}
      </p>

      {!compact && task.hints && task.hints.length > 0 && (
        <div className="mt-12 border-t border-line pt-6">
          <p className="label">Ideas to cover</p>
          <ol lang="fi" className="mt-5 flex flex-col">
            {task.hints.map((hint, i) => (
              <li
                key={i}
                className="flex gap-5 border-b border-line py-3.5 text-[17px] leading-relaxed text-ink-700 last:border-b-0"
              >
                <span className="w-5 shrink-0 pt-0.5 font-mono text-sm tabular-nums text-ink-300">
                  {i + 1}
                </span>
                <span>{hint}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* After the ideas, so you read them first and then jot notes on them. */}
      {!compact && notes}

      {!compact && (
        <dl className="mt-10 grid max-w-md grid-cols-2 gap-6 border-t border-line pt-6">
          <div>
            <dt className="label">Thinking time</dt>
            <dd className="mt-1.5 text-[17px] tabular-nums text-ink-900">
              {task.prepSeconds} seconds
            </dd>
          </div>
          <div>
            <dt className="label">Speaking time</dt>
            <dd className="mt-1.5 text-[17px] tabular-nums text-ink-900">
              about {formatTime(task.speakSeconds)}
            </dd>
          </div>
        </dl>
      )}
    </article>
  );
}

// Free-form scratch notes, written during thinking time and read while
// speaking. Saved per task in localStorage, so they survive "Try again".
function TaskNotes({ taskId, phase }: { taskId: string; phase: Phase }) {
  // Only mounted after a task is picked on the client, so reading storage in
  // the initializer can't cause a hydration mismatch.
  const [text, setText] = useState(() => getTaskNotes(taskId));
  const speaking = phase === "recording";

  function update(next: string) {
    setText(next);
    setTaskNotes(taskId, next);
  }

  return (
    <div className="mt-10 max-w-[60ch]">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="task-notes" className="label">
          Your notes
        </label>
        {text && (
          <button
            type="button"
            onClick={() => update("")}
            className="rounded-sm text-sm text-ink-500 transition-colors hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Clear
          </button>
        )}
      </div>
      <textarea
        id="task-notes"
        lang="fi"
        value={text}
        onChange={(e) => update(e.target.value)}
        rows={5}
        placeholder="Jot down keywords and phrases to use. They stay here while you speak."
        className={`mt-3 block w-full resize-y rounded-md border bg-surface px-4 py-3 text-[17px] leading-relaxed text-ink-900 placeholder:text-[15px] placeholder:text-ink-300 transition-colors focus:border-ink-500 focus:outline-none ${
          speaking && text ? "border-ink-300" : "border-line"
        }`}
      />
    </div>
  );
}

const STEPS = ["Prepare", "Speak", "Feedback"];

function Stepper({ current }: { current: number }) {
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label="Progress">
      {STEPS.map((label, i) => {
        const state = i < current ? "done" : i === current ? "active" : "todo";
        return (
          <li key={label} aria-current={state === "active" ? "step" : undefined}>
            <span
              className={`block h-0.5 transition-colors duration-300 ${
                state === "todo" ? "bg-line" : "bg-ink-900"
              }`}
            />
            <span
              className={`mt-2 block text-xs ${
                state === "active" ? "font-medium text-ink-900" : "text-ink-500"
              }`}
            >
              {i + 1}. {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// Thin circular timer. `progress` is 0..1 of the ring to fill.
function TimerRing({
  progress,
  tone,
  spinning = false,
  children,
}: {
  progress: number;
  tone: "ink" | "danger" | "warning";
  spinning?: boolean;
  children: ReactNode;
}) {
  const size = 208;
  const stroke = 3;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = {
    ink: "var(--color-ink-900)",
    danger: "var(--color-danger)",
    warning: "var(--color-warning)",
  }[tone];
  return (
    <div className="relative mx-auto flex h-[208px] w-[208px] items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={`absolute inset-0 -rotate-90 ${spinning ? "animate-spin [animation-duration:1.6s]" : ""}`}
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-line)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, Math.max(0, progress)))}
          className="transition-[stroke-dashoffset] duration-1000 ease-linear"
        />
      </svg>
      <div className="relative flex flex-col items-center text-center">{children}</div>
    </div>
  );
}

function RecorderPanel({
  task,
  phase,
  statusLabel,
  error,
  prepLeft,
  elapsed,
  onStartPrep,
  onStartRecording,
  onStop,
}: {
  task: SpeakingTask;
  phase: Phase;
  statusLabel: string;
  error: string | null;
  prepLeft: number;
  elapsed: number;
  onStartPrep: () => void;
  onStartRecording: () => void;
  onStop: () => void;
}) {
  const step = phase === "recording" ? 1 : phase === "processing" ? 2 : 0;
  const overTime = phase === "recording" && elapsed > task.speakSeconds;

  return (
    <aside
      aria-label="Recorder"
      className="flex animate-rise flex-col gap-8 self-start rounded-lg border border-line bg-surface p-6 [animation-delay:80ms] lg:sticky lg:top-24"
    >
      <Stepper current={step} />

      {phase === "ready" && (
        <TimerRing progress={0} tone="ink">
          <span className="label">Speaking time</span>
          <span className="mt-2 text-5xl font-medium tracking-[-0.03em] tabular-nums text-ink-900">
            {formatTime(task.speakSeconds)}
          </span>
        </TimerRing>
      )}

      {phase === "prep" && (
        <TimerRing progress={prepLeft / task.prepSeconds} tone="ink">
          <span className="label">Thinking time</span>
          <span
            role="timer"
            aria-live="off"
            className="mt-2 text-5xl font-medium tracking-[-0.03em] tabular-nums text-ink-900"
          >
            {formatTime(prepLeft)}
          </span>
        </TimerRing>
      )}

      {phase === "recording" && (
        <TimerRing progress={elapsed / task.speakSeconds} tone={overTime ? "warning" : "danger"}>
          <span className="label inline-flex items-center gap-2 !text-danger">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-danger" />
            Recording
          </span>
          <span
            role="timer"
            aria-live="off"
            className="mt-2 text-5xl font-medium tracking-[-0.03em] tabular-nums text-ink-900"
          >
            {formatTime(elapsed)}
          </span>
          <span className={`mt-1 text-xs ${overTime ? "text-warning" : "text-ink-500"}`}>
            {overTime ? "Past the suggested time" : `of about ${formatTime(task.speakSeconds)}`}
          </span>
        </TimerRing>
      )}

      {phase === "processing" && (
        <>
          <TimerRing progress={0.22} tone="ink" spinning>
            <span className="text-[15px] font-medium text-ink-900">Analysing</span>
            <span className="mt-0.5 text-xs text-ink-500">This takes a moment</span>
          </TimerRing>
          <ul className="flex flex-col border-t border-line text-sm" aria-live="polite">
            {[STATUS_TRANSCRIBING, STATUS_RATING].map((label, i) => {
              const currentIdx = statusLabel === STATUS_RATING ? 1 : 0;
              const state = i < currentIdx ? "done" : i === currentIdx ? "active" : "todo";
              return (
                <li
                  key={label}
                  className={`flex items-center gap-3 border-b border-line py-3 ${
                    state === "todo" ? "text-ink-300" : "text-ink-900"
                  }`}
                >
                  <span className="flex w-4 justify-center">
                    {state === "done" ? (
                      <CheckIcon size={14} className="text-success" />
                    ) : (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${state === "active" ? "animate-pulse bg-ink-900" : "bg-ink-300"}`}
                      />
                    )}
                  </span>
                  {label}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {error && (
        <p role="alert" className="border-l-2 border-danger bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      {phase === "ready" && (
        <div className="flex flex-col gap-3">
          <button type="button" onClick={onStartRecording} className={`${btnPrimary} w-full`}>
            <MicIcon size={17} />
            Start speaking
          </button>
          <button type="button" onClick={onStartPrep} className={`${btnSecondary} w-full`}>
            Take thinking time ({task.prepSeconds} s)
          </button>
          <p className="mt-1 text-center text-xs leading-relaxed text-ink-500">
            In the exam, recording starts automatically
            <br className="hidden sm:block" /> when the thinking time ends.
          </p>
        </div>
      )}

      {phase === "prep" && (
        <div className="flex flex-col gap-3">
          <button type="button" onClick={onStartRecording} className={`${btnPrimary} w-full`}>
            <MicIcon size={17} />
            Start speaking now
          </button>
          <p className="mt-1 text-center text-xs text-ink-500">
            Recording starts automatically at 0:00.
          </p>
        </div>
      )}

      {phase === "recording" && (
        <div className="flex flex-col gap-3">
          <button type="button" onClick={onStop} className={`${btnDanger} w-full`}>
            <span className="h-3 w-3 rounded-[2px] bg-white" />
            Stop and get feedback
          </button>
          <p className="mt-1 text-center text-xs text-ink-500">
            Speak naturally. Small mistakes are fine.
          </p>
        </div>
      )}
    </aside>
  );
}

// Phones: the recorder panel sits below the task, so the primary action and
// the live timer are mirrored in a sticky bottom bar. Hidden on lg+, where the
// panel is beside the task.
function MobileActionBar({
  task,
  phase,
  statusLabel,
  prepLeft,
  elapsed,
  onStartPrep,
  onStartRecording,
  onStop,
}: {
  task: SpeakingTask;
  phase: Phase;
  statusLabel: string;
  prepLeft: number;
  elapsed: number;
  onStartPrep: () => void;
  onStartRecording: () => void;
  onStop: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        {phase === "ready" && (
          <>
            <button
              type="button"
              onClick={onStartPrep}
              className={`${btnSecondary} shrink-0 px-4`}
              aria-label={`Take thinking time (${task.prepSeconds} seconds)`}
            >
              Think {task.prepSeconds} s
            </button>
            <button type="button" onClick={onStartRecording} className={`${btnPrimary} flex-1`}>
              <MicIcon size={17} />
              Start speaking
            </button>
          </>
        )}

        {phase === "prep" && (
          <>
            <div className="flex shrink-0 flex-col leading-tight">
              <span className="label !text-[10px]">Thinking</span>
              <span className="text-2xl font-medium tabular-nums text-ink-900">
                {formatTime(prepLeft)}
              </span>
            </div>
            <button type="button" onClick={onStartRecording} className={`${btnPrimary} flex-1`}>
              <MicIcon size={17} />
              Start now
            </button>
          </>
        )}

        {phase === "recording" && (
          <>
            <div className="flex shrink-0 flex-col leading-tight">
              <span className="label inline-flex items-center gap-1.5 !text-[10px] !text-danger">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-danger" />
                Recording
              </span>
              <span className="text-2xl font-medium tabular-nums text-ink-900">
                {formatTime(elapsed)}
              </span>
            </div>
            <button type="button" onClick={onStop} className={`${btnDanger} flex-1`}>
              <span className="h-3 w-3 rounded-[2px] bg-white" />
              Stop and get feedback
            </button>
          </>
        )}

        {phase === "processing" && (
          <p className="flex h-11 flex-1 items-center justify-center gap-3 text-sm text-ink-700">
            <span className="h-4 w-4 animate-spin rounded-full border-[1.5px] border-ink-900 border-t-transparent" />
            {statusLabel || "Analysing"}…
          </p>
        )}
      </div>
    </div>
  );
}
