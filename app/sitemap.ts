import { dreamSitemap } from "@/lib/dreams/metadata";
import { replayPaths, replayLocales, replayPath } from "@/lib/replay/paths";
import { guanyinReadingModifiedAt, indexableGuanyin } from "@/lib/sticks/guanyin-publication";
import { trustSitemap } from "@/lib/trust-pages";
import { hexagramSitemap } from "@/lib/hexagram-learning/metadata";
import { trigramSitemap } from "@/lib/trigram-learning/metadata";
import { ichingSitemap } from "@/lib/iching/metadata";
import { tarotLearningSitemap } from "@/lib/tarot-learning/metadata";
import { studioEntry, studioLanguages, studioLocales } from "@/lib/tarot-studio/entry";
import { productFactsLocales, productFactsHref, productFactsAlternates, productFactsUpdatedAt } from "@/lib/product-facts";
import { celestialLocales, celestialHref, celestialAlternates } from "@/lib/celestial/copy";
import { getPillarImagePath } from "@/lib/archetype-assets";
import { compatibilityLocales, compatibilityHref, compatibilityAlternates } from "@/lib/compatibility/copy";
import type { MetadataRoute } from "next";
import { discoveryLocales, discoveryHref, discoveryAlternates } from "@/lib/discovery";
import { absoluteUrl, languageAlternates, routeSeo } from "@/lib/seo";
import { journalArticles, journalHref, journalArticleLocales, journalAlternates } from "@/lib/journal";
import { seoGuidePath, seoGuides } from "@/lib/seo-guides";
import { editorialModifiedAt } from "@/lib/editorial-updates";

