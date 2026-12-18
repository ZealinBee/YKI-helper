import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LogoMark } from "@/components/Logo";
import SignInButtons from "@/components/SignInButtons";
import { auth, enabledProviders } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

// Only allow same-site relative paths as the post-sign-in destination.
function safeNext(value: string | string[] | undefined): string {
  const next = Array.isArray(value) ? value[0] : value;
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/speaking";
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { next, error } = await searchParams;
  const callbackURL = safeNext(next);

  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect(callbackURL);

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12 sm:py-20">
      <div className="glass-strong w-full max-w-[420px] animate-rise rounded-[var(--radius-xl)] p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <LogoMark size={48} className="drop-shadow-[0_6px_14px_rgba(224,122,75,0.35)]" />
          <h1 className="mt-5 text-[25px] leading-8 font-semibold tracking-[-0.01em] text-ink-900">
            Sign in to go unlimited
          </h1>
          <p className="mt-2 text-[15px] leading-6 text-ink-500">
            Use your existing account — no new password needed.
          </p>
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-6 rounded-[var(--radius-sm)] border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-ink-900"
          >
            Sign-in didn&rsquo;t complete. Please try again.
          </p>
        ) : null}

        <div className="mt-7">
          <SignInButtons providers={enabledProviders} callbackURL={callbackURL} />
        </div>
      </div>
    </main>
  );
}
