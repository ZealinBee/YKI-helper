"use client";

// Interface language picker. A native <select> does the work (it's the most
// usable control on phones and with screen readers); in the header it sits
// invisibly over a small globe + code button. Picking a language stores it in
// a cookie and reloads, so the proxy serves that language from then on.

import { useI18n } from "@/i18n/client";
import { LOCALE_COOKIE, LOCALE_NAMES, LOCALE_SHORT, LOCALES, isLocale } from "@/i18n/config";

function chooseLocale(value: string) {
  if (!isLocale(value)) return;
  document.cookie = `${LOCALE_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
  // A full reload rather than router.refresh(): every cached route in the
  // client router belongs to the old language.
  window.location.reload();
}

function Options() {
  return LOCALES.map((l) => (
    <option key={l} value={l} lang={l}>
      {LOCALE_NAMES[l]}
    </option>
  ));
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className={className}>
      <circle cx="10" cy="10" r="7.25" />
      <path d="M2.75 10h14.5M10 2.75c2 2.1 3 4.5 3 7.25s-1 5.15-3 7.25c-2-2.1-3-4.5-3-7.25s1-5.15 3-7.25Z" />
    </svg>
  );
}

/** Compact header control: globe + short code, select overlaid. */
export function HeaderLanguageSwitcher() {
  const { locale, t } = useI18n();
  return (
    <span className="relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-1.5 text-sm text-ink-500 transition-colors duration-150 hover:text-ink-900 focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 sm:h-10">
      <GlobeIcon className="h-[18px] w-[18px]" />
      <span aria-hidden="true" className="font-medium max-[399px]:hidden">
        {LOCALE_SHORT[locale]}
      </span>
      <select
        aria-label={t.common.language.choose}
        value={locale}
        onChange={(e) => chooseLocale(e.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
      >
        <Options />
      </select>
    </span>
  );
}

/** Footer control: labelled, visible select. */
export function FooterLanguageSwitcher() {
  const { locale, t } = useI18n();
  return (
    <label className="inline-flex items-center gap-2">
      <GlobeIcon className="h-4 w-4 shrink-0" />
      <span className="sr-only">{t.common.language.label}</span>
      {/* The browser's own select chrome (glossy arrow, uneven padding) is
          replaced with a flat hairline control and a small chevron. */}
      <span className="relative inline-flex">
        <select
          value={locale}
          onChange={(e) => chooseLocale(e.target.value)}
          className="h-8 cursor-pointer appearance-none rounded-md border border-line bg-surface py-0 pr-8 pl-2.5 text-sm text-ink-700 transition-colors duration-150 hover:border-ink-300 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rtl:pr-2.5 rtl:pl-8"
        >
          <Options />
        </select>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-500 rtl:right-auto rtl:left-2.5"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </span>
    </label>
  );
}
