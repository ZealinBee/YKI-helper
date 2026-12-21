"use client";

// Top bar: wordmark on the left, text links, a Pro link for everyone who
// isn't subscribed, the language switcher and the account control on the
// right. Paper background with a hairline underneath; sticky so navigation is
// always near.

import Link from "next/link";
import AccountMenu from "@/components/AccountMenu";
import { HeaderLanguageSwitcher } from "@/components/LanguageSwitcher";
import { LogoMark } from "@/components/Logo";
import { usePracticeUsage } from "@/components/UsageNotice";
import { container } from "@/components/ui";
import { usePublicPathname, useI18n } from "@/i18n/client";

// Breakpoints leave room for the longest translations (Russian, Vietnamese)
// next to the language switcher and Sign in. `dynamic` marks pages rendered
// per request: prefetching them only fetches the shared layout the browser
// already has, yet costs a function call on every page view, so it's off.
const NAV = [
  { href: "/speaking", key: "practice" },
  // Hidden on phones and small tablets, where the bar has no room; the footer links it too.
  { href: "/yki-speaking-test", key: "guide", className: "max-md:hidden" },
  // Narrower screens reach it from the account menu and the history page.
  { href: "/mock-exam", key: "mockExam", className: "max-lg:hidden", dynamic: true },
  { href: "/speaking/history", key: "history" },
  // Narrower screens reach it from the account menu and the history page.
  { href: "/stats", key: "stats", className: "max-lg:hidden", dynamic: true },
] as const;

// "Practice" covers the task-type hubs and task pages too, but not history.
function isActive(href: string, pathname: string) {
  if (href === "/speaking") {
    return pathname.startsWith("/speaking") && !pathname.startsWith("/speaking/history");
  }
  return pathname.startsWith(href);
}

const linkBase =
  "relative py-5 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";
const activeCls =
  "font-medium text-ink-900 after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-ink-900";

export default function SiteHeader() {
  const pathname = usePublicPathname();
  const { t } = useI18n();
  // Subscribers don't need the Pro link; everyone else sees it once usage is
  // known (a signed-out visitor's usage loads just as fast).
  const { usage } = usePracticeUsage();
  const showPro = usage !== null && !usage.pro;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur-sm supports-[backdrop-filter]:bg-bg/85">
      <div className={`${container} flex h-16 items-center justify-between gap-2.5 min-[400px]:gap-3 sm:gap-4`}>
        <Link
          href="/speaking"
          className="flex shrink-0 items-center gap-2.5 rounded-sm sm:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
        >
          <LogoMark size={28} />
          {/* Phones and small tablets get the short name (narrow phones only
              the mark) so the nav, the Pro link, the language switcher and
              Sign in fit on one line. */}
          <span className="whitespace-nowrap text-[15px] font-semibold tracking-[-0.01em] text-ink-900">
            <span className="max-[499px]:sr-only md:hidden">YKI Speak</span>
            <span className="max-md:hidden">YKI Speaking Practice</span>
          </span>
        </Link>

        <nav
          aria-label={t.site.header.mainNav}
          className="flex items-center gap-2.5 min-[400px]:gap-3 sm:gap-6 xl:gap-8"
        >
          {NAV.map((item) => {
            const active = isActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={"dynamic" in item ? false : undefined}
                aria-current={active ? "page" : undefined}
                className={`${"className" in item ? item.className : ""} ${linkBase} ${
                  active ? activeCls : "text-ink-500 hover:text-ink-900"
                }`}
              >
                {t.site.header.nav[item.key]}
              </Link>
            );
          })}
          {showPro ? (
            <Link
              prefetch={false}
              href="/pricing"
              aria-current={pathname === "/pricing" ? "page" : undefined}
              className={`${linkBase} ${
                pathname === "/pricing" ? activeCls : "font-medium text-accent hover:text-ink-900"
              }`}
            >
              Pro
            </Link>
          ) : null}
          <HeaderLanguageSwitcher />
          <AccountMenu />
        </nav>
      </div>
    </header>
  );
}
