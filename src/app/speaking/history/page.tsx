"use client";

// History of saved speaking sessions. Every completed Puheharjoitus is stored
// on-device (see src/lib/recordings.ts); here the learner browses past
// attempts, plays their own recording back, and re-reads the full AI feedback
// with all corrections. Nothing leaves the browser.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import TabNav from "@/components/TabNav";
import FeedbackView from "@/components/FeedbackView";
import {
  deleteRecording,
  getRecording,
  listRecordingSummaries,
  type RecordingSummary,
  type SavedRecording,
} from "@/lib/recordings";
import { CATEGORY_LABELS } from "@/lib/speaking-tasks";

// dd.mm.yyyy klo hh:mm — the Finnish everyday format.
function formatDate(epochMs: number): string {
  return new Intl.DateTimeFormat("fi-FI", {
    day: "numeric",
    month: "numeric",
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
  const [summaries, setSummaries] = useState<RecordingSummary[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  // The recording currently opened for review (loaded on demand with its audio).
  const [selected, setSelected] = useState<SavedRecording | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setSummaries(await listRecordingSummaries());
    } catch {
      setLoadError(
        "Tallennettuja harjoituksia ei voitu ladata tässä selaimessa.",
      );
    }
  }, []);

  useEffect(() => {
    // Load saved sessions from IndexedDB on mount. The setState happens after
    // an await inside refresh(), not synchronously, so it doesn't cascade —
    // the rule can't see through the async boundary.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    // Release the playback URL when leaving the page.
    return () => {
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, [refresh]);

  function setPlaybackUrl(url: string | null) {
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = url;
    setAudioUrl(url);
  }

  async function openRecording(id: string) {
    const record = await getRecording(id);
    if (!record) {
      // Vanished (e.g. deleted in another tab) — refresh the list instead.
      void refresh();
      return;
    }
    setPlaybackUrl(URL.createObjectURL(record.audio));
    setSelected(record);
  }

  function closeRecording() {
    setPlaybackUrl(null);
    setSelected(null);
  }

  async function removeRecording(id: string) {
    await deleteRecording(id);
    if (selected?.id === id) closeRecording();
    await refresh();
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto w-full max-w-[880px] px-6 pt-12 pb-6 lg:max-w-none lg:px-12 2xl:max-w-[1760px]">
        <h1 className="text-[32px] font-semibold leading-[38px] tracking-[-0.01em] text-ink-900">
          YKI Helper
        </h1>
        <p className="mt-1 text-ink-500">
          Aiemmat puheharjoituksesi — kuuntele ja kertaa korjaukset.
        </p>
        <div className="mt-5">
          <TabNav />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[880px] flex-1 px-6 pb-24 lg:max-w-none lg:px-12 2xl:max-w-[1760px]">
        {selected ? (
          <ReviewView
            recording={selected}
            audioUrl={audioUrl}
            onBack={closeRecording}
            onDelete={() => void removeRecording(selected.id)}
          />
        ) : (
          <HistoryList
            summaries={summaries}
            loadError={loadError}
            onOpen={(id) => void openRecording(id)}
            onDelete={(id) => void removeRecording(id)}
          />
        )}
      </main>
    </div>
  );
}

function HistoryList({
  summaries,
  loadError,
  onOpen,
  onDelete,
}: {
  summaries: RecordingSummary[] | null;
  loadError: string | null;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  if (loadError) {
    return (
      <p className="text-center text-sm text-danger" role="alert">
        {loadError}
      </p>
    );
  }

  // null = still loading; [] = loaded but empty.
  if (summaries === null) {
    return <p className="text-ink-500">Ladataan…</p>;
  }

  if (summaries.length === 0) {
    return (
      <div className="glass rounded-lg p-8 text-center">
        <p className="text-ink-900">Ei vielä tallennettuja harjoituksia.</p>
        <p className="mt-1 text-sm text-ink-500">
          Tee puheharjoitus, niin nauhoituksesi ja korjaukset tallentuvat tänne.
        </p>
        <Link
          href="/speaking"
          className="mt-5 inline-flex rounded-md bg-accent px-6 py-3 font-medium text-white shadow-[0_8px_24px_-6px_rgba(224,122,75,0.5)] transition-transform hover:scale-105 hover:bg-accent-hover active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          Aloita harjoitus
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {summaries.map((s) => (
        <li key={s.id} className="relative">
          <button
            type="button"
            onClick={() => onOpen(s.id)}
            className="group flex h-full w-full flex-col items-start rounded-lg border border-line bg-surface px-4 py-3 pr-11 text-left transition-colors duration-[120ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <div className="flex w-full items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-accent-ink">
                {CATEGORY_LABELS[s.taskCategory]}
              </span>
              <span
                className={`ml-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-sm font-semibold tabular-nums ${
                  s.feedback.level >= 3
                    ? "bg-success-soft text-success ring-1 ring-success/40"
                    : "bg-[color-mix(in_srgb,var(--color-warning)_16%,transparent)] text-warning ring-1 ring-warning/40"
                }`}
                title={s.feedback.levelLabel}
              >
                {s.feedback.level}
              </span>
            </div>
            <span className="mt-1 font-medium text-ink-900">{s.taskTitle}</span>
            <span className="mt-1 line-clamp-2 text-sm text-ink-500">
              {s.transcript}
            </span>
            <span className="mt-3 flex items-center gap-3 text-xs text-ink-500">
              <span>{formatDate(s.createdAt)}</span>
              <span aria-hidden>·</span>
              <span className="font-mono tabular-nums">
                {formatDuration(s.durationSeconds)}
              </span>
              <span aria-hidden>·</span>
              <span>{s.feedback.corrections.length} korjausta</span>
            </span>
          </button>

          {/* Delete lives on the card so a session can be removed without
              opening it. A confirm guards the destructive action. */}
          <button
            type="button"
            aria-label={`Poista harjoitus: ${s.taskTitle}`}
            onClick={() => {
              if (
                window.confirm("Poistetaanko tämä harjoitus pysyvästi?")
              ) {
                onDelete(s.id);
              }
            }}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-md text-ink-500 transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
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
              <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            </svg>
          </button>
        </li>
      ))}
    </ul>
  );
}

function ReviewView({
  recording,
  audioUrl,
  onBack,
  onDelete,
}: {
  recording: SavedRecording;
  audioUrl: string | null;
  onBack: () => void;
  onDelete: () => void;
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
        Kaikki harjoitukset
      </button>

      {/* Task card — the prompt the learner answered, mirroring the practice
          view so the review has the same context. */}
      <div className="glass rounded-lg p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-xs font-medium uppercase tracking-wide text-accent-ink">
            {CATEGORY_LABELS[recording.taskCategory]}
          </span>
          <span className="text-xs text-ink-500">
            {formatDate(recording.createdAt)} · {" "}
            {formatDuration(recording.durationSeconds)}
          </span>
        </div>
        <h2 className="mt-1 text-[20px] font-semibold text-ink-900">
          {recording.taskTitle}
        </h2>
        <p className="mt-3 max-w-[70ch] leading-relaxed text-ink-900">
          {recording.taskPrompt}
        </p>
      </div>

      <FeedbackView
        feedback={recording.feedback}
        transcript={recording.transcript}
        audioUrl={audioUrl}
        mimeType={recording.mimeType}
        footer={
          <div className="mt-2 flex flex-wrap gap-3">
            <Link
              href="/speaking"
              className="rounded-md bg-accent px-6 py-3 font-medium text-white shadow-[0_8px_24px_-6px_rgba(224,122,75,0.5)] transition-transform hover:scale-105 hover:bg-accent-hover active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              Uusi harjoitus
            </Link>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Poistetaanko tämä harjoitus pysyvästi?")) {
                  onDelete();
                }
              }}
              className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-5 py-3 font-medium text-danger transition-colors hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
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
                <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              </svg>
              Poista
            </button>
          </div>
        }
      />
    </div>
  );
}
