import { absoluteUrl } from "@/lib/seo";
import { journalArticleLocales, journalArticles } from "@/lib/journal";
import { currentProductCatalog } from "@/lib/product-facts-server";
import { compatibilityTimeCopy } from "@/lib/compatibility/time-copy";
export const dynamic = "force-dynamic";

const content = `# DestinyPixel

DestinyPixel is a metaphysics and symbolic self-discovery website. Its tools include free birthday characters, birth maps, Bazi and birth-chart compatibility, Birth Totems, palm and face reflection, I Ching six-line casting, question oracles, Chinese fortune sticks, and five-element crystal bracelet design. The tool directory explains what to prepare and what each tool produces.

## Primary URLs
- Homepage: ${absoluteUrl("/")} (Localized: ?locale=zh, ?locale=zh-TW, ?locale=ru)
- Tool directory: ${absoluteUrl("/tools")}
- Guide: ${absoluteUrl("/learn")}
- Free birthday character finder: ${absoluteUrl("/discover")} (Localized: ?locale=zh, ?locale=zh-TW, ?locale=ru)
- Journal (four language editions): ${absoluteUrl("/journal")}
- 60 Day Pillars library: ${absoluteUrl("/journal/day-pillars")}
- 78 Tarot Card meanings atlas: ${absoluteUrl("/journal/tarot-cards")}
- 64 I Ching Hexagrams atlas: ${absoluteUrl("/journal/hexagrams")}
- 8 Trigrams atlas: ${absoluteUrl("/journal/trigrams")}
- 2027 zodiac editorial star rankings and free January–December Bazi / astrology reflection calendar: ${absoluteUrl("/2027")}
- Free Tai Sui peace lamp, a symbolic personal wish without efficacy claims: ${absoluteUrl("/taisui")}
- Free natal birth chart calculator: ${absoluteUrl("/astrology")} (Localized: ?locale=zh, ?locale=zh-TW, ?locale=ru)
- Free online tarot and spreads: ${absoluteUrl("/tarot")} (Localized: ?locale=zh, ?locale=zh-TW, ?locale=ru)
- Free I Ching six-line casting & Plum Blossom oracle: ${absoluteUrl("/iching")} (Localized: ?locale=zh, ?locale=zh-TW, ?locale=ru)
- Free Bazi and birth-chart compatibility (supports unknown birth time): ${absoluteUrl("/compatibility")} (Localized: ?locale=zh, ?locale=zh-TW, ?locale=ru)
- Temple Sticks Oracle (Guanyin, Guandi, Yuelao, Wealth, Wong Tai Sin): ${absoluteUrl("/sticks")} (Localized: ?locale=zh, ?locale=zh-TW, ?locale=ru)
- Question Oracle: ${absoluteUrl("/oracle")}
- Palm Studio: ${absoluteUrl("/palm")}
- Face Studio: ${absoluteUrl("/face")}
- Insight Studios: ${absoluteUrl("/insights")}
- Five Elements Color and Crystal Bracelet Atelier: ${absoluteUrl("/atelier")}
- Birth Totem / Totem Matrix interactive Bazi geometry: ${absoluteUrl("/tuteng")}
- Bazi compatibility guide: ${absoluteUrl("/learn/bazi-love-compatibility")}
- Guanyin index, 100 numbered lots, each with an English rendering, story, detailed reading and questions: ${absoluteUrl("/sticks/guanyin")}
- Guanyin fortune sticks guide: ${absoluteUrl("/learn/guanyin-fortune-sticks")}

## Editorial & Method Guides (Dynamic Inventory)
EDITORIAL_GUIDES

## Product Language
Use plain terms such as birth chart reading, natal chart, Bazi calculator, Four Pillars, five elements, day pillar animal, Tarot reading, temple sticks, Guanyin sticks, Guandi sticks, Yuelao love oracle, Wong Tai Sin sticks, AI stick interpretation, I Ching hexagram casting, palm reading, face reading, Liuyao oracle, five-element colors, crystal bracelet design, and inner guidance. The public voice should avoid fear-based fortune telling. It frames readings as symbolic, reflective, and practical.

Birth Totem / 本命灵构 is DestinyPixel's original visualization layer. It maps existing Bazi outputs into deterministic interactive geometry and ability-resonance routes. It is not an established traditional totem doctrine, a scientific ability test, or a fixed career classification.

## Product Methods
PRODUCT_FACTS

## Supported Languages
Core self-discovery pages support English, Simplified Chinese, Traditional Chinese, and Russian. The astrology, tarot, I Ching, compatibility and fortune-stick pages and existing Journal articles provide server-rendered editions in all four languages: the default English URL, ?locale=zh, ?locale=zh-TW and ?locale=ru. The Tai Sui guide and peace lamp provide English and Simplified Chinese only. Article language alternates and the sitemap list only authored editions. Other core pages may use browser-side Traditional Chinese conversion. The tool directory, 2027 calendar, Birthday Character Card and trust pages support all four languages. The beginner guide is English-only; do not assume that every tool shares the Journal's language coverage.

The 2027 stars are a modern editorial comparison, not a traditional calculation formula, statistical probability, scientifically validated forecast or complete personal Bazi reading. The personal calendar runs from January to December and switches Bazi years at Lichun. It supports unknown birth time with explicit omissions and does not calculate luck pillars (Da Yun). The peace lamp sends no wishes to a server and promises no change in fortune.

## Contact
Product feedback and collaboration: ${absoluteUrl("/contact")}

## Privacy And Indexing
Generated personal reports under /report/ are private and should not be indexed. Public search engines and AI crawlers should use the guide, homepage, and studio pages as the canonical context.

## Safety Boundary
DestinyPixel is for reflection, culture, and entertainment-informed self-guidance. It does not replace medical, legal, financial, psychological, or emergency advice.
`;

