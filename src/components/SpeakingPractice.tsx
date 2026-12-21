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
// UI chrome is translated (t.practice, src/i18n); exam content (tasks, AI
// feedback) stays Finnish and is marked lang="fi".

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
import StatsInclusionToggle from "@/components/StatsInclusionToggle";
import IntentLink from "@/components/IntentLink";
import ResultUpsell from "@/components/ResultUpsell";
import UsageNotice, { freeLimitText, usePracticeUsage } from "@/components/UsageNotice";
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
import { saveSession, setExcludedFromStats, uploadPendingSessions } from "@/lib/recordings";
import { getTaskNotes, setTaskNotes } from "@/lib/task-notes";
import { FREE_PLAN, PRO_PRICES, freeLimitMessage } from "@/lib/site";
import { useI18n, type ClientI18n } from "@/i18n/client";
import {
  getCompletedTasksState,
  getServerCompletedTasksState,
  setTaskDone,
  subscribeCompletedTasks,
  syncCompletedTasksWithAccount,
} from "@/lib/completed-tasks";
import {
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

// Progress while an answer is processed; labels come from t.practice.recorder.
type Status = "" | "transcribing" | "rating";

/** A failed /api/transcribe or /api/evaluate call: its status, code and (English) message. */
class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string | undefined,
    message: string,
  ) {
    super(message);
  }
}

async function apiError(res: Response): Promise<ApiError> {
  const body = (await res.json().catch(() => null)) as { error?: string; code?: string } | null;
  return new ApiError(res.status, body?.code, body?.error ?? "");
}

/** The out-of-free-answers message, in the interface language. */
function limitMessage(i18n: ClientI18n, signedIn: boolean): string {
  return i18n.locale === "en" ? freeLimitMessage(signedIn) : freeLimitText(i18n, signedIn);
}

/**
 * Error text for a failed practice request. The API's messages are English, so
 * other languages map the known codes and statuses and fall back to a generic
 * message.
 */
