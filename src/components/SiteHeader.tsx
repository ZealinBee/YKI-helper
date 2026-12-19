"use client";

// Top bar: wordmark on the left, two text links on the right. Paper
// background with a hairline underneath; sticky so navigation is always near.

import Link from "next/link";
import { usePathname } from "next/navigation";
import AccountMenu from "@/components/AccountMenu";
import { LogoMark } from "@/components/Logo";
import { container } from "@/components/ui";

const NAV = [
  { href: "/speaking", label: "Practice" },
  // Hidden on phones, where the bar has no room; the footer links it too.
  { href: "/yki-speaking-test", label: "Guide", className: "max-sm:hidden" },
  // Phones reach it from the account menu and the history page.
  { href: "/mock-exam", label: "Mock exam", className: "max-sm:hidden" },
  { href: "/speaking/history", label: "History" },
  // Phones reach it from the account menu and the history page.
  { href: "/stats", label: "Stats", className: "max-sm:hidden" },
] as const;

// "Practice" covers the task-type hubs and task pages too, but not history.
function isActive(href: string, pathname: string) {
  if (href === "/speaking") {
    return pathname.startsWith("/speaking") && !pathname.startsWith("/speaking/history");
  }
  return pathname.startsWith(href);
}

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur-sm supports-[backdrop-filter]:bg-bg/85">
      <div className={`${container} flex h-16 items-center justify-between gap-4`}>
        <Link
          href="/speaking"
          className="flex shrink-0 items-center gap-2.5 rounded-sm sm:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
        >
          <LogoMark size={28} />
          {/* Phones get the short name (the tiniest only the mark) so the nav and
              Sign in fit on one line. */}
          <span className="whitespace-nowrap text-[15px] font-semibold tracking-[-0.01em] text-ink-900">
            <span className="max-[359px]:sr-only sm:hidden">YKI Speak</span>
            <span className="max-sm:hidden">YKI Speaking Practice</span>
          </span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-4 sm:gap-8">
          {NAV.map((item) => {
            const active = isActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`${"className" in item ? item.className : ""} relative py-5 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                  active
                    ? "font-medium text-ink-900 after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-ink-900"
                    : "text-ink-500 hover:text-ink-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <AccountMenu />
        </nav>
      </div>
    </header>
  );
}
