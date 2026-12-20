"use client";

// Cookie banner for Google Ads conversion tracking, plus the hand-off that
// reports a finished Pro checkout. Shown until the visitor accepts or
// declines; "Cookie settings" in the footer opens it again.

import Link from "next/link";
import { useEffect, useState } from "react";
import { btnPrimary, btnSecondary, container } from "@/components/ui";
import { useI18n } from "@/i18n/client";
import {
  OPEN_CONSENT_EVENT,
  getConsent,
  loadGoogleTag,
  setConsent,
  trackProPurchase,
} from "@/lib/google-ads";

/** After Stripe Checkout the browser lands on /speaking?upgraded=1&cs=cs_… */
async function reportCheckout() {
  const url = new URL(window.location.href);
  const cs = url.searchParams.get("cs");
  if (!cs) return;
  url.searchParams.delete("cs");
  url.searchParams.delete("upgraded");
  window.history.replaceState(null, "", url.pathname + url.search + url.hash);

  const res = await fetch(`/api/purchase-conversion?cs=${encodeURIComponent(cs)}`).catch(
    () => null,
  );
  const data = (await res?.json().catch(() => null)) as
    | { track: boolean; transactionId?: string }
    | null;
  if (data?.track && data.transactionId) trackProPurchase(data.transactionId);
}

export default function AdConsent() {
  const [open, setOpen] = useState(false);
  const { t, rich } = useI18n();

  useEffect(() => {
    const consent = getConsent();
    if (consent === "granted") loadGoogleTag();
    // Reading localStorage has to wait for the client, so this can't be the
    // initial state without a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (consent === null) setOpen(true);
    void reportCheckout();

    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!open) return null;

  function choose(consent: "granted" | "denied") {
    setConsent(consent);
    setOpen(false);
  }

  return (
    <div
      role="region"
      aria-label={t.site.consent.region}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface"
    >
      <div
        className={`${container} flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8`}
      >
        <p className="max-w-[68ch] text-[15px] leading-6 text-ink-700">
          {rich(t.site.consent.body, {
            link: (chunk) => (
              <Link href="/privacy#cookies" className="underline underline-offset-4 hover:text-ink-900">
                {chunk}
              </Link>
            ),
          })}
        </p>
        <div className="grid shrink-0 grid-cols-2 gap-3">
          <button type="button" onClick={() => choose("denied")} className={btnSecondary}>
            {t.site.consent.decline}
          </button>
          <button type="button" onClick={() => choose("granted")} className={btnPrimary}>
            {t.site.consent.accept}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Footer link that reopens the banner. */
export function CookieSettingsButton({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className={className}
    >
      {t.site.consent.settings}
    </button>
  );
}
