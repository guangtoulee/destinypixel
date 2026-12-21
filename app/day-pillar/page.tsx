import type { Metadata } from "next";
import DayPillarExperience from "@/components/day-pillar-experience";
import { birthdayMeta } from "@/lib/day-pillar-card-copy";
import { getDayPillarCards } from "@/lib/day-pillar-cards";
import { dayPillarSharePath } from "@/lib/day-pillar-share";
import { journalLanguageTags, journalLocales, journalOgLocales, sectionHref } from "@/lib/locale-links";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { absoluteUrl, makePageMetadata, siteName } from "@/lib/seo";

type Props = { searchParams?: Promise<{ locale?: string; pillar?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const locale = normalizeReportLocale(params?.locale ?? "");
  const cards = getDayPillarCards(locale);
  const shared = cards.find(card => card.slug === params?.pillar);
  const [title, description] = birthdayMeta[locale];
  const metadata = makePageMetadata({ path: "/day-pillar", title, description, locale });
  const image = shared ?? cards.find(card => card.pillar === "癸卯")!;
  // Keep one canonical page per language. Only social previews change with the public card.
  const preview = shared ? {
    title: `${shared.pillar} · ${shared.name} | ${siteName}`,
    description: shared.insight.headline,
  } : {};
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph, ...preview,
      url: shared ? dayPillarSharePath(locale, shared.slug) : sectionHref("/day-pillar", locale),
      alternateLocale: journalLocales.filter(key => key !== locale).map(key => journalOgLocales[key]),
      images: [{ url: image.image, alt: `${image.pillar} · ${image.name}` }],
    },
    twitter: { ...metadata.twitter, ...preview, card: "summary_large_image", images: [image.image] },
  };
}

export default async function DayPillarPage({ searchParams }: Props) {
  const params = await searchParams;
  const locale = normalizeReportLocale(params?.locale ?? "");
  const cards = getDayPillarCards(locale);
  const sharedCard = cards.find(card => card.slug === params?.pillar);
  const [name, description] = birthdayMeta[locale];
  const url = absoluteUrl(sectionHref("/day-pillar", locale));
  const schema = {
    "@context": "https://schema.org", "@type": "WebApplication", "@id": `${url}#application`,
    name, description, url, inLanguage: journalLanguageTags[locale],
    applicationCategory: "LifestyleApplication", operatingSystem: "Web",
    isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: siteName, url: absoluteUrl("/") },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <DayPillarExperience
      key={`${locale}:${sharedCard?.slug ?? "sample"}`}
      locale={locale}
      cards={cards}
      initialPillar={sharedCard?.pillar ?? "癸卯"}
      isShared={Boolean(sharedCard)}
    />
  </>;
}
