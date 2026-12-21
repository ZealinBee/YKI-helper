"use client";

// Shown under a rated answer on the free plan. Signed out, it asks the
// learner to save the result to an account (the moment it means the most,
// and how we get an email to follow up with). After a couple of answers it
// also previews their own statistics, locked behind Pro.

import Link from "next/link";
import { useEffect, useState } from "react";
import StatsTeaser, { TEASER_MIN_SESSIONS } from "@/components/StatsTeaser";
import type { PracticeUsage } from "@/components/UsageNotice";
import { btnPrimary } from "@/components/ui";
import { useI18n } from "@/i18n/client";
import { countedInStats, listSessions } from "@/lib/recordings";
import { computeStats, type Stats } from "@/lib/stats";

export default function ResultUpsell({
  usage,
  userId,
  savedVersion,
}: {
  usage: PracticeUsage | null;
  userId: string | null;
  /** Bumped when a session finishes saving, so the preview includes it. */
  savedVersion: number;
}) {
  const [stats, setStats] = useState<Stats | null>(null);
  const { t, plural } = useI18n();
  const free = usage !== null && !usage.pro;

  useEffect(() => {
    if (!free) return;
    let live = true;
    listSessions(userId)
      .then((all) => {
        const sessions = countedInStats(all);
        if (live) setStats(sessions.length >= TEASER_MIN_SESSIONS ? computeStats(sessions) : null);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [free, userId, savedVersion]);

  if (!free) return null;
  const extra = usage.accountLimit - (usage.limit ?? 0);

  return (
    <div className="flex flex-col gap-6">
      {usage.signedIn ? null : (
        <section className="flex flex-col gap-5 rounded-lg border border-accent/30 bg-accent-soft/50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="label !text-accent">{t.site.upsell.label}</p>
            <p className="mt-2 text-[17px] font-medium text-ink-900">
              {t.site.upsell.title}
            </p>
            <p className="mt-1 max-w-[36rem] text-[15px] leading-relaxed text-ink-700">
              {extra > 0 ? plural(t.site.upsell.bodyExtra, extra) : t.site.upsell.body}
            </p>
          </div>
          <Link
            prefetch={false}
            href={`/sign-in?next=${encodeURIComponent("/speaking/history")}`}
            className={`${btnPrimary} shrink-0`}
          >
            {t.site.upsell.cta}
          </Link>
        </section>
      )}
      {stats ? <StatsTeaser stats={stats} /> : null}
    </div>
  );
}
