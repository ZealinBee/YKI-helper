// Stripe billing via the Better Auth Stripe plugin. The plugin owns the
// `subscription` table, creates a Stripe Customer per user, starts Checkout,
// opens the Customer Portal and processes webhooks at /api/auth/stripe/webhook.
//
// Prices are resolved by lookup key, so the same code works against test and
// live mode without any price IDs in env vars.

import { stripe as stripePlugin } from "@better-auth/stripe";
import Stripe from "stripe";

export const PRO_PLAN = "pro";
export const PRICE_LOOKUP_KEYS = {
  monthly: "yki_pro_monthly", // €3 / month
  yearly: "yki_pro_yearly", // €25 / year
} as const;

const secretKey = process.env.STRIPE_SECRET_KEY;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export const billingEnabled = Boolean(secretKey && webhookSecret);

export const stripeClient = secretKey ? new Stripe(secretKey) : null;

function randomLetters(n: number) {
  return Array.from({ length: n }, () =>
    String.fromCharCode(97 + Math.floor(Math.random() * 26)),
  ).join("");
}
// Tags Checkout Sessions so this flow can be told apart in the Dashboard.
const INTEGRATION_IDENTIFIER = `yki_pro_checkout_${randomLetters(8)}`;

/** Better Auth plugin, or null when Stripe keys are missing (billing off). */
export function stripeAuthPlugin() {
  if (!stripeClient || !webhookSecret) return null;
  return stripePlugin({
    stripeClient,
    stripeWebhookSecret: webhookSecret,
    createCustomerOnSignUp: true,
    // The plugin only handles subscription-mode checkouts; one-off YKI Prep
    // Pass payments (payment mode) are granted here.
    onEvent: async (event) => {
      if (event.type !== "checkout.session.completed") return;
      // Imported lazily: prep-pass imports this module.
      const { grantPrepPass } = await import("@/lib/prep-pass");
      await grantPrepPass(event.data.object);
    },
    subscription: {
      enabled: true,
      plans: [
        {
          name: PRO_PLAN,
          lookupKey: PRICE_LOOKUP_KEYS.monthly,
          annualDiscountLookupKey: PRICE_LOOKUP_KEYS.yearly,
        },
      ],
      getCheckoutSessionParams: () => ({
        params: {
          allow_promotion_codes: true,
          // A 100%-off code (e.g. LENAPOWER) shouldn't demand a card.
          payment_method_collection: "if_required",
          billing_address_collection: "auto",
          integration_identifier: INTEGRATION_IDENTIFIER,
        },
      }),
    },
  });
}
