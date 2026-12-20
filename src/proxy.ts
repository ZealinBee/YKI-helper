// Serves each page in the visitor's interface language without putting the
// language in the URL. Every page lives under the hidden app/[lang] segment;
// this rewrites /speaking to /ru/speaking (say) internally, so each language
// is still a statically rendered page and links stay as they are.
//
// The language is the yki_lang cookie set by the language switcher, or else
// the best match from Accept-Language. Crawlers send neither, so search
// engines index the English site at the plain URLs.

import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLocale, matchLocale } from "@/i18n/config";

export function proxy(request: NextRequest) {
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookie) ? cookie : matchLocale(request.headers.get("accept-language"));

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    // Everything except API routes, Next internals, metadata routes and files
    // with an extension (icons, images, robots.txt, sitemap.xml, …).
    "/((?!api/|_next/|_vercel/|opengraph-image|twitter-image|icon|apple-icon|manifest|.*\\.[^/]+$).*)",
  ],
};
