// Shared control class strings so every page uses the same sizes, radii, focus
// rings and motion. Flat, quiet, precise: no shadows, no scale effects.

const base =
  "inline-flex items-center justify-center gap-2 rounded-md text-[15px] font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-50 select-none";

/** Main call to action: solid ink. */
export const btnPrimary = `${base} h-11 px-5 bg-ink-900 text-white hover:bg-black`;

/** Secondary: white with a hairline. */
export const btnSecondary = `${base} h-11 px-5 border border-line bg-surface text-ink-900 hover:border-ink-300`;

/** Destructive / stop recording. */
export const btnDanger = `${base} h-11 px-5 bg-danger text-white hover:bg-[color-mix(in_srgb,var(--color-danger)_85%,black)] focus-visible:ring-danger`;

/** Text-only action with an arrow, e.g. "Browse tasks →". */
export const btnText = `${base} h-11 px-1 text-ink-900 underline-offset-4 hover:underline`;

/** Compact control for toolbars. */
export const btnSmall = `${base} h-9 px-3 text-sm border border-line bg-surface text-ink-700 hover:border-ink-300 hover:text-ink-900`;

/** Back links and other low-emphasis navigation. */
export const linkQuiet =
  "inline-flex items-center gap-2 rounded-sm text-sm text-ink-500 transition-colors hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

/** Shared page container width + gutters. */
export const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
