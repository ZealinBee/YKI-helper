import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Geist, Geist_Mono, Noto_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import JsonLd from "@/components/JsonLd";
import AdConsent from "@/components/AdConsent";
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  absoluteUrl,
} from "@/lib/site";
import { LEGAL } from "@/lib/legal";
import { importScript } from "@/lib/legacy-migration";
import { LOCALES, isLocale, textDirection } from "@/i18n/config";
import { getClientDictionary } from "@/i18n/dictionary";
import { I18nProvider } from "@/i18n/client";

const geistSans = Geist({
  variable: "--font-geist-sans",
  // Cyrillic for Russian and Ukrainian, latin-ext for Estonian and Somali.
  subsets: ["latin", "latin-ext", "cyrillic"],
});

// Arabic and Persian. Not preloaded: the unicode-range means only pages with
// Arabic script download it. No metric fallback, so its local Arial stand-in
// doesn't sit in front of Geist for Latin text (see globals.css).
const notoArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
  preload: false,
  adjustFontFallback: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} – ${SITE_TAGLINE}`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  category: "education",
  creator: LEGAL.operator,
  publisher: LEGAL.operator,
  formatDetection: { telephone: false, email: false, address: false },
  // Search Console / Bing ownership tokens, if set (the HTML-tag method).
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} – ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} – ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

// Site identity for search engines: the site name shown in results and the
// organisation behind it.
const siteJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: ["YKI Speak", "YKI puhumisen harjoitus"],
    url: absoluteUrl("/"),
    description: SITE_DESCRIPTION,
    inLanguage: "en",
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    legalName: LEGAL.operator,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/apple-icon.png"),
  },
];

export const viewport: Viewport = {
  themeColor: "#f7f6f2",
};

// Every interface language is prerendered; src/proxy.ts picks one per visitor.
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export const dynamicParams = false;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      dir={textDirection(lang)}
      className={`${geistSans.variable} ${geistMono.variable} ${notoArabic.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <I18nProvider locale={lang} dict={getClientDictionary(lang)}>
          {/* Merges progress handed off from the old domain before hydration. */}
          <script dangerouslySetInnerHTML={{ __html: importScript }} />
          <JsonLd data={siteJsonLd} />
          <SiteHeader />
          {children}
          <SiteFooter lang={lang} />
          <Analytics />
          <AdConsent />
        </I18nProvider>
      </body>
    </html>
  );
}
