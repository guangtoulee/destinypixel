import { queryDocumentLanguage, queryDocumentLocalePolicy } from "./document-locale";
import { sectionHref, type JournalLocale } from "./locale-links";
import { normalizeReportLocale } from "./report-i18n";

export const trustPaths = ["/about", "/privacy", "/terms", "/contact"] as const;
export type TrustPath = typeof trustPaths[number];
const footerPaths = ["/about", "/product-facts", "/privacy", "/terms", "/contact"] as const;
const footerNames = {
  en: ["About", "Product facts", "Privacy", "Terms", "Contact"],
  zh: ["关于我们", "产品说明", "隐私政策", "服务条款", "联系我们"],
  "zh-TW": ["關於我們", "產品說明", "隱私權政策", "服務條款", "聯絡我們"],
  ru: ["О проекте", "Инструменты и цены", "Конфиденциальность", "Условия", "Контакты"],
} as const;

export function trustLinks(locale: JournalLocale) {
  return footerPaths.map((path, i) => ({ path, href: sectionHref(path, locale), text: footerNames[locale][i] }));
}

// This domain hosts unrelated applications. Only public main-site sections
// get a colophon. Static English guides must stay eligible for prerendering.
const sections = new Set<string>([
  ...footerPaths, "/", "/white", "/tools", "/day-pillar", "/discover", "/2027", "/taisui",
  "/tuteng", "/palm", "/face", "/oracle", "/sticks", "/astrology", "/tarot", "/compatibility",
  "/atelier", "/insights", "/iching", "/motion", "/collection", "/service", "/account",
]);
export function footerMode(path: string) {
  if (/^\/sticks\/guanyin\/(?:[1-9]\d?|100)$/.test(path) || path === "/learn" || path.startsWith("/learn/") || path.startsWith("/insights/")) return "english";
  if (sections.has(path) || path === "/journal" || path.startsWith("/journal/")
    || path === "/sticks/guanyin") return "localized";
  return null;
}
export function footerLocale(path: string, values: string[]): JournalLocale {
  const locale = values.length === 1 ? values[0] : "";
  if (path === "/service" || path === "/account") return locale === "zh" ? "zh" : "en";
  if (!queryDocumentLocalePolicy(path)) return normalizeReportLocale(locale);
  const lang = queryDocumentLanguage(path, locale);
  return lang === "zh-CN" ? "zh" : lang;
}
