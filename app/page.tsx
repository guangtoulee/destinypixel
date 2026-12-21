import { currentHomeReportOffer } from "@/lib/product-facts-server";
import { homeOffers } from "@/lib/home-offer";
import type { Metadata } from "next";
import HomeGateway from "@/components/home-gateway";
import BirthReportPanel from "@/components/birth-report-panel";
import { birthPanelCopy } from "@/lib/birth-panel-copy";
import { birthFormFeedback } from "@/lib/birth-form-feedback";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { absoluteUrl, canonicalPagePath, languageAlternates, makePageMetadata, routeSeo, siteName } from "@/lib/seo";

export const maxDuration = 60;

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  // Next strips the final slash from origin-only alternate URLs. Emit these
  // links in the page so React hoists exactly the same URLs as the sitemap.
  return { ...makePageMetadata({ ...routeSeo.home, locale: params?.locale }), alternates: null };
}

export default async function Home({
  searchParams,
}: {
  searchParams?: Promise<{ locale?: string; error?: string }>;
}) {
  const params = await searchParams;
  const initialLocale = normalizeReportLocale(params?.locale ?? "en");
  const reportOffer = currentHomeReportOffer();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${absoluteUrl("/")}#website`,
      name: siteName,
      url: absoluteUrl("/"),
      inLanguage: ["en", "zh-CN", "zh-TW", "ru"],
      publisher: {
        "@id": `${absoluteUrl("/")}#organization`,
      },
      potentialAction: {
        "@type": "ReadAction",
        target: [
          absoluteUrl("/discover"),
          absoluteUrl("/tarot"),
          absoluteUrl("/astrology"),
          absoluteUrl("/sticks"),
          absoluteUrl("/iching"),
          absoluteUrl("/compatibility"),
        ],
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${absoluteUrl("/")}#organization`,
      name: siteName,
      url: absoluteUrl("/"),
      logo: absoluteUrl("/icon.svg"),
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        url: absoluteUrl(initialLocale === "en" ? "/contact" : `/contact?locale=${initialLocale}`),
        availableLanguage: ["English", "Simplified Chinese", "Traditional Chinese", "Russian"],
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: siteName,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Web",
      url: absoluteUrl("/"),
      description: routeSeo.home.description,
      publisher: {
        "@id": `${absoluteUrl("/")}#organization`,
      },
      offers: homeOffers(reportOffer, initialLocale, absoluteUrl(initialLocale === "en" ? "/#report" : `/?locale=${initialLocale}#report`)),
      featureList: [
        "AI birth chart and Bazi fusion report",
        "Free relationship compatibility with Bazi and tropical birth charts",
        "Deterministic interactive Birth Totem geometry",
        "Symbolic animal archetype cards",
        "Natal astrology context",
        "Palm reading studio",
        "Face reading studio",
        "Tarot and Liuyao-inspired question oracle",
        "I Ching three-coin and manual casting, with separate Plum Blossom time and number methods",
        "Guanyin, Guandi, Yuelao, and wealth temple sticks",
      ],
    },
  ];

  return (
    <>
      <link rel="canonical" href={absoluteUrl(canonicalPagePath("/", initialLocale))} />
      {Object.entries(languageAlternates("/") ?? {}).map(([lang, href]) =>
        <link key={lang} rel="alternate" hrefLang={lang} href={absoluteUrl(href)} />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <HomeGateway locale={initialLocale} reportOffer={reportOffer}>
        <BirthReportPanel
          collapsible locale={initialLocale} text={birthPanelCopy(initialLocale)}
          reportOffer={reportOffer} initialError={birthFormFeedback(params?.error, initialLocale)}
        />
      </HomeGateway>
    </>
  );
}
