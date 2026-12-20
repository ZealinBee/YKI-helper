"use client";

// Client side of the translations. The root layout passes the current
// language's client dictionary down once; components read it with useI18n().

import { usePathname } from "next/navigation";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { isLocale, type Locale } from "./config";
import type { ClientDictionary } from "./dictionary";
import { createI18n } from "./i18n";

interface I18nValue {
  locale: Locale;
  dict: ClientDictionary;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  locale,
  dict,
  children,
}: I18nValue & { children: ReactNode }) {
  const value = useMemo(() => ({ locale, dict }), [locale, dict]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** const { t, fmt, plural, rich, locale, intl, dir } = useI18n(); */
export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n() must be used inside <I18nProvider>.");
  const { locale, dict } = ctx;
  return useMemo(() => createI18n(locale, dict), [locale, dict]);
}

export type ClientI18n = ReturnType<typeof useI18n>;

/**
 * usePathname() without the hidden language segment. Pages are prerendered
 * at /en/speaking etc. but shown at /speaking (src/proxy.ts), so the server
 * and the browser would otherwise disagree and break hydration.
 */
export function usePublicPathname(): string {
  const pathname = usePathname() ?? "/";
  const first = pathname.split("/")[1];
  if (!isLocale(first)) return pathname;
  return pathname.slice(first.length + 1) || "/";
}
