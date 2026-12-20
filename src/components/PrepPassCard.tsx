"use client";

// The YKI Prep Pass offer under the subscription plans: Pro for a fixed number
// of days, paid once with card or MobilePay, no renewal. Like the plans, a
// signed-out click goes through sign-in and comes back with ?checkout=pass,
// which opens Checkout straight away. With a pass running, the card shows its
// end date; buying another adds its days after that date.

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { btnSecondary } from "@/components/ui";
import { PREP_PASS } from "@/lib/site";
import { trackClient } from "@/lib/track";
import { useI18n } from "@/i18n/client";

const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Helsinki",
};

export default function PrepPassCard({
  signedIn,
  subscribed,
  passEndsAt,
  autoCheckout,
}: {
  signedIn: boolean;
  /** Has an active Pro subscription: a pass would only overlap it. */
  subscribed: boolean;
  /** ISO end of the running pass, or null. */
  passEndsAt: string | null;
  /** Back from sign-in after choosing the pass: open checkout. */
  autoCheckout: boolean;
}) {
  const router = useRouter();
  const { t, plural, locale, intl } = useI18n();
  const copy = t.site.prepPass;
  const [pending, setPending] = useState(signedIn && !subscribed && autoCheckout);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    if (!signedIn) {
      setPending(true);
      router.push(`/sign-in?next=${encodeURIComponent("/pricing?checkout=pass")}`);
      return;
    }
    setPending(true);
    setError(null);
    trackClient("checkout_start", { interval: "pass" });
    try {
      const res = await fetch("/api/prep-pass/checkout", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error);
      window.location.assign(data.url);
    } catch (err) {
      // The server's error text is English; other languages get the translated fallback.
      setError(
        (locale === "en" && err instanceof Error && err.message) || t.site.pricing.checkoutError,
      );
      setPending(false);
    }
  }

  const resumed = useRef(false);
  useEffect(() => {
    if (resumed.current || !autoCheckout || !signedIn || subscribed) return;
    resumed.current = true;
    window.history.replaceState(null, "", "/pricing");
    void buy();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on arrival
  }, []);

  if (subscribed) return null;

  return (
    <section className="glass-strong flex flex-col gap-5 rounded-[var(--radius-lg)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
      <div>
        <h2 className="text-sm font-semibold tracking-wide text-ink-500 uppercase">
          {PREP_PASS.name}
        </h2>
        <p className="mt-2 flex items-baseline gap-1.5">
          <span className="text-[28px] leading-none font-semibold tracking-[-0.02em] text-ink-900">
            €{PREP_PASS.price}
          </span>
          <span className="text-[15px] text-ink-500">{plural(copy.once, PREP_PASS.days)}</span>
        </p>
        <p className="mt-2 max-w-[400px] text-sm text-ink-700">
          {passEndsAt
            ? plural(copy.runsUntil, PREP_PASS.days, {
                date: new Intl.DateTimeFormat(intl, DATE_OPTIONS).format(new Date(passEndsAt)),
              })
            : copy.pitch}
        </p>
        {error ? (
          <p role="alert" className="mt-2 text-sm text-danger">
            {error}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={buy}
        disabled={pending}
        aria-busy={pending}
        className={`${btnSecondary} w-full shrink-0 sm:w-auto`}
      >
        {pending ? t.site.pricing.openingCheckout : passEndsAt ? copy.buyAnother : copy.buy}
      </button>
    </section>
  );
}
