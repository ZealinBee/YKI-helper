// Better Auth server instance. Users, sessions and OAuth accounts live in Neon
// via Drizzle. OAuth providers are switched on only when their credentials are
// present, so a missing key disables that button instead of crashing the app.

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { stripeAuthPlugin } from "@/lib/stripe";

// Stripe billing (subscriptions); off when STRIPE_* env vars are missing.
const stripePlugin = stripeAuthPlugin();

const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      }
    : undefined;

const github =
  process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
    ? {
        clientId: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
      }
    : undefined;

export const enabledProviders = {
  google: Boolean(google),
  github: Boolean(github),
};

export const auth = betterAuth({
  // Reads BETTER_AUTH_URL; when unset, the origin is inferred from each request.
  database: drizzleAdapter(db, { provider: "pg", schema }),
  socialProviders: {
    ...(google && { google }),
    ...(github && { github }),
  },
  // nextCookies must stay last so cookies set by server actions are applied.
  plugins: [...(stripePlugin ? [stripePlugin] : []), nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
