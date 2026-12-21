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
import StatsInclusionToggle from "@/components/StatsInclusionToggle";
import { usePracticeUsage } from "@/components/UsageNotice";
import { btnPrimary, btnText, container, linkQuiet } from "@/components/ui";
import { useI18n } from "@/i18n/client";
import { useSession } from "@/lib/auth-client";
import {
  countedInStats,
  deleteSession,
  listSessions,
  loadSession,
  setExcludedFromStats,
  type SessionDetail,
  type SessionSummary,
} from "@/lib/recordings";
import { CATEGORY_LABELS } from "@/lib/speaking-tasks";

// "18 Dec 2026, 13:40" in English; `intl` is the interface language's locale.
function formatDate(epochMs: number, intl: string): string {
  return new Intl.DateTimeFormat(intl, {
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

export default function SpeakingHistory() {
  const { t } = useI18n();
  const th = t.feedback.history;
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
      setLoadError(th.loadError);
    }
  }, [userId, th.loadError]);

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
      setActionError(th.openError);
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
      setActionError(th.deleteError);
      return;
    }
    if (selected?.id === summary.id) closeRecording();
    await refresh();
  }

  async function changeExcluded(id: string, excluded: boolean) {
    await setExcludedFromStats(id, userId, excluded);
    setSelected((s) => (s?.id === id ? { ...s, excludeFromStats: excluded } : s));
    setSummaries((list) => list?.map((s) => (s.id === id ? { ...s, excludeFromStats: excluded } : s)) ?? list);
  }

  return (
    <main className={`${container} flex-1 pt-8 pb-24 sm:pt-10`}>
      {actionError ? (
        <p
          className="mb-6 border-s-2 border-danger bg-danger-soft px-4 py-3 text-sm text-danger"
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
          onChangeExcluded={(excluded) => changeExcluded(selected.id, excluded)}
        />
      ) : (
        <div className="pt-8 sm:pt-14">
          <div className="animate-rise">
            <p className="label">{th.eyebrow}</p>
            <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
              {th.title}
            </h1>
            <p className="mt-5 max-w-[36rem] text-lg leading-relaxed text-ink-500">
              {sessionPending ? th.intro : userId ? th.introSignedIn : th.introSignedOut}
            </p>
            <Link prefetch={false} href="/stats" className={`${btnText} mt-4`}>
              {th.seeStats}{" "}
              <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
                →
              </span>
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
  const { t, fmt, number, intl } = useI18n();
  const th = t.feedback.history;
  if (loadError) {
    return (
      <p
        className="border-s-2 border-danger bg-danger-soft px-4 py-3 text-sm text-danger"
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
        <p className="text-xl font-medium text-ink-900">{th.emptyTitle}</p>
        <p className="mx-auto mt-2 max-w-sm text-ink-500">
          {th.emptyBody}
        </p>
        <Link href="/speaking" className={`${btnPrimary} mt-8`}>
          {th.startPracticing}
        </Link>
      </div>
    );
  }

  // The summary leaves out sessions the learner excluded from their statistics.
  const counted = countedInStats(summaries);
  const avg = counted.length
    ? counted.reduce((sum, s) => sum + s.feedback.level, 0) / counted.length
    : null;
  const best = counted.length ? Math.max(...counted.map((s) => s.feedback.level)) : null;
  const totalSeconds = counted.reduce((sum, s) => sum + s.durationSeconds, 0);

  return (
    <>
      <dl className="grid grid-cols-2 border-y border-line md:grid-cols-4">
        {[
          [th.stats.sessions, String(counted.length)],
          [
            th.stats.averageLevel,
            avg === null ? "–" : number(avg, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
          ],
          [th.stats.bestLevel, best === null ? "–" : String(best)],
          [th.stats.timeSpeaking, formatDuration(totalSeconds)],
        ].map(([label, value]) => (
          <div
            key={label}
            className="border-line py-6 even:border-s even:ps-6 max-md:nth-[n+3]:border-t md:ps-6 md:first:ps-0 md:[&:not(:first-child)]:border-s"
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
                className="group grid w-full grid-cols-[56px_minmax(0,1fr)] items-start gap-x-5 py-6 pe-14 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:items-center"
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
                    <span>{formatDate(s.createdAt, intl)}</span>
                    <span className="tabular-nums">{formatDuration(s.durationSeconds)}</span>
                  </span>
                  {s.excludeFromStats ? (
                    <span className="mt-2 inline-block rounded-sm border border-line px-1.5 py-0.5 text-xs text-ink-500">
                      {t.feedback.statsToggle.excludedBadge}
                    </span>
                  ) : null}
                </span>
                <span className="hidden text-end text-sm text-ink-500 sm:block">
                  <span className="block">{formatDate(s.createdAt, intl)}</span>
                  <span className="mt-0.5 block tabular-nums">
                    {formatDuration(s.durationSeconds)} ·{" "}
                    <span className={ok ? "text-success" : "text-warning"}>
                      {ok ? t.common.bands.intermediate : th.belowIntermediate}
                    </span>
                  </span>
                </span>
              </button>

              {/* Delete lives on the row so a session can be removed without
                  opening it. A confirm guards the destructive action. */}
              <button
                type="button"
                aria-label={fmt(th.deleteSessionNamed, { title: s.taskTitle })}
                title={th.delete}
                onClick={() => {
                  if (window.confirm(th.confirmDelete)) onDelete(s);
                }}
                className="absolute top-1/2 end-0 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-ink-300 transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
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
  onChangeExcluded,
}: {
  recording: SessionDetail;
  audioUrl: string | null;
  onBack: () => void;
  onDelete: () => void;
  onChangeExcluded: (excluded: boolean) => Promise<void>;
}) {
  const { usage } = usePracticeUsage();
  const { t, intl } = useI18n();
  const th = t.feedback.history;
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
          className="rtl:-scale-x-100"
        >
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </svg>
        {th.allSessions}
      </button>

      {/* The prompt the learner answered, so the review has the same context. */}
      <article className="mt-10 animate-rise">
        <p className="label">
          <span lang="fi">{CATEGORY_LABELS[recording.taskCategory]}</span>
          <span className="mx-2 text-ink-300">·</span>
          {formatDate(recording.createdAt, intl)}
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
            {th.recordingUnavailable}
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
            <div className="flex flex-col-reverse gap-3 border-t border-line pt-8 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex flex-col items-start gap-1 sm:flex-row sm:gap-6">
                <StatsInclusionToggle
                  key={recording.id}
                  excluded={Boolean(recording.excludeFromStats)}
                  onChange={onChangeExcluded}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(th.confirmDelete)) onDelete();
                  }}
                  className="inline-flex h-11 items-center gap-2 rounded-md px-1 text-[15px] text-ink-500 transition-colors hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                >
                  <TrashIcon size={16} />
                  {th.deleteSession}
                </button>
              </div>
              <Link href="/speaking" className={btnPrimary}>
                {th.practiceNew}
              </Link>
            </div>
          }
        />
      </div>
    </div>
  );
}
