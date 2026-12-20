// Stripe Checkout's success URL for a YKI Prep Pass. Grants the pass right
// away (the webhook does the same; whichever is first wins), then sends the
// learner to /speaking?upgraded=1&cs=…, where AdConsent reports the purchase.
//   GET ?cs=cs_... -> 303 redirect

import { auth } from "@/lib/auth";
import { grantPrepPass } from "@/lib/prep-pass";
import { stripeClient } from "@/lib/stripe";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const cs = url.searchParams.get("cs");
  const to = (path: string) => Response.redirect(new URL(path, url.origin), 303);
  if (!cs || !/^cs_[A-Za-z0-9_]+$/.test(cs) || !stripeClient) return to("/pricing");

  const session = await auth.api.getSession({ headers: request.headers });
  const checkout = await stripeClient.checkout.sessions.retrieve(cs).catch(() => null);
  if (!session || !checkout || checkout.client_reference_id !== session.user.id) {
    // Not this user's checkout (or signed out): the webhook still grants it.
    return to("/pricing");
  }

  const pass = await grantPrepPass(checkout).catch((err) => {
    console.error("prep pass grant failed", err);
    return null;
  });
  return to(pass ? `/speaking?upgraded=1&cs=${encodeURIComponent(cs)}` : "/pricing");
}
