import type { Metadata } from "next";
import { Year2027Experience } from "@/components/year2027/experience";
import { journalLanguageTags, journalLocales, journalOgLocales } from "@/lib/locale-links";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { absoluteUrl, canonicalPagePath, makePageMetadata, siteName } from "@/lib/seo";
import { yearMeta } from "@/lib/year2027/copy";
import { annualEdition } from "@/lib/year2027/editions";

type PageProps = { searchParams?: Promise<{ locale?: string | string[] }> };

function pageLocale(value: string | string[] | undefined) {
  return normalizeReportLocale((Array.isArray(value) ? value[0] : value) ?? "");
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const locale = pageLocale((await searchParams)?.locale);
  const [title, description] = yearMeta[locale];
  const metadata = makePageMetadata({ path: "/2027", title, description, locale });
  const image = { url: "/2027/opengraph-image", width: 1200, height: 630, alt: `DestinyPixel · ${title}` };
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph, images: [image],
      alternateLocale: journalLocales.filter(key => key !== locale).map(key => journalOgLocales[key]),
    },
    twitter: { ...metadata.twitter, images: [image.url] },
  };
}

export default async function Year2027Page({ searchParams }: PageProps) {
  const initialLang = pageLocale((await searchParams)?.locale);
  const [name, description] = yearMeta[initialLang];
  const edition = annualEdition(initialLang);
  const url = absoluteUrl(canonicalPagePath("/2027", initialLang));
  const inLanguage = journalLanguageTags[initialLang];
  const application = {
    "@context": "https://schema.org", "@type": "WebApplication", "@id": `${url}#application`,
    name, description, url, inLanguage, applicationCategory: "LifestyleApplication", operatingSystem: "Web",
    isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: siteName, url: absoluteUrl("/") },
  };
  const faq = {
    "@context": "https://schema.org", "@type": "FAQPage", "@id": `${url}#faq`, inLanguage,
    mainEntity: edition.c.methodRows.map(({ title, body }) => ({
      "@type": "Question", name: title, acceptedAnswer: { "@type": "Answer", text: body },
    })),
  };
  return <>
    {[application, faq].map(schema =>
      <script key={schema["@id"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    )}
    <Year2027Experience initialLang={initialLang} edition={edition} />
  </>;
}
