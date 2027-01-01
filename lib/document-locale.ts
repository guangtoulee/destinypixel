type QueryLocalePolicy = "studio" | "report" | "journal" | "english-chinese" | "exact-chinese";
export type DocumentLanguageTag = "en" | "zh-CN" | "zh-TW" | "ru";

// Only pages that already render from searchParams belong here. Static pages
// must not acquire a request-time dependency just to set the document language.
const reportPaths = new Set([
  "/", "/white", "/tuteng", "/palm", "/face", "/oracle", "/sticks",
  "/astrology", "/tarot", "/compatibility", "/atelier", "/insights",
  "/discover", "/iching", "/product-facts", "/tools", "/2027", "/day-pillar",
  "/about", "/privacy", "/terms", "/contact", "/sticks/guanyin",
]);

/** Use the resolved route tree, including when a host rewrites / to another site. */
export function resolvedDocumentPath(segments: readonly string[]): string {
  return `/${segments.filter(segment => !segment.startsWith("(")).join("/")}`;
}

export function queryDocumentLocalePolicy(pathname: string): QueryLocalePolicy | null {
  if (pathname === "/2026" || pathname === "/dreams" || pathname.startsWith("/dreams/")) return "exact-chinese";
  if (pathname === "/tarot-studio") return "studio";
  if (pathname === "/journal" || pathname.startsWith("/journal/")) return "journal";
  if (pathname === "/taisui") return "english-chinese";
  return reportPaths.has(pathname) ? "report" : null;
}

/** Match the page's locale rules without importing article or translation data. */
export function queryDocumentLanguage(pathname: string, locale: string | null | undefined): DocumentLanguageTag {
  const policy = queryDocumentLocalePolicy(pathname);
  // These pages accept only the two exact Chinese query values, not the report aliases.
  if (policy === "exact-chinese") return locale === "zh" ? "zh-CN" : locale === "zh-TW" ? "zh-TW" : "en";
  if (policy === "english-chinese") return locale === "zh" ? "zh-CN" : "en";
  if (!policy) return "en";
  if (locale === "zh" || locale === "cn" || (policy === "journal" && locale === "zh-Hans")) return "zh-CN";
  if (locale === "zh-TW" || locale === "zh-Hant" || ((policy === "report" || policy === "studio") && locale === "tw")) return "zh-TW";
  return locale === "ru" && policy !== "studio" ? "ru" : "en";
}

/** Preserve existing browser-only synchronization outside the SSR locale guard. */
export function legacyDocumentLanguage(locale: string | null): DocumentLanguageTag {
  return locale === "zh" ? "zh-CN" : locale === "zh-TW" ? "zh-TW" : locale === "ru" ? "ru" : "en";
}
