import { sectionHref } from "../locale-links";
import type { ReportLocale } from "../report-i18n";

export const studioLocales = ["en", "zh", "zh-TW"] as const;
export const studioPath = "/tarot-studio";
export const studioLanguages = {
  en: studioPath,
  "zh-Hans": sectionHref(studioPath, "zh"),
  "zh-Hant": sectionHref(studioPath, "zh-TW"),
  "x-default": studioPath,
};

// Navigation also appears on Russian pages. The Studio offers three languages.
const titles = { en: "Tarot Studio", zh: "塔罗工作室", "zh-TW": "塔羅工作室", ru: "Студия Таро" };
export function studioEntry(locale: ReportLocale) {
  const lang = locale === "ru" ? "en" : locale;
  return {
    lang,
    href: sectionHref(studioPath, lang),
    title: titles[locale] + (locale === "ru" ? " (EN)" : ""),
  };
}
