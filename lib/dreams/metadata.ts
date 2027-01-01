import type { Metadata, MetadataRoute } from "next";
import { absoluteUrl } from "../seo";
import { journalLanguageTags, journalOgLocales, sectionHref } from "../locale-links";
import { article, publishedDreams } from "./catalog";
import { dreamCopy } from "./copy";
import { dreamAlternates, dreamHref, libraryLabel } from "./paths";
import { dreamLocales, type DreamLocale, type DreamEntry } from "./types";

const image = "/dreams/moon-koi.webp";

export function dreamMetadata(locale: DreamLocale, entry?: DreamEntry): Metadata {
  const c = dreamCopy(locale);
  const t = entry && article(entry, locale);
  const canonical = dreamHref(locale, entry?.slug);
  const title = t
    ? t.title +
      (locale === "en"
        ? t.title.length > 11
          ? " in Dreams | Symbolic Meaning"
          : " in Dreams | Meanings & Scenarios"
        : locale === "zh"
          ? "怎么解？周公解梦"
          : "怎麼解？周公解夢") +
      " | DestinyPixel"
    : c.title;
  const description = t?.description ?? c.description;
  return {
    title: { absolute: title },
    description,
    keywords: t?.keywords ?? [libraryLabel[locale]],
    alternates: { canonical, languages: dreamAlternates(entry?.slug) },
    openGraph: {
      type: t ? "article" : "website",
      url: canonical,
      locale: journalOgLocales[locale],
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function dreamSchema(locale: DreamLocale, entry?: DreamEntry) {
  const c = dreamCopy(locale);
  const t = entry && article(entry, locale);
  const url = absoluteUrl(dreamHref(locale, entry?.slug));
  const trail = [
    [c.home, absoluteUrl(sectionHref("/", locale))],
    [libraryLabel[locale], absoluteUrl(dreamHref(locale))],
  ];
  if (t) trail.push([t.title, url]);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        url,
        inLanguage: journalLanguageTags[locale],
        image: absoluteUrl(image),
        description: t?.description ?? c.description,
        ...(entry && t
          ? {
              "@type": "Article",
              headline: t.heading,
              author: { "@type": "Organization", name: c.byline },
              datePublished: entry.datePublished,
              dateModified: entry.dateModified,
              mainEntityOfPage: url,
              citation: t.source.url,
            }
          : {
              "@type": "WebApplication",
              name: libraryLabel[locale],
              applicationCategory: "ReferenceApplication",
              operatingSystem: "Any",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: trail.map(([name, item], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: (t?.faqs ?? c.faqs).map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
}

export function dreamSitemap(): MetadataRoute.Sitemap {
  const latest = publishedDreams
    .map((e) => e.dateModified)
    .sort()
    .at(-1);
  return [undefined, ...publishedDreams].flatMap((entry) => {
    const languages = Object.fromEntries(
      Object.entries(dreamAlternates(entry?.slug)).map(([key, href]) => [key, absoluteUrl(href)]),
    );
    return dreamLocales.map((locale) => ({
      url: absoluteUrl(dreamHref(locale, entry?.slug)),
      lastModified: entry?.dateModified ?? latest,
      alternates: { languages },
    }));
  });
}
