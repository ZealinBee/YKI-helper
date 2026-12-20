// Interface languages. URLs carry no language: the choice lives in a cookie
// (or, before anyone picks, the browser's Accept-Language), and src/proxy.ts
// rewrites each page request to the hidden /[lang] route segment. So every
// language is still a static page, and search engines (which send no cookie)
// keep seeing the English site at the same URLs.
//
// Exam content (tasks, transcripts, AI feedback) stays Finnish in every
// language; only the chrome around it is translated.

export const LOCALES = ["en", "fi", "ru", "uk", "et", "ar", "fa", "so", "zh", "vi"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** Cookie holding the chosen interface language. */
export const LOCALE_COOKIE = "yki_lang";

/** Each language's name in that language, for the switcher. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  fi: "Suomi (selkokieli)",
  ru: "Русский",
  uk: "Українська",
  et: "Eesti",
  ar: "العربية",
  fa: "فارسی",
  so: "Soomaali",
  zh: "中文",
  vi: "Tiếng Việt",
};

/** Short code shown on the header button. */
export const LOCALE_SHORT: Record<Locale, string> = {
  en: "EN",
  fi: "FI",
  ru: "RU",
  uk: "UK",
  et: "ET",
  ar: "AR",
  fa: "FA",
  so: "SO",
  zh: "中文",
  vi: "VI",
};

const RTL_LOCALES: ReadonlySet<Locale> = new Set(["ar", "fa"]);

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function textDirection(locale: Locale): "ltr" | "rtl" {
  return RTL_LOCALES.has(locale) ? "rtl" : "ltr";
}

/**
 * BCP 47 tag for Intl number/date formatting. Arabic and Persian keep Latin
 * digits so counts match the timers, levels ("4 / 6") and scores elsewhere.
 */
export function intlLocale(locale: Locale): string {
  if (locale === "en") return "en-GB";
  if (locale === "zh") return "zh-CN";
  if (locale === "ar") return "ar-u-nu-latn";
  if (locale === "fa") return "fa-IR-u-nu-latn";
  return locale;
}

/**
 * Best supported language from an Accept-Language header, or the default.
 * "uk-UA,uk;q=0.9,en;q=0.8" → "uk". Region subtags are ignored, and "nb"/"no"
 * etc. fall through to the next preference.
 */
export function matchLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE;
  const prefs = acceptLanguage
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      const weight = q ? Number.parseFloat(q.trim().slice(2)) : 1;
      return { tag: tag.trim().toLowerCase(), weight: Number.isFinite(weight) ? weight : 0, index };
    })
    .filter((p) => p.tag && p.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);

  for (const { tag } of prefs) {
    const base = tag.split("-")[0];
    if (isLocale(base)) return base;
    // Persian is sometimes sent as "pes"; Ukrainian occasionally as "ua".
    if (base === "pes") return "fa";
    if (base === "ua") return "uk";
  }
  return DEFAULT_LOCALE;
}
