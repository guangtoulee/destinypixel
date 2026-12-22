import { defaultTarotDeck } from "@/lib/celestial/tarot-decks";

// Use the same allowlist as the table, without bundling the full card library.
export function GET() {
  const faces = JSON.stringify(Object.values(defaultTarotDeck.faces));
  const worker = "self.STUDIO_FACES = " + faces + ";\nimportScripts('/tarot-studio/offline.js');";
  return new Response(worker, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      // The start URL has no trailing slash. Do not grant root scope.
      "Service-Worker-Allowed": "/tarot-studio",
      "Content-Security-Policy": "default-src 'self'",
    },
  });
}
