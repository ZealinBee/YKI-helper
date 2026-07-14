"use client";

// Top-level tab switcher between the two practice modes. Shown on the hub pages
// ("/" conversation list and "/speaking" speaking practice) — not on focused
// views like an open chat. Uses the design system's segmented-control style.

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Keskustelu" },
  { href: "/speaking", label: "Puheharjoitus" },
] as const;

export default function TabNav() {
  const pathname = usePathname();

  return (
    <nav className="inline-flex rounded-full border border-line bg-surface/60 p-0.5 text-sm font-medium">
      {TABS.map((tab) => {
        const active =
          tab.href === "/"
            ? pathname === "/"
            : pathname.startsWith("/speaking");
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 transition-colors duration-[120ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              active
                ? "bg-accent text-white"
                : "text-ink-700 hover:text-ink-900"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
