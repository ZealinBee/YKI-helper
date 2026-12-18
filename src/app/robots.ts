import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // API routes have nothing to index. /speaking/history and /sign-in are
      // deliberately *not* blocked here: they carry a noindex tag, and a
      // crawler can only see that tag if it's allowed to fetch the page.
      disallow: ["/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