/** Main-site product + content only. Test/side apps stay out of the index. */
const publicRoutes = [
  { path: "/sticks/guanyin", priority: 0.88, changeFrequency: "monthly" as const },
  { path: routeSeo.home.path, priority: 1, changeFrequency: "weekly" as const },
  { path: "/day-pillar", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/2027", priority: 0.92, changeFrequency: "monthly" as const },
  { path: routeSeo.tools.path, priority: 0.9, changeFrequency: "monthly" as const },
  { path: routeSeo.learn.path, priority: 0.82, changeFrequency: "weekly" as const },
  { path: routeSeo.insights.path, priority: 0.74, changeFrequency: "weekly" as const },
  { path: routeSeo.palm.path, priority: 0.7, changeFrequency: "weekly" as const },
  { path: routeSeo.face.path, priority: 0.68, changeFrequency: "weekly" as const },
  { path: routeSeo.oracle.path, priority: 0.72, changeFrequency: "weekly" as const },
  { path: routeSeo.sticks.path, priority: 0.71, changeFrequency: "weekly" as const },
  { path: routeSeo.atelier.path, priority: 0.73, changeFrequency: "weekly" as const },
  { path: routeSeo.tuteng.path, priority: 0.88, changeFrequency: "monthly" as const },
];

function safeJournalRoutes(): MetadataRoute.Sitemap {
  try {
    return [undefined, { slug: "day-pillars", updatedAt: "2026-09-23" }, ...journalArticles].flatMap((article) => {
      const languages = Object.fromEntries(Object.entries(journalAlternates(article?.slug)).map(([language, href]) => [language, absoluteUrl(href)]));
      return journalArticleLocales(article).map((locale) => ({
        url: absoluteUrl(journalHref(locale, article?.slug)),
        lastModified:
          (article ? editorialModifiedAt(article.slug, locale, article.updatedAt) : undefined) ??
          journalArticles.filter(item => journalArticleLocales(item).includes(locale)).map(item => item.updatedAt).sort().at(-1),
        changeFrequency: article ? ("monthly" as const) : ("weekly" as const),
        priority: article ? 0.7 : 0.75,
        ...(article && "pillar" in article && article.pillar ? { images: [absoluteUrl(getPillarImagePath(article.pillar))] } : {}),
        alternates: { languages },
      }));
    });
  } catch {
    return [];
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  try {
    const primaryRoutes: MetadataRoute.Sitemap = publicRoutes.flatMap((route) => {
      const languages = languageAlternates(route.path);
      const variants = languages
        ? [...new Set(Object.values(languages))]
        : [route.path];

      return variants.map((path) => ({
        url: absoluteUrl(path),
        ...(["/", "/sticks", "/sticks/guanyin", "/atelier", "/day-pillar", "/2027"].includes(route.path) ? { lastModified: "2026-12-21" } : {}),
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: languages
          ? {
              languages: Object.fromEntries(
                Object.entries(languages).map(([language, href]) => [
                  language,
                  absoluteUrl(href),
                ]),
              ),
            }
          : undefined,
      }));
    });

    const guideRoutes: MetadataRoute.Sitemap = seoGuides.map((guide) => ({
      url: absoluteUrl(seoGuidePath(guide)),
      ...(guide.updatedAt ? { lastModified: guide.updatedAt } : {}),
      changeFrequency: "monthly",
      priority: 0.78,
    }));
    const discoveryLanguages = Object.fromEntries(Object.entries(discoveryAlternates()).map(([l, href]) => [l, absoluteUrl(href)]));
    const discoveryRoutes: MetadataRoute.Sitemap = discoveryLocales.map(locale => ({url:absoluteUrl(discoveryHref(locale)),lastModified:"2026-12-21",priority:0.9,changeFrequency:"monthly",alternates:{languages:discoveryLanguages}}));
    const compatibilityLanguages = Object.fromEntries(Object.entries(compatibilityAlternates()).map(([l, href]) => [l, absoluteUrl(href)]));
    const compatibilityRoutes: MetadataRoute.Sitemap = compatibilityLocales.map(locale => ({ url: absoluteUrl(compatibilityHref(locale)), lastModified: "2026-12-21", priority: 0.92, changeFrequency: "monthly", alternates: { languages: compatibilityLanguages } }));
    const celestialRoutes: MetadataRoute.Sitemap = ["/astrology", "/tarot"].flatMap(path => celestialLocales.map(locale => ({url:absoluteUrl(celestialHref(path,locale)),lastModified:path === "/astrology" ? "2026-12-17" : "2026-12-21",priority:0.87,changeFrequency:"monthly",alternates:{languages:Object.fromEntries(Object.entries(celestialAlternates(path)).map(([l,href])=>[l,absoluteUrl(href)]))}})));
    const factsRoutes: MetadataRoute.Sitemap = productFactsLocales.map(locale => ({ url: absoluteUrl(productFactsHref(locale)), lastModified: productFactsUpdatedAt, priority: 0.5, changeFrequency: "monthly", alternates: { languages: productFactsAlternates() } }));
    const peaceLanguages = { en: absoluteUrl("/taisui"), "zh-Hans": absoluteUrl("/taisui?locale=zh"), "x-default": absoluteUrl("/taisui") };
    const peaceRoutes: MetadataRoute.Sitemap = [peaceLanguages.en, peaceLanguages["zh-Hans"]].map(url => ({ url, lastModified: "2026-10-21", changeFrequency: "monthly", priority: 0.7, alternates: { languages: peaceLanguages } }));
    const studioRoutes = studioLocales.map(locale => ({
      url: absoluteUrl(studioEntry(locale).href),
      lastModified: "2026-12-23",
      alternates: { languages: Object.fromEntries(Object.entries(studioLanguages).map(([lang, href]) => [lang, absoluteUrl(href)])) },
    }));
    const reviewLanguages = Object.fromEntries(Object.entries(replayPaths).map(([lang, path]) => [lang, absoluteUrl(path)]));
    const reviews: MetadataRoute.Sitemap = replayLocales.map(locale => ({
      url: absoluteUrl(replayPath(locale)), lastModified: "2026-12-27", priority: 0.8, changeFrequency: "monthly",
      alternates: { languages: reviewLanguages },
    }));
    return [...dreamSitemap(), ...reviews, ...indexableGuanyin.map(n => ({ url: absoluteUrl("/sticks/guanyin/" + n), lastModified: guanyinReadingModifiedAt(n) })), ...factsRoutes, ...celestialRoutes, ...studioRoutes, ...compatibilityRoutes, ...primaryRoutes, ...peaceRoutes, ...safeJournalRoutes(), ...hexagramSitemap(), ...trigramSitemap(), ...ichingSitemap(), ...tarotLearningSitemap(), ...trustSitemap(), ...discoveryRoutes, ...guideRoutes];
  } catch {
    // Never 500 the sitemap — fall back to homepage only
    return [
      {
        url: absoluteUrl("/"),
        changeFrequency: "weekly",
        priority: 1,
      },
    ];
  }
}
