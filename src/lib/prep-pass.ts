// YKI Prep Pass: Pro for a fixed number of days, paid once. It uses Stripe
// Checkout in payment mode (not a subscription), so wallets that can't do
// recurring payments, such as MobilePay, work. Which payment methods show up is
// set in the Stripe Dashboard (Settings → Payment methods), not here.
//
// A pass is granted from the paid Checkout Session, both by the webhook
// (checkout.session.completed, via the Better Auth Stripe plugin's onEvent)
// and by the success redirect, whichever comes first. The unique session id
// keeps that idempotent.

import { and, desc, eq, gt } from "drizzle-orm";
import type Stripe from "stripe";
import { db } from "@/db";
import { prepPass, user } from "@/db/schema";
import { stripeClient } from "@/lib/stripe";
import { PREP_PASS } from "@/lib/site";

export const PREP_PASS_LOOKUP_KEY = "yki_prep_pass_45d";
/** Tags our Checkout Sessions, so other payment-mode sessions are ignored. */
const PRODUCT_TAG = "prep_pass";

export type PrepPass = typeof prepPass.$inferSelect;

/** The pass that covers the latest date for this user, if any is still running. */
export async function getActivePrepPass(userId: string): Promise<PrepPass | null> {
  const [row] = await db
    .select()
    .from(prepPass)
    .where(and(eq(prepPass.userId, userId), gt(prepPass.endsAt, new Date())))
    .orderBy(desc(prepPass.endsAt))
    .limit(1);
  // A stacked pass that hasn't started still means Pro now: passes are
  // contiguous, so the one with the latest end is only future-dated when an
  // earlier one is running.
  return row ?? null;
}

/** Starts a Checkout Session for one pass and returns its URL. */
export async function createPrepPassCheckout(
  userId: string,
  origin: string,
): Promise<string> {
  if (!stripeClient) throw new Error("Billing is not configured.");

  const prices = await stripeClient.prices.list({
    lookup_keys: [PREP_PASS_LOOKUP_KEY],
    active: true,
    limit: 1,
  });
  const price = prices.data[0];
  if (!price) throw new Error(`No active Stripe price with lookup key ${PREP_PASS_LOOKUP_KEY}.`);

  const [row] = await db
    .select({ email: user.email, stripeCustomerId: user.stripeCustomerId })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  if (!row) throw new Error("User not found.");

  const metadata = { product: PRODUCT_TAG, userId, days: String(PREP_PASS.days) };
  const session = await stripeClient.checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: price.id, quantity: 1 }],
    client_reference_id: userId,
    ...(row.stripeCustomerId
      ? { customer: row.stripeCustomerId }
      : { customer_email: row.email, customer_creation: "always" as const }),
    metadata,
    payment_intent_data: { metadata, description: `${PREP_PASS.name} (${PREP_PASS.days} days)` },
    billing_address_collection: "auto",
    // The confirm route grants the pass straight away, then sends the learner
    // on to /speaking?upgraded=1&cs=…, which reports the Ads conversion.
    success_url: `${origin}/api/prep-pass/confirm?cs={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pricing`,
  });
  if (!session.url) throw new Error("Stripe did not return a Checkout URL.");
  return session.url;
}

/**
 * Grants the pass bought in this Checkout Session, once. Returns the pass, or
 * null when the session isn't a paid Prep Pass checkout.
 */
export async function grantPrepPass(session: Stripe.Checkout.Session): Promise<PrepPass | null> {
  if (
    session.mode !== "payment" ||
    session.metadata?.product !== PRODUCT_TAG ||
    session.status !== "complete" ||
    (session.payment_status !== "paid" && session.payment_status !== "no_payment_required")
  ) {
    return null;
  }
  const userId = session.client_reference_id ?? session.metadata.userId;
  if (!userId) return null;

  const [existing] = await db
    .select()
    .from(prepPass)
    .where(eq(prepPass.stripeCheckoutSessionId, session.id))
    .limit(1);
  if (existing) return existing;

  const days = Number(session.metadata.days) || PREP_PASS.days;
  const current = await getActivePrepPass(userId);
  const startsAt = current ? current.endsAt : new Date();
  const endsAt = new Date(startsAt.getTime() + days * 24 * 60 * 60 * 1000);

  const [inserted] = await db
    .insert(prepPass)
    .values({
      id: crypto.randomUUID(),
      userId,
      stripeCheckoutSessionId: session.id,
      days,
      amountTotal: session.amount_total ?? 0,
      currency: session.currency ?? "eur",
      startsAt,
      endsAt,
    })
    .onConflictDoNothing({ target: prepPass.stripeCheckoutSessionId })
    .returning();
  if (inserted) return inserted;

  // Lost a race with the other grant path: return the row it wrote.
  const [row] = await db
    .select()
    .from(prepPass)
    .where(eq(prepPass.stripeCheckoutSessionId, session.id))
    .limit(1);
  return row ?? null;
}
