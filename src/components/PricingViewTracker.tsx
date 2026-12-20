"use client";

// Records the "opened pricing" funnel step once per visit to /pricing.

import { useEffect, useRef } from "react";
import { practiceUsageReady } from "@/components/UsageNotice";
import { trackClient } from "@/lib/track";

export default function PricingViewTracker() {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    void practiceUsageReady().then(() => trackClient("pricing_view"));
  }, []);
  return null;
}
