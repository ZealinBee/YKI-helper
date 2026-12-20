// Funnel events reported by the browser (see src/lib/funnel.ts). Only the
// steps that happen client-side are accepted, with a fixed set of props, so
// the endpoint can't be used to write arbitrary data.
//   POST { name: "pricing_view" }
//   POST { name: "checkout_start", interval: "monthly" | "yearly" | "pass" }

import { after } from "next/server";
import { CLIENT_EVENTS, trackEvent, type EventProps, type FunnelEventName } from "@/lib/funnel";
import { getPracticeSubject } from "@/lib/practice-access";

function cleanProps(name: FunnelEventName, body: Record<string, unknown>): EventProps | undefined {
  const interval = body.interval;
  if (name === "checkout_start" && (interval === "monthly" || interval === "yearly" || interval === "pass")) {
    return { interval };
  }
  return undefined;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const name = body?.name as FunnelEventName | undefined;
  if (!body || !name || !CLIENT_EVENTS.has(name)) {
    return Response.json({ error: "Unknown event." }, { status: 400 });
  }
  const subject = await getPracticeSubject(request);
  after(() => trackEvent(name, subject, cleanProps(name, body)));
  return new Response(null, { status: 204 });
}
