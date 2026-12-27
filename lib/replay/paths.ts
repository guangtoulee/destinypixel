export const replayLocales = ["en", "zh", "zh-TW"] as const;
export type ReplayLocale = (typeof replayLocales)[number];
export const replayPath = (locale: ReplayLocale) => (locale === "en" ? "/2026" : "/2026?locale=" + locale);
export const replayPaths = {
  en: replayPath("en"),
  "zh-Hans": replayPath("zh"),
  "zh-Hant": replayPath("zh-TW"),
  "x-default": replayPath("en"),
};
