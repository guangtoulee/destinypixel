import type { ReportLocale } from "./report-i18n";

// Safe to import from navigation. Text conversion and its dictionary belong
// to the modules that actually localize content.
export const journalLocales = ["en", "zh", "zh-TW", "ru"] as const;
export type JournalLocale = typeof journalLocales[number];
export const journalLanguageTags = { en: "en", zh: "zh-Hans", "zh-TW": "zh-Hant", ru: "ru" } as const;
export const journalLanguageLabels = { en: "EN", zh: "简体", "zh-TW": "繁體", ru: "Русский" } as const;
export const languageNames: Record<JournalLocale, string> = {
  en: "English", zh: "简体中文", "zh-TW": "繁體中文", ru: "Русский",
};

export const journalOgLocales = { en: "en_US", zh: "zh_CN", "zh-TW": "zh_TW", ru: "ru_RU" } as const;

export function sectionHref(path: string, locale: ReportLocale) {
  return locale === "en" ? path : `${path}?locale=${locale}`;
}
