import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        // The old vercel.app host serves a tiny handoff page instead of the app.
        // It copies the learner's done-marks and notes out of that origin's
        // localStorage and forwards them to www.ykispeak.xyz (see
        // src/lib/legacy-migration.ts). A plain redirect would strand that
        // data, since localStorage is per-origin. Not serving the app here also
        // keeps OAuth off this host: BETTER_AUTH_URL is www.ykispeak.xyz, so a
        // flow started here would lose its state cookie. /api is left alone so
        // webhooks still pointed at the old host keep working.
        {
          source: "/:path((?!api/).*)",
          has: [{ type: "host", value: "yki-helper.vercel.app" }],
          destination: "/api/legacy-handoff",
        },
      ],
    };
  },
};

export default nextConfig;
