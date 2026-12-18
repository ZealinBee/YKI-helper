// Today's practice usage for the current visitor, signed in or not (drives the
// "X left today" UI). Also issues the anonymous visitor cookie on first visit.

import { getPracticeSubject } from "@/lib/practice-access";
import { getUsage } from "@/lib/usage";

export async function GET(request: Request) {
  const subject = await getPracticeSubject(request);
  return Response.json({ signedIn: subject.kind === "user", ...(await getUsage(subject)) });
}
