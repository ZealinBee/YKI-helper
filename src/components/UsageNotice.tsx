"use client";

// Free-plan counter for the practice view: how many rated answers are left,
// and the next step when they run out (a free account first, then Pro).
// usePracticeUsage is shared with the header, which hides its Pro link for
// subscribers; one request serves every component on the page.

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { FREE_PLAN, freeLimitMessage, PRO_PRICES, type FreePeriod } from "@/lib/site";
import { usePublicPathname, useI18n, type ClientI18n } from "@/i18n/client";

export type PracticeUsage = {
  signedIn: boolean;
  pro: boolean;
  used: number;
  /** null = unlimited */
  limit: number | null;
  /** null = unlimited */
  remaining: number | null;
  period: FreePeriod;
  /** Rated answers a free account gets. */
  accountLimit: number;
};

let current: PracticeUsage | null = null;
let inflight: Promise<void> | null = null;
const listeners = new Set<(usage: PracticeUsage) => void>();

function load(force: boolean): Promise<void> {
  if (inflight && !force) return inflight;
  inflight = (async () => {
    try {
      const res = await fetch("/api/usage", { cache: "no-store" });
      if (!res.ok) return;
      current = (await res.json()) as PracticeUsage;
      for (const l of listeners) l(current);
    } catch {
      // Leave the last known value; the server still enforces the limit.
    }
  })();
  return inflight;
}

export function usePracticeUsage() {
  const [usage, setUsage] = useState<PracticeUsage | null>(current);
  useEffect(() => {
    listeners.add(setUsage);
    void load(false);
    return () => {
      listeners.delete(setUsage);
    };
  }, []);
  const refresh = useCallback(() => load(true), []);
  return { usage, refresh };
}

/**
 * Resolves once usage has loaded (sharing the page's request). The usage
 * request issues the visitor cookie, so waiting for it keeps a first-time
 * visitor's other requests from minting a second id.
 */
export function practiceUsageReady(): Promise<void> {
  return load(false);
}

/** Re-read usage everywhere on the page (after signing out, say). */
export function refreshPracticeUsage(): Promise<void> {
  return load(true);
}

/**
 * The out-of-free-answers message in the interface language: the translated
 * freeLimitMessage(). Also the text to show for the API's FREE_LIMIT and
 * SIGN_IN_REQUIRED error codes.
 */
export function freeLimitText(i18n: Pick<ClientI18n, "t" | "plural">, signedIn: boolean): string {
  const { t, plural } = i18n;
  if (!signedIn) {
    return plural(t.site.limit.signedOut, FREE_PLAN.anonAnswers, {
      more: FREE_PLAN.answers - FREE_PLAN.anonAnswers,
    });
  }
  return plural(t.site.limit.signedIn[FREE_PLAN.period], FREE_PLAN.answers, {
    price: PRO_PRICES.monthly,
  });
}

/**
 * Why the learner can't start a practice right now, or null if they can.
 * Pass useI18n() for the interface language; without it the text is English.
 */
export function practiceBlockedReason(
  usage: PracticeUsage | null,
  i18n?: Pick<ClientI18n, "t" | "plural">,
): string | null {
  if (!usage || usage.remaining !== 0) return null;
  return i18n ? freeLimitText(i18n, usage.signedIn) : freeLimitMessage(usage.signedIn);
}

const linkCls =
  "font-medium text-accent-ink underline decoration-accent/40 underline-offset-2 hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm";

export default function UsageNotice({ usage }: { usage: PracticeUsage | null }) {
  const pathname = usePublicPathname();
  const { t, plural, rich } = useI18n();
  if (!usage || usage.pro || usage.limit === null || usage.remaining === null) return null;

  const out = usage.remaining === 0;
  const tags = {
    signin: (chunk: ReactNode) => (
      <Link prefetch={false} href={`/sign-in?next=${encodeURIComponent(pathname)}`} className={linkCls}>
        {chunk}
      </Link>
    ),
    pro: (chunk: ReactNode) => (
      <Link prefetch={false} href="/pricing" className={linkCls}>
        {chunk}
      </Link>
    ),
  };
  const vars = {
    remaining: usage.remaining,
    extra: usage.accountLimit - usage.limit,
    price: PRO_PRICES.monthly,
  };
  const n = usage.limit;
  const u = t.site.usage;

  const template = !usage.signedIn
    ? plural(out ? u.anonOut : u.anonLeft, n, vars)
    : plural(out ? u.out[usage.period] : u.left[usage.period], n, vars);
  const body = rich(template, tags);

  return (
    <p
      className={`mt-6 rounded-[var(--radius-sm)] border px-4 py-3 text-sm ${
        out ? "border-accent/40 bg-accent-soft text-ink-900" : "border-line bg-surface text-ink-700"
      }`}
    >
      {body}
    </p>
  );
}
