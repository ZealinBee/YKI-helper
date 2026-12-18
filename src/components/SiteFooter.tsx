import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { container } from "@/components/ui";
import { CookieSettingsButton } from "@/components/AdConsent";
import {
  CATEGORY_INFO,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  categoryPath,
} from "@/lib/speaking-tasks";

// Quiet footer: what the product is, links to every task type and the guide
// (so each hub is one click from any page), and the privacy note that matters
// most to learners (past sessions stay in their own browser).
const linkCls = "hover:text-ink-900 hover:underline underline-offset-4";

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className={`${container} grid gap-8 py-10 text-sm text-ink-500 sm:grid-cols-[1fr_auto_auto] sm:gap-16`}>
        <div className="space-y-3">
          <p className="flex items-center gap-2.5">
            <LogoMark size={18} />
            <span>
              <span className="text-ink-700">YKI Speaking Practice</span> — practice
              for the YKI intermediate speaking test.
            </span>
          </p>
          <p>Recordings stay in this browser. Sign in to keep your feedback on any device.</p>
        </div>
        <nav aria-label="Task types">
          <p className="font-medium text-ink-700">Task types</p>
          <ul className="mt-3 space-y-2">
            {CATEGORY_ORDER.map((c) => (
              <li key={c}>
                <Link href={categoryPath(c)} className={linkCls}>
                  <span lang="fi">{CATEGORY_LABELS[c]}</span> · {CATEGORY_INFO[c].en}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="More">
          <p className="font-medium text-ink-700">More</p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link href="/yki-speaking-test" className={linkCls}>
                YKI speaking test guide
              </Link>
            </li>
            <li>
              <Link href="/pricing" className={linkCls}>
                Pricing
              </Link>
            </li>
            <li>
              <Link href="/privacy" className={linkCls}>
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/tos" className={linkCls}>
                Terms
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
