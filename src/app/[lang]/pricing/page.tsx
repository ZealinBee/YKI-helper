import type { Metadata } from "next";
import { headers } from "next/headers";
import PricingPlans, { type Interval } from "@/components/PricingPlans";
import PricingViewTracker from "@/components/PricingViewTracker";
import PrepPassCard from "@/components/PrepPassCard";
import { auth } from "@/lib/auth";
import { billingEnabled } from "@/lib/stripe";
import { getProSubscription } from "@/lib/subscription";
import { getActivePrepPass } from "@/lib/prep-pass";
import { container } from "@/components/ui";
import { getI18n } from "@/i18n/dictionary";
import { FREE_PLAN, FREE_SUMMARY, PREP_PASS, PRO_PRICES, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description: `Practise for the YKI speaking test with ${FREE_SUMMARY}, or go unlimited with Pro for €${PRO_PRICES.monthly} a month, €${PRO_PRICES.yearly} a year, or €${PREP_PASS.price} once for ${PREP_PASS.days} days.`,
  path: "/pricing",
});

function parseCheckout(value: string | string[] | undefined): Interval | null {
  const v = Array.isArray(value) ? value[0] : value;
  return v === "monthly" || v === "yearly" ? v : null;
}

export default async function PricingPage({ params, searchParams }: PageProps<"/[lang]/pricing">) {
  const { lang } = await params;
  const { t, plural, fmt, rich } = getI18n(lang);
  const copy = t.site.pricing;
  const checkoutParam = (await searchParams).checkout;
  const autoCheckout = parseCheckout(checkoutParam);
  const session = await auth.api.getSession({ headers: await headers() });
  const [sub, pass] =
    session && billingEnabled
      ? await Promise.all([
          getProSubscription(session.user.id),
          getActivePrepPass(session.user.id),
        ])
      : [null, null];

  return (
    <main className={`${container} flex-1 py-12 sm:py-20`}>
      <PricingViewTracker />
      <div className="mx-auto max-w-[760px]">
        <header className="animate-rise text-center">
          <h1 className="text-[31px] leading-10 font-semibold tracking-[-0.015em] text-ink-900 sm:text-[39px] sm:leading-[48px]">
            {copy.title}
          </h1>
          <p className="mx-auto mt-3 max-w-[520px] text-[17px] leading-7 text-ink-700">
            {copy.lead}
          </p>
          <p className="mx-auto mt-2 max-w-[520px] text-sm text-ink-500">
            {fmt(copy.freePlan, {
              summary: plural(t.site.free[FREE_PLAN.period], FREE_PLAN.answers),
              anon: FREE_PLAN.anonAnswers,
            })}
          </p>
        </header>

        <div className="mt-10">
          {billingEnabled ? (
            <PricingPlans
              signedIn={Boolean(session)}
              isPro={Boolean(sub)}
              currentInterval={
                sub ? (sub.billingInterval === "year" ? "yearly" : "monthly") : null
              }
              autoCheckout={autoCheckout}
            />
          ) : null}
          {billingEnabled ? (
            <div className="mt-4">
              <PrepPassCard
                signedIn={Boolean(session)}
                subscribed={Boolean(sub)}
                passEndsAt={pass ? pass.endsAt.toISOString() : null}
                autoCheckout={checkoutParam === "pass"}
              />
            </div>
          ) : (
            <p className="rounded-[var(--radius-sm)] border border-line bg-surface px-4 py-3 text-center text-sm text-ink-700">
              {rich(copy.billingMissing, {}, {
                key: <code className="font-mono">STRIPE_SECRET_KEY</code>,
                secret: <code className="font-mono">STRIPE_WEBHOOK_SECRET</code>,
                env: <code className="font-mono">.env</code>,
              })}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
