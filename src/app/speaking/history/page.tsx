"use client";

// History of saved speaking sessions. Every completed practice is stored in
// the browser and, for signed-in learners, on their account so the transcript
// and feedback follow them across devices (see src/lib/recordings.ts). The
// recording itself stays on the device it was made on. Here the learner browses
// past attempts, plays their own recording back, and re-reads the AI
// feedback (in full on Pro; the free plan sees the first few corrections).

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import FeedbackView from "@/components/FeedbackView";
import { usePracticeUsage } from "@/components/UsageNotice";
import { btnPrimary, btnText, container, linkQuiet } from "@/components/ui";
import { useSession } from "@/lib/auth-client";
import {
  deleteSession,
  listSessions,
  loadSession,
  type SessionDetail,
  type SessionSummary,
} from "@/lib/recordings";
import { CATEGORY_LABELS } from "@/lib/speaking-tasks";

// "18 Dec 2026, 13:40"
function formatDate(epochMs: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(epochMs));
}

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const CONFIRM_DELETE = "Delete this practice session permanently?";

export default function SpeakingHistory() {
  const { data: session, isPending: sessionPending } = useSession();
  const userId = session?.user.id ?? null;
  const [summaries, setSummaries] = useState<SessionSummary[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  // The recording currently opened for review (loaded on demand with its audio).
  const [selected, setSelected] = useState<SessionDetail | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setSummaries(await listSessions(userId));
      setLoadError(null);
    } catch {
      setLoadError("Your saved sessions couldn't be loaded.");
    }
  }, [userId]);

  useEffect(() => {
    // Wait until we know who is signed in, so the list is the right account's.
    if (sessionPending) return;
    // Load saved sessions (browser + account) once the session is known. The
    // setState happens after an await inside refresh(), not synchronously, so
    // it doesn't cascade — the rule can't see through the async boundary.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh, sessionPending]);

  // Release the playback URL when leaving the page.
  useEffect(() => {
    return () => {
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  function setPlaybackUrl(url: string | null) {
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = url;
    setAudioUrl(url);
  }

  async function openRecording(summary: SessionSummary) {
    setActionError(null);
    let record: SessionDetail | undefined;
    try {
      record = await loadSession(summary, userId);
    } catch {
      setActionError("This session couldn't be loaded. Check your connection and try again.");
      return;
    }
    if (!record) {
      // Vanished (e.g. deleted in another tab or device) — refresh the list.
      void refresh();
      return;
    }
    setPlaybackUrl(record.audio ? URL.createObjectURL(record.audio) : null);
    setSelected(record);
    window.scrollTo({ top: 0 });
  }

  function closeRecording() {
    setPlaybackUrl(null);
    setSelected(null);
  }

  async function removeRecording(summary: SessionSummary) {
    setActionError(null);
    try {
      await deleteSession(summary, userId);
    } catch {
      setActionError("This session couldn't be deleted. Check your connection and try again.");
      return;
    }
    if (selected?.id === summary.id) closeRecording();
    await refresh();
  }

  return (
    <main className={`${container} flex-1 pt-8 pb-24 sm:pt-10`}>
      {actionError ? (
        <p
          className="mb-6 border-l-2 border-danger bg-danger-soft px-4 py-3 text-sm text-danger"
          role="alert"
        >
          {actionError}
        </p>
      ) : null}
      {selected ? (
        <ReviewView
          recording={selected}
          audioUrl={audioUrl}
          onBack={closeRecording}
          onDelete={() => void removeRecording(selected)}
        />
      ) : (
        <div className="pt-8 sm:pt-14">
          <div className="animate-rise">
            <p className="label">History</p>
            <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
              Your practice sessions
            </h1>
            <p className="mt-5 max-w-[36rem] text-lg leading-relaxed text-ink-500">
              Listen to your recordings again and review every correction.
              {sessionPending
                ? null
                : userId
                  ? " Your feedback is saved to your account and follows you to any device. Recordings stay on the device you made them on."
                  : " Sessions are stored only in this browser. Sign in to keep them on your account and see them on any device."}
            </p>
            <Link href="/stats" className={`${btnText} mt-4`}>
              See your statistics <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="mt-14">
            <HistoryList
              summaries={summaries}
              loadError={loadError}
              onOpen={(s) => void openRecording(s)}
              onDelete={(s) => void removeRecording(s)}
            />
          </div>
        </div>
      )}
    </main>
  );
}

function TrashIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    </svg>
  );
}

function HistoryList({
  summaries,
  loadError,
  onOpen,
  onDelete,
}: {
  summaries: SessionSummary[] | null;
  loadError: string | null;
  onOpen: (summary: SessionSummary) => void;
  onDelete: (summary: SessionSummary) => void;
}) {
  if (loadError) {
    return (
      <p
        className="border-l-2 border-danger bg-danger-soft px-4 py-3 text-sm text-danger"
        role="alert"
      >
        {loadError}
      </p>
    );
  }

  // null = still loading; [] = loaded but empty.
  if (summaries === null) {
    return (
      <ul className="border-t border-line" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <li key={i} className="border-b border-line py-6">
            <div className="h-4 w-1/3 animate-pulse rounded-sm bg-bg-subtle" />
            <div className="mt-3 h-3 w-2/3 animate-pulse rounded-sm bg-bg-subtle" />
          </li>
        ))}
      </ul>
    );
  }

  if (summaries.length === 0) {
    return (
      <div className="border-y border-line py-20 text-center">
        <p className="text-xl font-medium text-ink-900">No sessions yet</p>
        <p className="mx-auto mt-2 max-w-sm text-ink-500">
          Finish a speaking task and your recording, level and corrections will
          appear here.
        </p>
        <Link href="/speaking" className={`${btnPrimary} mt-8`}>
          Start practicing
        </Link>
      </div>
    );
  }

  const avg =
    summaries.reduce((sum, s) => sum + s.feedback.level, 0) / summaries.length;
  const best = Math.max(...summaries.map((s) => s.feedback.level));
  const totalSeconds = summaries.reduce((sum, s) => sum + s.durationSeconds, 0);

  return (
    <>
      <dl className="grid grid-cols-2 border-y border-line md:grid-cols-4">
        {[
          ["Sessions", String(summaries.length)],
          ["Average level", avg.toFixed(1)],
          ["Best level", String(best)],
          ["Time speaking", formatDuration(totalSeconds)],
        ].map(([label, value]) => (
          <div
            key={label}
            className="border-line py-6 even:border-l even:pl-6 max-md:nth-[n+3]:border-t md:pl-6 md:first:pl-0 md:[&:not(:first-child)]:border-l"
          >
            <dt className="label">{label}</dt>
            <dd className="mt-2 text-[32px] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink-900">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <ul className="mt-10 border-t border-line">
        {summaries.map((s) => {
          const ok = s.feedback.level >= 3;
          return (
            <li key={s.id} className="relative border-b border-line">
              <button
                type="button"
                onClick={() => onOpen(s)}
                className="group grid w-full grid-cols-[56px_minmax(0,1fr)] items-start gap-x-5 py-6 pr-14 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:items-center"
              >
                <span className="flex items-baseline gap-1">
                  <span className="text-[40px] font-medium leading-none tracking-[-0.04em] tabular-nums text-ink-900">
                    {s.feedback.level}
                  </span>
                  <span className="text-sm text-ink-300">/6</span>
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span
                      lang="fi"
                      className="text-[17px] font-medium text-ink-900 transition-colors group-hover:text-accent"
                    >
                      {s.taskTitle}
                    </span>
                    <span lang="fi" className="text-sm text-ink-500">
                      {CATEGORY_LABELS[s.taskCategory]}
                    </span>
                  </span>
                  <span
                    lang="fi"
                    className="mt-1 line-clamp-1 text-[15px] text-ink-500"
                  >
                    {s.transcript}
                  </span>
                  <span className="mt-2 flex flex-wrap gap-x-3 text-xs text-ink-500 sm:hidden">
                    <span>{formatDate(s.createdAt)}</span>
                    <span className="tabular-nums">{formatDuration(s.durationSeconds)}</span>
                  </span>
                </span>
                <span className="hidden text-right text-sm text-ink-500 sm:block">
                  <span className="block">{formatDate(s.createdAt)}</span>
                  <span className="mt-0.5 block tabular-nums">
                    {formatDuration(s.durationSeconds)} ·{" "}
                    <span className={ok ? "text-success" : "text-warning"}>
                      {ok ? "Intermediate" : "Below intermediate"}
                    </span>
                  </span>
                </span>
              </button>

              {/* Delete lives on the row so a session can be removed without
                  opening it. A confirm guards the destructive action. */}
              <button
                type="button"
                aria-label={`Delete session: ${s.taskTitle}`}
                title="Delete"
                onClick={() => {
                  if (window.confirm(CONFIRM_DELETE)) onDelete(s);
                }}
                className="absolute top-1/2 right-0 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-ink-300 transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
              >
                <TrashIcon />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function ReviewView({
  recording,
  audioUrl,
  onBack,
  onDelete,
}: {
  recording: SessionDetail;
  audioUrl: string | null;
  onBack: () => void;
  onDelete: () => void;
}) {
  const { usage } = usePracticeUsage();
  return (
    <div>
      <button type="button" onClick={onBack} className={linkQuiet}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </svg>
        All sessions
      </button>

      {/* The prompt the learner answered, so the review has the same context. */}
      <article className="mt-10 animate-rise">
        <p className="label">
          <span lang="fi">{CATEGORY_LABELS[recording.taskCategory]}</span>
          <span className="mx-2 text-ink-300">·</span>
          {formatDate(recording.createdAt)}
          <span className="mx-2 text-ink-300">·</span>
          {formatDuration(recording.durationSeconds)}
        </p>
        <h1
          lang="fi"
          className="mt-3 text-[28px] font-medium leading-tight tracking-[-0.025em] text-ink-900"
        >
          {recording.taskTitle}
        </h1>
        <p lang="fi" className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-ink-700">
          {recording.taskPrompt}
        </p>
        {recording.audio ? null : (
          <p className="mt-4 text-sm text-ink-500">
            The recording isn&rsquo;t available here. Recordings stay on the device you made them on.
          </p>
        )}
      </article>

      <div className="mt-10">
        <FeedbackView
          feedback={recording.feedback}
          transcript={recording.transcript}
          audioUrl={audioUrl}
          locked={usage ? !usage.pro : false}
          footer={
            <div className="flex flex-col-reverse gap-3 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(CONFIRM_DELETE)) onDelete();
                }}
                className="inline-flex h-11 items-center gap-2 self-start rounded-md px-1 text-[15px] text-ink-500 transition-colors hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger sm:self-auto"
              >
                <TrashIcon size={16} />
                Delete session
              </button>
              <Link href="/speaking" className={btnPrimary}>
                Practice a new task
              </Link>
            </div>
          }
        />
      </div>
    </div>
  );
}
