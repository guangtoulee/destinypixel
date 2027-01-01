import { sectionHref } from "../locale-links";
import type { DreamLocale, DreamSlug } from "./types";

export function dreamLocale(locale?: string): DreamLocale {
  return locale === "zh" ? "zh" : locale === "zh-TW" ? "zh-TW" : "en";
}
export function dreamHref(locale: DreamLocale, slug?: DreamSlug) {
  return sectionHref(slug ? `/dreams/${slug}` : "/dreams", locale);
}
export function dreamAlternates(slug?: DreamSlug) {
  return {
    en: dreamHref("en", slug),
    "zh-Hans": dreamHref("zh", slug),
    "zh-Hant": dreamHref("zh-TW", slug),
    "x-default": dreamHref("en", slug),
  };
}
export const libraryLabel = { en: "Dream dictionary", zh: "周公解梦", "zh-TW": "周公解夢" };
