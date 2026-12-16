import { publicSearchIndex } from "@/lib/directory-index";
import { journalLocales } from "@/lib/journal-locales";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return journalLocales.map(locale => ({ locale }));
}

// One public, prebuilt file per language, fetched on demand with no search term.
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const language = journalLocales.find(value => value === locale);
  if (!language) return new Response(null, { status: 404 });
  return Response.json(publicSearchIndex(language), {
    headers: {
      "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
      "X-Robots-Tag": "noindex",
    },
  });
}