function practiceErrorMessage(i18n: ClientI18n, err: unknown): string {
  const { t, locale } = i18n;
  if (locale === "en") {
    return err instanceof Error && err.message ? err.message : t.common.errors.generic;
  }
  if (!(err instanceof ApiError)) return t.common.errors.generic;
  if (err.code === "SIGN_IN_REQUIRED") return limitMessage(i18n, false);
  if (err.code === "FREE_LIMIT") return limitMessage(i18n, true);
  if (err.code === "TRANSCRIBE_LIMIT") return t.practice.errors.transcribeLimit;
  if (err.status === 413) return t.practice.errors.tooLong;
  if (err.status === 503) return t.practice.errors.network;
  return t.common.errors.generic;
}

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
  const i18n = useI18n();
  const { t, locale } = i18n;
  const [task, setTask] = useState<SpeakingTask | null>(initialTask ?? null);
  const [phase, setPhase] = useState<Phase>(initialTask ? "ready" : "select");
  const [category, setCategory] = useState<TaskCategory>(
    initialCategory ?? initialTask?.category ?? "kerronta",
  );
  const [statusLabel, setStatusLabel] = useState<Status>("");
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

  // Signed-in state and the free answers left (Pro is unlimited).
  const { usage, refresh: refreshUsage } = usePracticeUsage();
  // Bumped after each session is saved, so the result view's stats preview
  // can include it.
  const [savedVersion, setSavedVersion] = useState(0);
  // The answer on the result screen once it's saved, and whether the learner
  // has left it out of their statistics.
  const [savedAnswer, setSavedAnswer] = useState<{ id: string; excluded: boolean } | null>(null);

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
    () => SPEAKING_TASKS.filter((x) => done[x.id]).length,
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
    const fresh = pool.filter((x) => !done[x.id]);
    const from = fresh.length > 0 ? fresh : pool;
    if (from.length === 0) return;
    goToTask(from[Math.floor(Math.random() * from.length)]);
  }

  // The next task in the same category, skipping ones already done.
  function chooseNext() {
    if (!task) return;
    const list = SPEAKING_TASKS.filter((x) => x.category === task.category);
    const start = list.findIndex((x) => x.id === task.id);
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
    if (usage && usage.remaining === 0) {
      setError(limitMessage(i18n, usage.signedIn));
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
      setError(t.practice.errors.microphone);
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
    setSavedAnswer(null);
    try {
      setStatusLabel("transcribing");
      const form = new FormData();
      form.append("audio", blob, "recording.webm");
      const sttRes = await fetch("/api/transcribe", {
        method: "POST",
        body: form,
      });
      if (!sttRes.ok) throw await apiError(sttRes);
      const spoken = ((await sttRes.json()) as { text: string }).text.trim();

      if (!spoken) {
        setError(t.practice.errors.silence);
        setPhase("ready");
        return;
      }
      setTranscript(spoken);

      setStatusLabel("rating");
      const evalRes = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: task.id, transcript: spoken, locale }),
      });
      if (!evalRes.ok) throw await apiError(evalRes);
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
      const id = crypto.randomUUID();
      try {
        await saveSession({
          id,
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
        setSavedVersion((v) => v + 1);
        setSavedAnswer({ id, excluded: false });
      } catch (saveErr) {
        console.error("Saving the recording failed", saveErr);
      }
    } catch (err) {
      setError(practiceErrorMessage(i18n, err));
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
          upsell={<ResultUpsell usage={usage} userId={userId} savedVersion={savedVersion} />}
          savedLabel={usage?.signedIn ? t.practice.result.savedHistory : t.practice.result.savedBrowser}
          statsToggle={
            savedAnswer ? (
              <StatsInclusionToggle
                key={savedAnswer.id}
                excluded={savedAnswer.excluded}
                onChange={async (excluded) => {
                  const id = savedAnswer.id;
                  await setExcludedFromStats(id, userId, excluded);
                  // A newer answer may have replaced this one while the change saved.
                  setSavedAnswer((s) => (s?.id === id ? { id, excluded } : s));
                  setSavedVersion((v) => v + 1);
                }}
              />
            ) : null
          }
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
// Arrows point the reading direction, so they flip in right-to-left languages.
const ArrowRight = (p: { size?: number; className?: string }) => (
  <Icon size={p.size} className={`rtl:-scale-x-100 ${p.className ?? ""}`}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);
const ArrowLeft = (p: { size?: number }) => (
  <Icon size={p.size} className="rtl:-scale-x-100">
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
  const { t, plural, rich } = useI18n();
  return (
    <section className={`${container} pt-16 pb-20 sm:pt-24 sm:pb-28`}>
      <div className="grid items-end gap-14 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-20">
        <div className="animate-rise">
          <p className="label">{t.practice.hero.eyebrow}</p>
          <h1 className="mt-5 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[60px]">
            YKI Speaking Practice
          </h1>
          <p className="mt-6 max-w-[33rem] text-lg leading-[1.65] text-ink-700 sm:text-xl">
            {t.practice.hero.lead}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" onClick={onRandom} className={btnPrimary}>
              {t.practice.hero.startRandom}
            </button>
            <a href="#tasks" className={btnText}>
              {t.practice.hero.browseAll}
              <ArrowRight size={16} />
            </a>
          </div>
          <p className="mt-6 max-w-[33rem] text-sm leading-relaxed text-ink-500">
            {rich(
              plural(t.practice.hero.free, FREE_PLAN.answers, {
                anon: FREE_PLAN.anonAnswers,
                price: PRO_PRICES.monthly,
              }),
              {
                pro: (chunk) => (
                  <Link
                    prefetch={false}
                    href="/pricing"
                    className="font-medium text-ink-900 underline underline-offset-4 hover:text-accent"
                  >
                    {chunk}
                  </Link>
                ),
              },
            )}
          </p>
        </div>

        <SampleResult />
      </div>

      <ol className="mt-20 grid gap-8 border-t border-line pt-8 sm:mt-24 sm:grid-cols-3 sm:gap-10">
        {t.practice.hero.steps.map((step, i) => (
          <li key={i}>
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
  const { t } = useI18n();
  return (
    <figure
      className="hidden animate-rise rounded-lg border border-line bg-surface [animation-delay:100ms] md:block"
      aria-label={t.practice.sample.label}
    >
      <div className="flex items-baseline justify-between border-b border-line px-6 py-4">
        <span className="label">{t.practice.sample.title}</span>
        <span lang="fi" className="text-sm text-ink-500">
          Kerronta · Harrastus
        </span>
      </div>
      <div className="px-6 pt-6 pb-5">
        <p className="label">{t.practice.sample.level}</p>
        <p dir="ltr" className="mt-2 flex items-baseline gap-1.5 rtl:justify-end">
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
          {t.practice.sample.meets}
        </p>
      </div>
      <div className="border-t border-line px-6 py-5">
        <p className="label">{t.practice.sample.correction}</p>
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
  const { t, fmt, plural, rich, locale } = useI18n();
  const [query, setQuery] = useState("");
  const [hideDone, setHideDone] = useState(false);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const byCategory = useMemo(() => {
    const map = {} as Record<TaskCategory, SpeakingTask[]>;
    for (const c of CATEGORY_ORDER) {
      map[c] = SPEAKING_TASKS.filter((x) => x.category === c);
    }
    return map;
  }, []);

  const inCategory = byCategory[category];
  const timing = typicalTiming(inCategory);
  const q = query.trim().toLowerCase();
  const visible = inCategory.filter(
    (x) =>
      (!hideDone || !done[x.id]) &&
      (!q ||
        x.title.toLowerCase().includes(q) ||
        x.prompt.toLowerCase().includes(q)),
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
              {t.practice.browser.heading}
            </h2>
            <p className="mt-2 text-ink-500">
              {plural(t.practice.browser.count, SPEAKING_TASKS.length)}
            </p>
          </div>
          <div className="w-full sm:w-56">
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-ink-500">{t.practice.browser.completed}</span>
              <span dir="ltr" className="tabular-nums text-ink-900">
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
          aria-label={t.practice.browser.tabsLabel}
          className="no-scrollbar -mx-5 mt-12 flex gap-8 overflow-x-auto border-b border-line px-5 sm:mx-0 sm:gap-10 sm:px-0"
        >
          {CATEGORY_ORDER.map((c) => {
            const active = c === category;
            const list = byCategory[c];
            const doneCount = list.filter((x) => done[x.id]).length;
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
                className={`relative shrink-0 py-4 text-start transition-colors duration-150 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                  active
                    ? "text-ink-900 after:bg-ink-900"
                    : "text-ink-500 after:bg-transparent hover:text-ink-900"
                }`}
              >
                <span lang="fi" className="text-[17px] font-medium">
                  {CATEGORY_LABELS[c]}
                </span>
                <span className="ms-2 text-sm tabular-nums text-ink-300">
                  {doneCount}/{list.length}
                </span>
                {locale !== "fi" && (
                  <span className="block text-sm text-ink-500">
                    {t.common.categories[c].name}
                  </span>
                )}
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
              {t.common.categories[category].description}{" "}
              <span className="text-ink-500">
                {fmt(t.practice.browser.timing, {
                  prep: timing.prep,
                  speak: formatTime(timing.speak),
                })}
              </span>
              {linkCategoryHubs && (
                <>
                  {" "}
                  <Link
                    href={categoryPath(category)}
                    className="whitespace-nowrap text-ink-900 underline underline-offset-4 hover:text-accent"
                  >
                    {rich(t.practice.browser.howTo, {}, {
                      category: <span lang="fi">{CATEGORY_LABELS[category]}</span>,
                    })}
                  </Link>
                </>
              )}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <label className="relative basis-full md:w-60 md:basis-auto md:flex-none">
                <span className="sr-only">{t.practice.browser.search}</span>
                <SearchIcon
                  size={16}
                  className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-300"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.practice.browser.search}
                  className="h-9 w-full rounded-md border border-line bg-surface ps-9 pe-3 text-sm text-ink-900 placeholder:text-ink-300 transition-colors focus:border-ink-500 focus:outline-none"
                />
              </label>
              <label className="flex h-9 cursor-pointer items-center gap-2 text-sm text-ink-700 select-none">
                <input
                  type="checkbox"
                  checked={hideDone}
                  onChange={(e) => setHideDone(e.target.checked)}
                  className="h-4 w-4 accent-ink-900"
                />
                {t.practice.browser.hideCompleted}
              </label>
              <button
                type="button"
                onClick={() => onRandom(inCategory)}
                className={`${btnSmall} ms-auto md:ms-0`}
              >
                {t.practice.browser.randomTopic}
              </button>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="border-t border-line py-16 text-center">
              <p className="text-ink-900">
                {q ? t.practice.browser.noMatch : t.practice.browser.allDone}
              </p>
              <p className="mt-1 text-sm text-ink-500">
                {q ? t.practice.browser.noMatchHint : t.practice.browser.allDoneHint}
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 border-t border-line md:grid-cols-2 md:gap-x-12">
              {visible.map((x) => (
                <TaskRow
                  key={x.id}
                  task={x}
                  isDone={Boolean(done[x.id])}
                  onToggleDone={() => onToggleDone(x)}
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
  const { t, fmt, locale } = useI18n();
  return (
    <li className="relative border-b border-line">
      <IntentLink
        href={taskPath(task)}
        className="group flex w-full items-start gap-4 py-5 pe-12 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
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
              <span lang={locale} className="ms-2 align-middle text-xs font-normal text-success">
                {t.practice.task.completed}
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
          className="mt-1 shrink-0 -translate-x-1 text-ink-300 opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0 group-hover:opacity-100 rtl:translate-x-1 rtl:group-hover:translate-x-0"
        />
      </IntentLink>
      {/* Sibling of the row link (interactive elements can't nest). */}
      <button
        type="button"
        onClick={onToggleDone}
        aria-pressed={isDone}
        aria-label={fmt(t.practice.task.completedAria, { title: task.title })}
        title={isDone ? t.practice.task.markNotDone : t.practice.task.markDone}
        className="group/done absolute end-0 top-4 flex h-9 w-9 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
  upsell,
  savedLabel,
  statsToggle,
}: {
  task: SpeakingTask;
  phase: Phase;
  statusLabel: Status;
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
  /** Free plan: sign-in and Pro prompts shown under the result. */
  upsell: React.ReactNode;
  savedLabel: string;
  /** Leave this answer out of the statistics (shown once it's saved). */
  statsToggle: React.ReactNode;
}) {
  const { t, rich } = useI18n();
  const showResult = phase === "result" && feedback;

  return (
    <div className={`${container} pt-8 pb-20 sm:pt-10 ${showResult ? "" : "max-lg:pb-36"}`}>
      <Link href={backHref} className={linkQuiet}>
        <ArrowLeft size={16} />
        <span>
          {rich(t.practice.task.allTasks, {}, {
            category: <span lang="fi">{CATEGORY_LABELS[task.category]}</span>,
          })}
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
                <div className="flex flex-col gap-10">
                {upsell}
                <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-col items-start gap-1">
                    <p className="text-sm text-ink-500">{savedLabel}</p>
                    {statsToggle}
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={onRetry} className={btnSecondary}>
                      {t.practice.result.tryAgain}
                    </button>
                    <button type="button" onClick={onNext} className={btnPrimary}>
                      {t.practice.result.nextTask}
                      <ArrowRight size={16} />
                    </button>
                  </div>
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
  const { t, plural, fmt, locale } = useI18n();
  return (
    <article className="animate-rise">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="label">
          <span lang="fi">{CATEGORY_LABELS[task.category]}</span>
          {locale !== "fi" && (
            <>
              <span className="mx-2 text-ink-300">·</span>
              {t.common.categories[task.category].name}
            </>
          )}
        </p>
        <button
          type="button"
          onClick={onToggleDone}
          aria-pressed={isDone}
          className="group/done -my-2 flex items-center gap-2 rounded-md py-2 text-sm text-ink-700 transition-colors hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <DoneBox done={isDone} />
          {isDone ? t.practice.task.completed : t.practice.task.markDone}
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
          <p className="label">{t.practice.task.ideas}</p>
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
            <dt className="label">{t.practice.task.thinkingTime}</dt>
            <dd className="mt-1.5 text-[17px] tabular-nums text-ink-900">
              {plural(t.practice.task.seconds, task.prepSeconds)}
            </dd>
          </div>
          <div>
            <dt className="label">{t.practice.task.speakingTime}</dt>
            <dd className="mt-1.5 text-[17px] tabular-nums text-ink-900">
              {fmt(t.practice.task.about, { time: formatTime(task.speakSeconds) })}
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
  const { t } = useI18n();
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
          {t.practice.notes.label}
        </label>
        {text && (
          <button
            type="button"
            onClick={() => update("")}
            className="rounded-sm text-sm text-ink-500 transition-colors hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t.practice.notes.clear}
          </button>
        )}
      </div>
      <textarea
        id="task-notes"
        lang="fi"
        value={text}
        onChange={(e) => update(e.target.value)}
        rows={5}
        placeholder={t.practice.notes.placeholder}
        className={`mt-3 block w-full resize-y rounded-md border bg-surface px-4 py-3 text-[17px] leading-relaxed text-ink-900 placeholder:text-[15px] placeholder:text-ink-300 transition-colors focus:border-ink-500 focus:outline-none ${
          speaking && text ? "border-ink-300" : "border-line"
        }`}
      />
    </div>
  );
}

const STEPS = ["prepare", "speak", "feedback"] as const;

function Stepper({ current }: { current: number }) {
  const { t, fmt } = useI18n();
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label={t.practice.steps.label}>
      {STEPS.map((step, i) => {
        const state = i < current ? "done" : i === current ? "active" : "todo";
        return (
          <li key={step} aria-current={state === "active" ? "step" : undefined}>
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
              {fmt(t.practice.steps.item, { n: i + 1, label: t.practice.steps[step] })}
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
  statusLabel: Status;
  error: string | null;
  prepLeft: number;
  elapsed: number;
  onStartPrep: () => void;
  onStartRecording: () => void;
  onStop: () => void;
}) {
  const { t, fmt, rich } = useI18n();
  const step = phase === "recording" ? 1 : phase === "processing" ? 2 : 0;
  const overTime = phase === "recording" && elapsed > task.speakSeconds;

  return (
    <aside
      aria-label={t.practice.recorder.label}
      className="flex animate-rise flex-col gap-8 self-start rounded-lg border border-line bg-surface p-6 [animation-delay:80ms] lg:sticky lg:top-24"
    >
      <Stepper current={step} />

      {phase === "ready" && (
        <TimerRing progress={0} tone="ink">
          <span className="label">{t.practice.task.speakingTime}</span>
          <span className="mt-2 text-5xl font-medium tracking-[-0.03em] tabular-nums text-ink-900">
            {formatTime(task.speakSeconds)}
          </span>
        </TimerRing>
      )}

      {phase === "prep" && (
        <TimerRing progress={prepLeft / task.prepSeconds} tone="ink">
          <span className="label">{t.practice.task.thinkingTime}</span>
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
            {t.practice.recorder.recording}
          </span>
          <span
            role="timer"
            aria-live="off"
            className="mt-2 text-5xl font-medium tracking-[-0.03em] tabular-nums text-ink-900"
          >
            {formatTime(elapsed)}
          </span>
          <span className={`mt-1 text-xs ${overTime ? "text-warning" : "text-ink-500"}`}>
            {overTime
              ? t.practice.recorder.pastTime
              : fmt(t.practice.recorder.ofAbout, { time: formatTime(task.speakSeconds) })}
          </span>
        </TimerRing>
      )}

      {phase === "processing" && (
        <>
          <TimerRing progress={0.22} tone="ink" spinning>
            <span className="text-[15px] font-medium text-ink-900">
              {t.practice.recorder.analysing}
            </span>
            <span className="mt-0.5 text-xs text-ink-500">{t.practice.recorder.moment}</span>
          </TimerRing>
          <ul className="flex flex-col border-t border-line text-sm" aria-live="polite">
            {(["transcribing", "rating"] as const).map((label, i) => {
              const currentIdx = statusLabel === "rating" ? 1 : 0;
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
                  {t.practice.recorder[label]}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {error && (
        <p role="alert" className="border-s-2 border-danger bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      {phase === "ready" && (
        <div className="flex flex-col gap-3">
          <button type="button" onClick={onStartRecording} className={`${btnPrimary} w-full`}>
            <MicIcon size={17} />
            {t.practice.recorder.startSpeaking}
          </button>
          <button type="button" onClick={onStartPrep} className={`${btnSecondary} w-full`}>
            {fmt(t.practice.recorder.takeThinking, { n: task.prepSeconds })}
          </button>
          <p className="mt-1 text-center text-xs leading-relaxed text-ink-500">
            {rich(t.practice.recorder.examNote, {}, { br: <br className="hidden sm:block" /> })}
          </p>
        </div>
      )}

      {phase === "prep" && (
        <div className="flex flex-col gap-3">
          <button type="button" onClick={onStartRecording} className={`${btnPrimary} w-full`}>
            <MicIcon size={17} />
            {t.practice.recorder.startNow}
          </button>
          <p className="mt-1 text-center text-xs text-ink-500">
            {t.practice.recorder.autoStart}
          </p>
        </div>
      )}

      {phase === "recording" && (
        <div className="flex flex-col gap-3">
          <button type="button" onClick={onStop} className={`${btnDanger} w-full`}>
            <span className="h-3 w-3 rounded-[2px] bg-white" />
            {t.practice.recorder.stop}
          </button>
          <p className="mt-1 text-center text-xs text-ink-500">
            {t.practice.recorder.speakNaturally}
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
  statusLabel: Status;
  prepLeft: number;
  elapsed: number;
  onStartPrep: () => void;
  onStartRecording: () => void;
  onStop: () => void;
}) {
  const { t, fmt, plural } = useI18n();
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        {phase === "ready" && (
          <>
            <button
              type="button"
              onClick={onStartPrep}
              className={`${btnSecondary} shrink-0 px-4`}
              aria-label={plural(t.practice.mobile.thinkAria, task.prepSeconds)}
            >
              {fmt(t.practice.mobile.think, { n: task.prepSeconds })}
            </button>
            <button type="button" onClick={onStartRecording} className={`${btnPrimary} flex-1`}>
              <MicIcon size={17} />
              {t.practice.recorder.startSpeaking}
            </button>
          </>
        )}

        {phase === "prep" && (
          <>
            <div className="flex shrink-0 flex-col leading-tight">
              <span className="label !text-[10px]">{t.practice.mobile.thinking}</span>
              <span className="text-2xl font-medium tabular-nums text-ink-900">
                {formatTime(prepLeft)}
              </span>
            </div>
            <button type="button" onClick={onStartRecording} className={`${btnPrimary} flex-1`}>
              <MicIcon size={17} />
              {t.practice.mobile.startNow}
            </button>
          </>
        )}

        {phase === "recording" && (
          <>
            <div className="flex shrink-0 flex-col leading-tight">
              <span className="label inline-flex items-center gap-1.5 !text-[10px] !text-danger">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-danger" />
                {t.practice.recorder.recording}
              </span>
              <span className="text-2xl font-medium tabular-nums text-ink-900">
                {formatTime(elapsed)}
              </span>
            </div>
            <button type="button" onClick={onStop} className={`${btnDanger} flex-1`}>
              <span className="h-3 w-3 rounded-[2px] bg-white" />
              {t.practice.recorder.stop}
            </button>
          </>
        )}

        {phase === "processing" && (
          <p className="flex h-11 flex-1 items-center justify-center gap-3 text-sm text-ink-700">
            <span className="h-4 w-4 animate-spin rounded-full border-[1.5px] border-ink-900 border-t-transparent" />
            {statusLabel ? t.practice.recorder[statusLabel] : t.practice.recorder.analysing}…
          </p>
        )}
      </div>
    </div>
  );
}
