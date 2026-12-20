"use client";

// Two Pro billing options (monthly / yearly). The subscription belongs to an
// account, so a signed-out visitor's click goes through sign-in and comes
// back here with ?checkout=<interval>, which opens Stripe Checkout straight
// away: one click from "Get Pro" to paying. Subscribers get a "Manage
// subscription" button that opens the Stripe Customer Portal (change plan,
// update card, cancel, invoices).

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { btnPrimary, btnSecondary } from "@/components/ui";
import { FREE_PLAN, PRO_PRICES } from "@/lib/site";
import { trackClient } from "@/lib/track";
import { useI18n } from "@/i18n/client";

export type Interval = "monthly" | "yearly";

// The copy for each plan is in t.site.pricing[interval].
const PLANS: { interval: Interval; price: string; badge?: boolean }[] = [
  { interval: "monthly", price: "€3" },
  { interval: "yearly", price: "€25", badge: true },
];

export default function PricingPlans({
  signedIn,
  isPro,
  currentInterval,
  autoCheckout,
}: {
  signedIn: boolean;
  isPro: boolean;
  currentInterval: Interval | null;
  /** Set when returning from sign-in after choosing a plan: open checkout. */
  autoCheckout: Interval | null;
}) {
  const router = useRouter();
  const { t, fmt, locale, number } = useI18n();
  const copy = t.site.pricing;
  const features = [
    fmt(copy.featureUnlimited[FREE_PLAN.period], { n: FREE_PLAN.answers }),
    ...copy.features,
  ];
  // The server's error text is English; other languages get the translated fallback.
  const serverError = (message: string | undefined, fallback: string) =>
    (locale === "en" ? message : undefined) ?? fallback;
  const [pending, setPending] = useState<Interval | "portal" | null>(
    signedIn && !isPro ? autoCheckout : null,
  );
  const [error, setError] = useState<string | null>(null);

  async function subscribe(interval: Interval) {
    if (!signedIn) {
      setPending(interval);
      router.push(`/sign-in?next=${encodeURIComponent(`/pricing?checkout=${interval}`)}`);
      return;
    }
    setPending(interval);
    setError(null);
    trackClient("checkout_start", { interval });
    const { error } = await authClient.subscription.upgrade({
      plan: "pro",
      annual: interval === "yearly",
      // {CHECKOUT_SESSION_ID} is filled in by Stripe; AdConsent reports it to
      // Google Ads as a Pro purchase conversion.
      successUrl: "/speaking?upgraded=1&cs={CHECKOUT_SESSION_ID}",
      cancelUrl: "/pricing",
    });
    if (error) {
      setError(serverError(error.message, copy.checkoutError));
      setPending(null);
    }
    // On success the browser is redirected to Stripe Checkout.
  }

  // Back from sign-in with a plan chosen: continue to checkout once.
  const resumed = useRef(false);
  useEffect(() => {
    if (resumed.current || !autoCheckout || !signedIn || isPro) return;
    resumed.current = true;
    // Drop the parameter so going back from Stripe doesn't loop into checkout.
    window.history.replaceState(null, "", "/pricing");
    void subscribe(autoCheckout);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on arrival
  }, []);

  async function manage() {
    setPending("portal");
    setError(null);
    const { error } = await authClient.subscription.billingPortal({ returnUrl: "/pricing" });
    if (error) {
      setError(serverError(error.message, copy.billingError));
      setPending(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {PLANS.map((plan) => {
          const current = isPro && currentInterval === plan.interval;
          const planCopy = copy[plan.interval];
          const note =
            plan.interval === "yearly"
              ? fmt(copy.yearly.note, {
                  price: number(PRO_PRICES.yearly / 12, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }),
                })
              : copy.monthly.note;
          return (
            <section
              key={plan.interval}
              className={`glass-strong relative flex flex-col rounded-[var(--radius-lg)] p-6 sm:p-7 ${
                plan.badge ? "ring-2 ring-accent/60" : ""
              }`}
            >
              {plan.badge ? (
                <span className="absolute -top-3 start-6 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">
                  {copy.yearly.badge}
                </span>
              ) : null}
              <h2 className="text-sm font-semibold tracking-wide text-ink-500 uppercase">
                {planCopy.title}
              </h2>
              <p className="mt-3 flex items-baseline gap-1.5">
                <span className="text-[40px] leading-none font-semibold tracking-[-0.02em] text-ink-900">
                  {plan.price}
                </span>
                <span className="text-[15px] text-ink-500">{planCopy.per}</span>
              </p>
              <p className="mt-2 text-sm text-ink-700">{note}</p>

              <ul className="mt-6 flex flex-col gap-2.5 text-[15px] text-ink-700">
                {features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="mt-0.5 shrink-0 text-success"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-7 pt-1">
                {isPro ? (
                  <button
                    type="button"
                    onClick={manage}
                    disabled={pending !== null}
                    aria-busy={pending === "portal"}
                    className={`${btnSecondary} w-full`}
                  >
                    {current ? copy.currentManage : copy.switchInBilling}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => subscribe(plan.interval)}
                    disabled={pending !== null}
                    aria-busy={pending === plan.interval}
                    className={`${plan.badge ? btnPrimary : btnSecondary} w-full`}
                  >
                    {pending === plan.interval ? copy.openingCheckout : planCopy.cta}
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-[var(--radius-sm)] border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-ink-900"
        >
          {error}
        </p>
      ) : null}

      <p className="text-center text-sm text-ink-500">
        {signedIn ? copy.footSignedIn : copy.footSignedOut}
      </p>
    </div>
  );
}
