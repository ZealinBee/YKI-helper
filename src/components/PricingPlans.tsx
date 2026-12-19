"use client";

// Two Pro billing options (monthly / yearly). Signed-out visitors are sent to
// sign in first; subscribers get a "Manage subscription" button that opens the
// Stripe Customer Portal (change plan, update card, cancel, invoices).

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { btnPrimary, btnSecondary } from "@/components/ui";

type Interval = "monthly" | "yearly";

const PLANS: {
  interval: Interval;
  price: string;
  per: string;
  note: string;
  badge?: string;
}[] = [
  { interval: "monthly", price: "€3", per: "/ month", note: "Cancel any time." },
  {
    interval: "yearly",
    price: "€25",
    per: "/ year",
    note: "€2.08 a month — about 30% less than monthly.",
    badge: "Best value",
  },
];

const FEATURES = [
  "Unlimited AI-rated answers (free: 2 a day)",
  "YKI level, corrections and a model answer every time",
  "Practise every task type, as often as you like",
  "Progress statistics: mistake types, skills and levels per task type",
  "Full mock exams in the real test's format, with an overall level",
];

export default function PricingPlans({
  signedIn,
  isPro,
  currentInterval,
}: {
  signedIn: boolean;
  isPro: boolean;
  currentInterval: Interval | null;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<Interval | "portal" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function subscribe(interval: Interval) {
    if (!signedIn) {
      router.push(`/sign-in?next=${encodeURIComponent("/pricing")}`);
      return;
    }
    setPending(interval);
    setError(null);
    const { error } = await authClient.subscription.upgrade({
      plan: "pro",
      annual: interval === "yearly",
      // {CHECKOUT_SESSION_ID} is filled in by Stripe; AdConsent reports it to
      // Google Ads as a Pro purchase conversion.
      successUrl: "/speaking?upgraded=1&cs={CHECKOUT_SESSION_ID}",
      cancelUrl: "/pricing",
    });
    if (error) {
      setError(error.message ?? "Couldn't start checkout. Please try again.");
      setPending(null);
    }
    // On success the browser is redirected to Stripe Checkout.
  }

  async function manage() {
    setPending("portal");
    setError(null);
    const { error } = await authClient.subscription.billingPortal({ returnUrl: "/pricing" });
    if (error) {
      setError(error.message ?? "Couldn't open billing. Please try again.");
      setPending(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {PLANS.map((plan) => {
          const current = isPro && currentInterval === plan.interval;
          return (
            <section
              key={plan.interval}
              className={`glass-strong relative flex flex-col rounded-[var(--radius-lg)] p-6 sm:p-7 ${
                plan.badge ? "ring-2 ring-accent/60" : ""
              }`}
            >
              {plan.badge ? (
                <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">
                  {plan.badge}
                </span>
              ) : null}
              <h2 className="text-sm font-semibold tracking-wide text-ink-500 uppercase">
                Pro · {plan.interval === "monthly" ? "Monthly" : "Yearly"}
              </h2>
              <p className="mt-3 flex items-baseline gap-1.5">
                <span className="text-[40px] leading-none font-semibold tracking-[-0.02em] text-ink-900">
                  {plan.price}
                </span>
                <span className="text-[15px] text-ink-500">{plan.per}</span>
              </p>
              <p className="mt-2 text-sm text-ink-700">{plan.note}</p>

              <ul className="mt-6 flex flex-col gap-2.5 text-[15px] text-ink-700">
                {FEATURES.map((f) => (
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
                    {current ? "Current plan · Manage" : "Switch in billing settings"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => subscribe(plan.interval)}
                    disabled={pending !== null}
                    aria-busy={pending === plan.interval}
                    className={`${plan.badge ? btnPrimary : btnSecondary} w-full`}
                  >
                    {pending === plan.interval
                      ? "Opening checkout…"
                      : signedIn
                        ? `Get Pro ${plan.interval}`
                        : "Sign in to subscribe"}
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
        Prices include VAT. Payments are handled securely by Stripe.
      </p>
    </div>
  );
}
