"use client";

import { useState } from "react";
import { signIn } from "@/lib/auth-client";
import { btnSecondary } from "@/components/ui";
import { useI18n } from "@/i18n/client";

type Provider = "google" | "github";

const PROVIDER_NAMES: Record<Provider, string> = {
  google: "Google",
  github: "GitHub",
};

function ProviderIcon({ provider }: { provider: Provider }) {
  if (provider === "google") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.57-5.17 3.57-8.81z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3.02c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11A12 12 0 0 0 12 24z" />
        <path fill="#FBBC05" d="M5.29 14.28a7.2 7.2 0 0 1 0-4.56V6.61H1.28a12 12 0 0 0 0 10.78l4.01-3.11z" />
        <path fill="#EA4335" d="M12 4.77c1.76 0 3.35.61 4.6 1.8l3.44-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.28 6.61l4.01 3.11C6.23 6.88 8.88 4.77 12 4.77z" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
    </svg>
  );
}

export default function SignInButtons({
  providers,
  callbackURL,
}: {
  providers: Record<Provider, boolean>;
  callbackURL: string;
}) {
  const [pending, setPending] = useState<Provider | null>(null);
  const { t, fmt, rich } = useI18n();
  const available = (Object.keys(providers) as Provider[]).filter((p) => providers[p]);

  if (available.length === 0) {
    return (
      <p className="rounded-[var(--radius-sm)] border border-line bg-surface px-4 py-3 text-sm text-ink-700">
        {rich(t.site.signIn.noProviders, {}, {
          id: <code className="font-mono">GOOGLE_CLIENT_ID</code>,
          secret: <code className="font-mono">GOOGLE_CLIENT_SECRET</code>,
          env: <code className="font-mono">.env</code>,
        })}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {available.map((provider) => (
        <button
          key={provider}
          type="button"
          disabled={pending !== null}
          aria-busy={pending === provider}
          onClick={async () => {
            setPending(provider);
            const { error } = await signIn.social({
              provider,
              callbackURL,
              errorCallbackURL: `/sign-in?error=1&next=${encodeURIComponent(callbackURL)}`,
            });
            // On success the browser is already navigating to the provider.
            if (error) setPending(null);
          }}
          className={`${btnSecondary} w-full`}
        >
          <ProviderIcon provider={provider} />
          {pending === provider
            ? t.site.signIn.redirecting
            : fmt(t.site.signIn.continueWith, { provider: PROVIDER_NAMES[provider] })}
        </button>
      ))}
    </div>
  );
}
