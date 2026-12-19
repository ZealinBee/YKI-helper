"use client";

// Header account control: a "Sign in" link when signed out, or an avatar that
// opens a small menu with the user's name and a sign-out action.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut, useSession } from "@/lib/auth-client";

function initials(name: string | undefined, email: string): string {
  const source = name?.trim() || email;
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function AccountMenu() {
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (isPending) {
    return <span className="h-9 w-9 shrink-0 rounded-full bg-bg-subtle sm:h-10 sm:w-10" aria-hidden="true" />;
  }

  if (!session) {
    if (pathname === "/sign-in") return null;
    return (
      <Link
        href={`/sign-in?next=${encodeURIComponent(pathname)}`}
        className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full bg-accent px-3.5 text-sm sm:h-10 sm:px-4 font-medium text-white shadow-[0_8px_20px_-10px_rgba(224,122,75,0.7)] transition-colors duration-150 ease-out hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        Sign in
      </Link>
    );
  }

  const { user } = session;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border sm:h-10 sm:w-10 border-line bg-accent-soft text-sm font-semibold text-accent-ink transition-shadow duration-150 ease-out hover:shadow-[0_0_0_3px_var(--color-accent-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote OAuth avatar
          <img src={user.image} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          initials(user.name, user.email)
        )}
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2.5rem)] animate-rise rounded-[var(--radius-md)] border border-line bg-surface p-2 shadow-[0_12px_32px_-12px_rgba(60,50,38,0.25)]"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-ink-900">{user.name || "Signed in"}</p>
            <p className="truncate text-xs text-ink-500">{user.email}</p>
          </div>
          <div className="my-1 h-px bg-line" />
          <Link
            href="/stats"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex h-10 w-full items-center rounded-[var(--radius-sm)] px-3 text-left text-sm font-medium text-ink-700 transition-colors duration-150 ease-out hover:bg-bg-subtle hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Statistics
          </Link>
          <Link
            href="/mock-exam"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex h-10 w-full items-center rounded-[var(--radius-sm)] px-3 text-left text-sm font-medium text-ink-700 transition-colors duration-150 ease-out hover:bg-bg-subtle hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Mock exam
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={async () => {
              setOpen(false);
              await signOut();
              router.refresh();
            }}
            className="flex h-10 w-full items-center rounded-[var(--radius-sm)] px-3 text-left text-sm font-medium text-ink-700 transition-colors duration-150 ease-out hover:bg-bg-subtle hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}
