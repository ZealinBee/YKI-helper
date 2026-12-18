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
  { href: "/speaking/history", label: "History" },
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
      <div className={`${container} flex h-16 items-center justify-between gap-6`}>
        <Link
          href="/speaking"
          className="flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg"
        >
          <LogoMark size={28} />
          <span className="whitespace-nowrap text-[15px] font-semibold tracking-[-0.01em] text-ink-900">
            YKI Speaking Practice
          </span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-6 sm:gap-8">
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
