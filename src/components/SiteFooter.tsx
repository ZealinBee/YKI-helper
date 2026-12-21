import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { container } from "@/components/ui";
import { CookieSettingsButton } from "@/components/AdConsent";
import { FooterLanguageSwitcher } from "@/components/LanguageSwitcher";
import { CATEGORY_LABELS, CATEGORY_ORDER, categoryPath } from "@/lib/speaking-tasks";
import { getI18n } from "@/i18n/dictionary";

// Quiet footer: what the product is, links to every task type and the guide
// (so each hub is one click from any page), and the privacy note that matters
// most to learners (past sessions stay in their own browser).
const linkCls = "hover:text-ink-900 hover:underline underline-offset-4";

export default function SiteFooter({ lang }: { lang: string }) {
  const { t, rich, locale } = getI18n(lang);
  const f = t.site.footer;
  return (
    <footer className="mt-auto border-t border-line">
      <div className={`${container} grid gap-8 py-10 text-sm text-ink-500 sm:grid-cols-[1fr_auto_auto] sm:gap-16`}>
        <div className="space-y-3">
          <p className="flex items-center gap-2.5">
            <LogoMark size={18} />
            <span>
              {rich(f.tagline, {}, { name: <span className="text-ink-700">YKI Speaking Practice</span> })}
            </span>
          </p>
          <p>{f.privacyNote}</p>
          <FooterLanguageSwitcher />
        </div>
        <nav aria-label={f.taskTypes}>
          <p className="font-medium text-ink-700">{f.taskTypes}</p>
          <ul className="mt-3 space-y-2">
            {CATEGORY_ORDER.map((c) => (
              <li key={c}>
                <Link href={categoryPath(c)} className={linkCls}>
                  <span lang="fi">{CATEGORY_LABELS[c]}</span>
                  {locale === "fi" ? null : <> · {t.common.categories[c].name}</>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={f.more}>
          <p className="font-medium text-ink-700">{f.more}</p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link href="/yki-speaking-test" className={linkCls}>
                {f.guide}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/pricing" className={linkCls}>
                {f.pricing}
              </Link>
            </li>
            <li>
              <Link href="/privacy" className={linkCls}>
                {f.privacy}
              </Link>
            </li>
            <li>
              <Link href="/tos" className={linkCls}>
                {f.terms}
              </Link>
            </li>
            <li>
              <CookieSettingsButton className={`${linkCls} cursor-pointer`} />
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
