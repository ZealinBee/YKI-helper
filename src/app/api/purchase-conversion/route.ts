// Confirms a finished Stripe Checkout before the browser reports it to Google
// Ads as a "Pro purchase" conversion. The session must belong to the signed-in
// user, be complete, and have charged something (a 100%-off code such as
// LENAPOWER isn't a paid conversion).
//   GET ?cs=cs_... -> { track: true, transactionId } | { track: false }

import { auth } from "@/lib/auth";
import { stripeClient } from "@/lib/stripe";

// A fresh Response each time: a body can only be read once.
const no = () => Response.json({ track: false });

export async function GET(request: Request) {
  const cs = new URL(request.url).searchParams.get("cs");
  if (!cs || !/^cs_[A-Za-z0-9_]+$/.test(cs) || !stripeClient) return no();

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return no();

  const checkout = await stripeClient.checkout.sessions.retrieve(cs).catch(() => null);
  if (
    !checkout ||
    checkout.client_reference_id !== session.user.id ||
    checkout.status !== "complete" ||
    !checkout.amount_total
  ) {
    return no();
  }
  return Response.json({ track: true, transactionId: checkout.id });
}
