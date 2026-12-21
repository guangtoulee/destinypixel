import { journalLanguageTags, sectionHref } from "@/lib/locale-links";
import type { ReportLocale } from "@/lib/report-i18n";
import { absoluteUrl } from "@/lib/seo";

export const toolPageUpdatedAt = "2026-12-21";

const homeLabels = { en: "Home", zh: "首页", "zh-TW": "首頁", ru: "Главная" };

type ToolPage = {
  locale: ReportLocale;
  url: string;
  title: string;
  description: string;
  heading: string;
  faqs: ReadonlyArray<{ q: string; a: string }>;
  category?: "LifestyleApplication" | "EducationalApplication" | "DesignApplication";
};

export function toolPageSchema({ locale, url, title, description, heading, faqs, category }: ToolPage) {
  const inLanguage = journalLanguageTags[locale];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: title,
        description,
        inLanguage,
        dateModified: toolPageUpdatedAt,
        mainEntity: { "@id": `${url}#tool` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "WebApplication",
        "@id": `${url}#tool`,
        name: heading,
        description,
        url,
        inLanguage,
        applicationCategory: category ?? "LifestyleApplication",
        operatingSystem: "Web",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage,
        mainEntity: faqs.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: homeLabels[locale], item: absoluteUrl(sectionHref("/", locale)) },
          { "@type": "ListItem", position: 2, name: heading, item: url },
        ],
      },
    ],
  };
}
