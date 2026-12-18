// Google Ads conversion tracking (browser only), gated on cookie consent.
//
// "Basic" Consent Mode v2: Google's tag (gtag.js) is not loaded at all until
// the visitor accepts ad cookies in the banner. Declining loads nothing.
//
// The one conversion is "Pro purchase" (value €3, set in Google Ads). It fires
// once, after Stripe Checkout returns to /speaking, with the Checkout Session
// ID as transaction_id so Google drops duplicates. If the visitor hasn't
// answered the banner yet, the conversion waits in sessionStorage and is sent
// once they accept.

export const GOOGLE_ADS_ID = "AW-17759014148";
const PRO_PURCHASE_SEND_TO = `${GOOGLE_ADS_ID}/Y9gTCIudsM8dEISalJRC`;

export type Consent = "granted" | "denied";

const CONSENT_KEY = "yki-ad-consent";
const PENDING_KEY = "yki-pending-conversion";
const SENT_KEY = "yki-sent-conversions";
/** Fired on window when the visitor answers the banner (or reopens it). */
export const CONSENT_EVENT = "yki-consent";
export const OPEN_CONSENT_EVENT = "yki-open-consent";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

function read(storage: () => Storage, key: string): string | null {
  try {
    return storage().getItem(key);
  } catch {
    return null;
  }
}

function write(storage: () => Storage, key: string, value: string | null) {
  try {
    if (value === null) storage().removeItem(key);
    else storage().setItem(key, value);
  } catch {
    // Private mode or blocked storage: the choice just isn't remembered.
  }
}

export function getConsent(): Consent | null {
  const v = read(() => localStorage, CONSENT_KEY);
  return v === "granted" || v === "denied" ? v : null;
}

export function setConsent(consent: Consent) {
  write(() => localStorage, CONSENT_KEY, consent);
  if (consent === "granted") {
    loadGoogleTag();
    flushPendingConversion();
  } else if (window.gtag) {
    // Already loaded this page view (they accepted, then changed their mind).
    window.gtag("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: consent }));
}

/** Loads gtag.js once. Only call after the visitor has granted consent. */
export function loadGoogleTag() {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });
  window.gtag("consent", "update", {
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  });
  window.gtag("js", new Date());
  window.gtag("config", GOOGLE_ADS_ID);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`;
  document.head.appendChild(script);
}

function alreadySent(transactionId: string): boolean {
  const sent = read(() => localStorage, SENT_KEY)?.split(",") ?? [];
  return sent.includes(transactionId);
}

function markSent(transactionId: string) {
  const sent = read(() => localStorage, SENT_KEY)?.split(",").filter(Boolean) ?? [];
  write(() => localStorage, SENT_KEY, [...sent, transactionId].slice(-20).join(","));
}

/** Records a Pro purchase, now or once the visitor accepts cookies. */
export function trackProPurchase(transactionId: string) {
  if (alreadySent(transactionId)) return;
  const consent = getConsent();
  if (consent === "denied") return;
  if (consent === null) {
    write(() => sessionStorage, PENDING_KEY, transactionId);
    return;
  }
  loadGoogleTag();
  window.gtag!("event", "conversion", {
    send_to: PRO_PURCHASE_SEND_TO,
    transaction_id: transactionId,
  });
  markSent(transactionId);
}

function flushPendingConversion() {
  const pending = read(() => sessionStorage, PENDING_KEY);
  if (!pending) return;
  write(() => sessionStorage, PENDING_KEY, null);
  trackProPurchase(pending);
}
