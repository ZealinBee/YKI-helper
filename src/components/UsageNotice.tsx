"use client";

// Free-tier practice counter for the practice view: shows how many rated
// answers are left today (no account needed) and points to Pro, which is the
// only thing that needs signing in.

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

export type PracticeUsage = {
  signedIn: boolean;
  pro: boolean;
  used: number;
  /** null = unlimited */
  limit: number | null;
  /** null = unlimited */
  remaining: number | null;
};

export function usePracticeUsage() {
  const [usage, setUsage] = useState<PracticeUsage | null>(null);
  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/usage", { cache: "no-store" });
      if (res.ok) setUsage((await res.json()) as PracticeUsage);
    } catch {
      // Leave the last known value; the server still enforces the limit.
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount
    void refresh();
  }, [refresh]);
  return { usage, refresh };
}

/** Why the learner can't start a practice right now, or null if they can. */
export function practiceBlockedReason(usage: PracticeUsage | null): string | null {
  if (!usage) return null;
  if (usage.remaining === 0)
    return `You've used your ${usage.limit} free practices for today. Go unlimited with Pro, or come back tomorrow.`;
  return null;
}

const linkCls =
  "font-medium text-accent-ink underline decoration-accent/40 underline-offset-2 hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm";

export default function UsageNotice({ usage }: { usage: PracticeUsage | null }) {
  if (!usage || usage.pro) return null;

  const out = usage.remaining === 0;
  return (
    <p
      className={`mt-6 rounded-[var(--radius-sm)] border px-4 py-3 text-sm ${
        out ? "border-accent/40 bg-accent-soft text-ink-900" : "border-line bg-surface text-ink-700"
      }`}
    >
      {out ? (
        <>You&rsquo;ve used today&rsquo;s {usage.limit} free practices. </>
      ) : (
        <>
          {usage.remaining} of {usage.limit} free practices left today.{" "}
        </>
      )}
      <Link href="/pricing" className={linkCls}>
        {out ? "Go unlimited with Pro" : "Go unlimited"}
      </Link>{" "}
      from €3/month.
    </p>
  );
}
