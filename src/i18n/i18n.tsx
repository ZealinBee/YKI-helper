// The translation helpers, the same on the server and in client components:
//   const { t, fmt, plural, rich } = useI18n();       // client
//   const { t, fmt, plural, rich } = await getI18n(lang); // server
// `t` is the typed dictionary (t.common.categories.kerronta.name). Templates
// use {name} placeholders; rich() also maps <tag>…</tag> to React elements so
// translators can move links and emphasis anywhere in a sentence.

import { Fragment, type ReactNode } from "react";
import { intlLocale, textDirection, type Locale } from "./config";

/** Plural forms keyed by Intl.PluralRules category. `other` is required. */
export interface Plural {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

/**
 * Marks a plural entry in an English dictionary so the type allows every
 * category: other languages need few/many (ru, uk), zero/two (ar) and so on.
 * Use {n} for the number: pluralForms({ one: "{n} task", other: "{n} tasks" }).
 */
export function pluralForms(forms: Plural): Plural {
  return forms;
}

type Vars = Record<string, string | number>;

/** "{n} tasks" + { n: 3 } → "3 tasks". Unknown placeholders are left as is. */
export function fmt(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in vars ? String(vars[key]) : whole,
  );
}

const TOKEN = /<(\w+)>([\s\S]*?)<\/\1>|\{(\w+)\}/g;

/**
 * Template → React nodes. `<link>guide</link>` calls tags.link("guide");
 * `{x}` is replaced from `values` (which may be elements).
 */
export function rich(
  template: string,
  tags: Record<string, (chunk: ReactNode) => ReactNode> = {},
  values: Record<string, ReactNode> = {},
): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of template.matchAll(TOKEN)) {
    const start = m.index ?? 0;
    if (start > last) out.push(template.slice(last, start));
    if (m[1] !== undefined) {
      const render = tags[m[1]];
      const inner = rich(m[2], tags, values);
      out.push(<Fragment key={key++}>{render ? render(inner) : inner}</Fragment>);
    } else {
      const name = m[3];
      out.push(<Fragment key={key++}>{name in values ? values[name] : m[0]}</Fragment>);
    }
    last = start + m[0].length;
  }
  if (last < template.length) out.push(template.slice(last));
  return out.length === 1 ? out[0] : out;
}

export function createI18n<D>(locale: Locale, t: D) {
  const intl = intlLocale(locale);
  const rules = new Intl.PluralRules(intl);
  const numberFmt = new Intl.NumberFormat(intl);
  return {
    locale,
    /** The dictionary. */
    t,
    /** "ltr" or "rtl". */
    dir: textDirection(locale),
    /** BCP 47 tag for Intl.DateTimeFormat / NumberFormat. */
    intl,
    fmt,
    rich,
    /** Picks the plural form for n and fills {n} (plus any other vars). */
    plural(forms: Plural, n: number, vars?: Vars): string {
      const form = forms[rules.select(n) as keyof Plural] ?? forms.other;
      return fmt(form, { n: numberFmt.format(n), ...vars });
    },
    number(n: number, options?: Intl.NumberFormatOptions): string {
      return options ? new Intl.NumberFormat(intl, options).format(n) : numberFmt.format(n);
    },
  };
}
