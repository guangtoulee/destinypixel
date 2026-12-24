import "server-only";
import type { Metadata } from "next";
import type { ReportLocale } from "@/lib/report-i18n";
import { journalLocales, journalLanguageTags, journalOgLocales } from "@/lib/journal-locales";
import { absoluteUrl, siteName } from "@/lib/seo";
import catalog from "./catalog.json";
import { articleHeading, fullName } from "./names";
import { hexagramHref } from "./paths";
import { hexagramCopy } from "./copy";
import { editorialModifiedAt } from "@/lib/editorial-updates";
export const hexagramUpdatedAt = "2026-10-07";
export function hexagramModifiedAt(number: number | undefined, locale: ReportLocale) {
  const slug = number === undefined ? "hexagrams" : `hexagram-${String(number).padStart(2, "0")}`;
  return editorialModifiedAt(slug, locale, hexagramUpdatedAt);
}
function chineseCatalog(locale: "zh" | "zh-TW") {
  return catalog[locale].map((entry) => ({
    ...entry,
    displayName: fullName(entry.displayName, entry.linesBottomUp, locale),
  }));
}
const library = { ...catalog, zh: chineseCatalog("zh"), "zh-TW": chineseCatalog("zh-TW") };
export const hexagramCatalog = (locale: ReportLocale) => library[locale];
export function hexagramAlternates(number?: number) {
  return Object.fromEntries([
    ...journalLocales.map((l) => [journalLanguageTags[l], absoluteUrl(hexagramHref(number, l)!)]),
    ["x-default", absoluteUrl(hexagramHref(number, "en")!)],
  ]);
}
export function hexagramMetadata(locale: ReportLocale, number?: number): Metadata {
  const entry = number ? hexagramCatalog(locale)[number - 1] : undefined,
    c = hexagramCopy(locale),
    title = entry ? articleHeading(entry, locale) : c.title,
    description = entry?.plainSummary ?? c.intro,
    url = hexagramHref(number, locale)!;
  return {
    title: { absolute: `${title} | ${siteName}` },
    description,
    alternates: { canonical: url, languages: hexagramAlternates(number) },
    openGraph: {
      type: number ? "article" : "website",
      title,
      description,
      url,
      siteName,
      locale: journalOgLocales[locale],
    },
    twitter: { card: "summary", title, description },
  };
}
export function hexagramSitemap() {
  return [undefined, ...Array.from({ length: 64 }, (_, i) => i + 1)].flatMap((number) =>
    journalLocales.map((locale) => ({
      url: absoluteUrl(hexagramHref(number, locale)!),
      lastModified: hexagramModifiedAt(number, locale),
      changeFrequency: "monthly" as const,
      priority: number ? 0.7 : 0.8,
      alternates: { languages: hexagramAlternates(number) },
    })),
  );
}
