import type { Metadata, MetadataRoute } from "next";
import { absoluteUrl, siteName } from "./seo";
import { journalLanguageTags, journalLocales, journalOgLocales, sectionHref, type JournalLocale } from "./locale-links";
import { trustCopy } from "./trust-copy";
import { trustPaths, type TrustPath } from "./trust-navigation";

export { trustPaths, type TrustPath };
export const reviewedAt = "2026-12-21";

// Publish only an explicitly configured first-party mailbox. Never guess an
// address or leak the recovery reply-to as a substitute for a public channel.
export function brandMailbox(input?: string) {
  const value = input?.trim();
  return value && value.length <= 80 && /^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@destinypixel\.com$/i.test(value)
    ? value : undefined;
}
export const publicSupportEmail = brandMailbox(process.env.NEXT_PUBLIC_DESTINY_SUPPORT_EMAIL);

function languageUrls(path: TrustPath) {
  return {
    ...Object.fromEntries(journalLocales.map(locale => [journalLanguageTags[locale], absoluteUrl(sectionHref(path, locale))])),
    "x-default": absoluteUrl(path),
  };
}

export function trustMetadata(path: TrustPath, locale: JournalLocale): Metadata {
  const { title: heading, description } = trustCopy[locale][path];
  const title = heading.includes(siteName) ? heading : `${heading} | ${siteName}`;
  const canonical = sectionHref(path, locale);
  const images = [{ url: "/opengraph-image", alt: siteName }];
  return {
    title: { absolute: title }, description, keywords: [siteName, heading],
    alternates: { canonical, languages: languageUrls(path) },
    openGraph: {
      type: "website", siteName, title, description, url: canonical, images,
      locale: journalOgLocales[locale],
      alternateLocale: journalLocales.filter(l => l !== locale).map(l => journalOgLocales[l]),
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function trustSchema(path: TrustPath, locale: JournalLocale) {
  const copy = trustCopy[locale][path];
  const url = absoluteUrl(sectionHref(path, locale));
  const root = absoluteUrl("/");
  const publisher = { "@type": "Organization", "@id": root + "#organization", name: siteName, url: root };
  const inLanguage = journalLanguageTags[locale];
  const type = path === "/about" ? "AboutPage" : path === "/contact" ? "ContactPage" : "WebPage";
  return [
    {
      "@context": "https://schema.org", "@type": type, "@id": url + "#webpage",
      url, inLanguage, name: copy.title, description: copy.description,
      dateModified: reviewedAt, isPartOf: { "@id": root + "#website" }, publisher,
      ...(path === "/about" ? { mainEntity: publisher } : {}),
      ...(path === "/contact" ? { mainEntity: {
        ...publisher,
        contactPoint: { "@type": "ContactPoint", contactType: "customer support", url, email: publicSupportEmail },
      } } : {}),
      breadcrumb: { "@id": url + "#breadcrumb" },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList", "@id": url + "#breadcrumb",
      inLanguage,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: siteName, item: absoluteUrl(sectionHref("/", locale)) },
        { "@type": "ListItem", position: 2, name: copy.title, item: url },
      ],
    },
  ] as const;
}

export function trustSitemap(): MetadataRoute.Sitemap {
  return trustPaths.flatMap(path => {
    const languages = languageUrls(path);
    return journalLocales.map(locale => ({
      url: absoluteUrl(sectionHref(path, locale)), lastModified: reviewedAt, alternates: { languages },
    }));
  });
}
