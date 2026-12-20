// Browser side of the funnel events (src/lib/funnel.ts). Fire-and-forget:
// `keepalive` lets the request finish even when the page is navigating away
// (as it does right after "Get Pro" sends the visitor to Stripe).

export function trackClient(name: "pricing_view" | "checkout_start", props: Record<string, string> = {}) {
  try {
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, ...props }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Tracking must never get in the way.
  }
}
