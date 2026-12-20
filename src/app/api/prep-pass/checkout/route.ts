// Starts Stripe Checkout for a YKI Prep Pass (one-off payment, so MobilePay
// works). POST -> { url } to redirect to, or { error } with a 4xx/5xx status.

import { auth } from "@/lib/auth";
import { createPrepPassCheckout } from "@/lib/prep-pass";
import { billingEnabled } from "@/lib/stripe";

export async function POST(request: Request) {
  if (!billingEnabled) return Response.json({ error: "Billing isn't configured." }, { status: 503 });
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "Sign in first." }, { status: 401 });

  try {
    const url = await createPrepPassCheckout(session.user.id, new URL(request.url).origin);
    return Response.json({ url });
  } catch (err) {
    console.error("prep pass checkout failed", err);
    return Response.json({ error: "Couldn't start checkout. Please try again." }, { status: 500 });
  }
}
