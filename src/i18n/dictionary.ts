// Assembles each language's dictionary from the namespace folders in
// ./messages. Server-side only: client components get their slice through
// <I18nProvider> (see client.tsx), so the other languages never ship to the
// browser.

import { DEFAULT_LOCALE, isLocale, type Locale } from "./config";
import { createI18n } from "./i18n";
import common from "./messages/common";
import feedback from "./messages/feedback";
import guides from "./messages/guides";
import mockExam from "./messages/mockExam";
import practice from "./messages/practice";
import site from "./messages/site";
import stats from "./messages/stats";

const NAMESPACES = { common, site, practice, feedback, mockExam, stats, guides };

type Namespaces = typeof NAMESPACES;

export type Dictionary = { [K in keyof Namespaces]: Namespaces[K]["en"] };

/** Namespaces client components can read. `guides` is long-form, server-rendered copy. */
const CLIENT_NAMESPACES = ["common", "site", "practice", "feedback", "mockExam", "stats"] as const;

export type ClientDictionary = Pick<Dictionary, (typeof CLIENT_NAMESPACES)[number]>;

export function getDictionary(locale: Locale): Dictionary {
  const dict = {} as Record<string, unknown>;
  for (const [name, messages] of Object.entries(NAMESPACES)) dict[name] = messages[locale];
  return dict as Dictionary;
}

export function getClientDictionary(locale: Locale): ClientDictionary {
  const dict = {} as Record<string, unknown>;
  for (const name of CLIENT_NAMESPACES) dict[name] = NAMESPACES[name][locale];
  return dict as ClientDictionary;
}

/** Narrows the [lang] route param; the layout already 404s anything else. */
export function toLocale(lang: string): Locale {
  return isLocale(lang) ? lang : DEFAULT_LOCALE;
}

/**
 * Translation helpers for a server component or page:
 *   const { t, fmt, plural, rich } = getI18n(lang);
 */
export function getI18n(lang: string) {
  const locale = toLocale(lang);
  return createI18n(locale, getDictionary(locale));
}

export type ServerI18n = ReturnType<typeof getI18n>;
