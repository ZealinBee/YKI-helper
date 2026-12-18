import type { Metadata } from "next";
import { headers } from "next/headers";
import PricingPlans from "@/components/PricingPlans";
import { auth } from "@/lib/auth";
import { billingEnabled } from "@/lib/stripe";
import { getProSubscription } from "@/lib/subscription";
import { container } from "@/components/ui";
import { FREE_DAILY_LIMIT, PRO_PRICES, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description: `Practise for the YKI speaking test with ${FREE_DAILY_LIMIT} free AI-rated answers a day, or go unlimited with Pro for €${PRO_PRICES.monthly} a month or €${PRO_PRICES.yearly} a year.`,
  path: "/pricing",
});

export default async function PricingPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const sub = session && billingEnabled ? await getProSubscription(session.user.id) : null;

  return (
    <main className={`${container} flex-1 py-12 sm:py-20`}>
      <div className="mx-auto max-w-[760px]">
        <header className="animate-rise text-center">
          <h1 className="text-[31px] leading-10 font-semibold tracking-[-0.015em] text-ink-900 sm:text-[39px] sm:leading-[48px]">
            Practise for YKI with Pro
          </h1>
          <p className="mx-auto mt-3 max-w-[520px] text-[17px] leading-7 text-ink-700">
            One plan, two ways to pay. Same features either way.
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
            />
          ) : (
            <p className="rounded-[var(--radius-sm)] border border-line bg-surface px-4 py-3 text-center text-sm text-ink-700">
              Billing isn&rsquo;t configured yet. Add <code className="font-mono">STRIPE_SECRET_KEY</code> and{" "}
              <code className="font-mono">STRIPE_WEBHOOK_SECRET</code> to <code className="font-mono">.env</code>.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