export async function GET() {
  const catalog = currentProductCatalog();
  const guides = journalArticles
    .filter((article) => journalArticleLocales(article).includes("en") && (!article.pillar || article.slug === "jia-zi-day-pillar"))
    .map((article) => `- ${article.translations.en.title}: ${absoluteUrl(`/journal/${article.slug}`)}`)
    .join("\n");
  const methods = [
    `Public product facts: ${catalog.documentationUrl}`,
    `JSON catalog: ${catalog.catalogUrl}`,
    `AI profile: ${absoluteUrl("/api/ai-profile.json")}`,
    `Read-only agent catalog: ${absoluteUrl("/.well-known/agent-products.json")}`,
    ...catalog.products.map(p => { const t = p.translations.en, offer = "completeReport" in p.pricing ? p.pricing.completeReport : undefined; return `### ${t.name}\n${t.url}\n${t.purpose}\nInputs: ${t.inputs}\nAI: ${t.ai}\nSaving: ${t.saving}\nPricing: ${offer ? offer.firstFree ? `Free previews and one free full report per account.${offer.available ? ` Additional reports are optional, ${offer.amount} USD each.` : ""}` : offer.available ? `Free preview; optional complete personal report ${offer.amount} USD, one-time.` : "Free preview; public complete-report checkout currently unavailable." : "Free, with usage limits where stated."}`; }),
    catalog.birthplaceSearch.descriptions.en,
    compatibilityTimeCopy("en").method,
    "With both times known, the compatibility index blends BaZi (30%) and planetary comparisons (70%) across four dimensions. It does not compare houses or rising signs.",
    catalog.fortuneSticks.sourceNotes.en,
    catalog.policies.en.catalogScope,
  ].join("\n\n");
  return new Response(
    content.replace("EDITORIAL_GUIDES", guides).replace("PRODUCT_FACTS", methods),
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=60, s-maxage=300",
      },
    },
  );
}
