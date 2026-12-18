// Served in place of every page on the old yki-helper.vercel.app host (via the
// rewrite in next.config.ts). The browser keeps the original URL, so the
// script knows which page was asked for. See src/lib/legacy-migration.ts.

import { CANONICAL_ORIGIN, handoffScript } from "@/lib/legacy-migration";

export const dynamic = "force-static";

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<link rel="canonical" href="${CANONICAL_ORIGIN}/">
<title>YKI Speak has moved</title>
<script>${handoffScript}</script>
</head>
<body style="font-family:system-ui,sans-serif;padding:2rem;color:#1a1a1a;background:#f7f6f2">
<p>YKI Speak has moved to <a href="${CANONICAL_ORIGIN}/">www.ykispeak.xyz</a>. Taking you there&hellip;</p>
</body>
</html>`;

export function GET() {
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
