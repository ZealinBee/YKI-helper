"use client";

// Quiet control under a finished answer: leave it out of the learner's
// statistics (a botched take, a test run, someone else trying the app) or put
// it back. The answer itself stays in the history either way.

import { useState } from "react";
import { useI18n } from "@/i18n/client";

export default function StatsInclusionToggle({
  excluded,
  onChange,
}: {
  excluded: boolean;
  /** Persist the new choice; a rejection shows an error and keeps the old state. */
  onChange: (excluded: boolean) => Promise<void>;
}) {
  const { t } = useI18n();
  const ts = t.feedback.statsToggle;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function toggle() {
    setBusy(true);
    setError(false);
    try {
      await onChange(!excluded);
    } catch (err) {
      console.error("Changing whether a session counts in statistics failed", err);
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => void toggle()}
        disabled={busy}
        aria-pressed={excluded}
        className="inline-flex h-11 items-center gap-2 rounded-md px-1 text-[15px] text-ink-500 transition-colors hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50"
      >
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
          <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
          {excluded ? null : <path d="M3 3l18 18" />}
        </svg>
        {excluded ? ts.include : ts.exclude}
      </button>
      {excluded ? <p className="px-1 text-sm text-ink-500">{ts.excludedNote}</p> : null}
      {error ? (
        <p className="px-1 text-sm text-danger" role="alert">
          {ts.error}
        </p>
      ) : null}
    </div>
  );
}
