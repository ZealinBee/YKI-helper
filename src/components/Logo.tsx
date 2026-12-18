// Brand mark: a white speech bubble with a sound wave on a deep-blue tile.
// The same drawing is the favicon (src/app/icon.svg) — keep them in sync.

export function LogoMark({
  size = 28,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="14" fill="#1C3D6B" />
      <path
        d="M22 14h20c5.523 0 10 4.477 10 10v8c0 5.523-4.477 10-10 10H28l-8.2 7.2c-.97.85-2.48.07-2.34-1.21L18.3 41.2C14.6 39.7 12 36.15 12 32v-8c0-5.523 4.477-10 10-10Z"
        fill="#FFFFFF"
      />
      <g fill="#1C3D6B">
        <rect x="19.5" y="23" width="4" height="10" rx="2" />
        <rect x="26.5" y="18.5" width="4" height="19" rx="2" />
        <rect x="33.5" y="21.5" width="4" height="13" rx="2" />
        <rect x="40.5" y="24.5" width="4" height="7" rx="2" />
      </g>
    </svg>
  );
}
