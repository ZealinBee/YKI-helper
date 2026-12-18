"use client";

import { stripeClient } from "@better-auth/stripe/client";
import { createAuthClient } from "better-auth/react";

// Same-origin client: requests go to /api/auth on the current host.
export const authClient = createAuthClient({
  plugins: [stripeClient({ subscription: true })],
});

export const { signIn, signOut, useSession } = authClient;
