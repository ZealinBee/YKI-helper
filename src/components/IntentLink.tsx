"use client";

// A <Link> that prefetches when the learner shows intent (pointer over it,
// finger down on it, keyboard focus) instead of as soon as it scrolls into
// view. For long lists such as the 50–90 tasks of a task type: viewport
// prefetching would fetch every row while the learner scrolls, and each
// fetch runs the language proxy (src/proxy.ts) as a billed function call.
// The pages are static, so the head start from hover or touch is enough to
// keep navigation instant. See "Hover-triggered prefetch" in the Next.js
// prefetching guide.

import Link from "next/link";
import { useState, type ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof Link>, "prefetch">;

export default function IntentLink({ onPointerEnter, onTouchStart, onFocus, ...props }: Props) {
  const [active, setActive] = useState(false);
  return (
    <Link
      {...props}
      // null = the default prefetch for the route, once there is intent.
      prefetch={active ? null : false}
      onPointerEnter={(e) => {
        setActive(true);
        onPointerEnter?.(e);
      }}
      onTouchStart={(e) => {
        setActive(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        setActive(true);
        onFocus?.(e);
      }}
    />
  );
}
