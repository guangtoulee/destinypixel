import { journalLanguageTags, sectionHref } from "@/lib/locale-links";
import { normalizeReportLocale } from "@/lib/report-i18n";

const names = { en: "Tarot Studio", zh: "塔罗工作室", "zh-TW": "塔羅工作室" };

export function GET(request: Request) {
  const requested = normalizeReportLocale(new URL(request.url).searchParams.get("locale") ?? "");
  const locale = requested === "ru" ? "en" : requested;
  const lang = journalLanguageTags[locale];
  const scope = "/tarot-studio";

  return Response.json(
    {
      id: scope,
      name: names[locale] + " · DestinyPixel",
      short_name: names[locale],
      lang,
      start_url: sectionHref(scope, locale),
      scope,
      display: "standalone",
      theme_color: "#101e2d",
      background_color: "#101e2d",
      icons: [192, 512].map((size) => ({
        src: scope + "/icon-" + size + ".png",
        sizes: size + "x" + size,
        type: "image/png",
        purpose: "any maskable",
      })),
    },
    {
      headers: {
        "Content-Type": "application/manifest+json; charset=utf-8",
        "Content-Language": lang,
        "Cache-Control": "public, max-age=0, must-revalidate",
      },
    },
  );
}
