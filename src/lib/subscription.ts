// Server-side Pro lookups. Subscription rows are written by the Better Auth
// Stripe plugin from Stripe webhooks, and prep_pass rows by lib/prep-pass, so
// this reads local state only (no Stripe call).

import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { subscription } from "@/db/schema";
import { getActivePrepPass } from "@/lib/prep-pass";
import { PRO_PLAN } from "@/lib/stripe";

// Statuses that grant access. `past_due` keeps access while Stripe retries the
// card (Smart Retries); drop it here if you'd rather cut access immediately.
const ACCESS_STATUSES = ["active", "trialing", "past_due"];

export type ProSubscription = typeof subscription.$inferSelect;

/** The user's current Pro subscription, or null if they don't have one. */
export async function getProSubscription(userId: string): Promise<ProSubscription | null> {
  const [row] = await db
    .select()
    .from(subscription)
    .where(
      and(
        eq(subscription.referenceId, userId),
        eq(subscription.plan, PRO_PLAN),
        inArray(subscription.status, ACCESS_STATUSES),
      ),
    )
    .orderBy(desc(subscription.periodEnd))
    .limit(1);
  return row ?? null;
}

/** Pro through a subscription or a running YKI Prep Pass. */
export async function isPro(userId: string): Promise<boolean> {
  const [sub, pass] = await Promise.all([getProSubscription(userId), getActivePrepPass(userId)]);
  return sub !== null || pass !== null;
}
