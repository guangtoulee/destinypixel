import type { Metadata } from "next";
import { validLot } from "@/lib/sticks/guanyin";
import { ProductSearchContent } from "@/components/product-search-content";
import { getProductSearchContent } from "@/lib/product-search-content";
import { sectionHref } from "@/lib/locale-links";
import { toolPageSchema } from "@/lib/tool-page-schema";
import styles from "@/components/oracle-sanctuary.module.css";
import { stickPanelCopy } from "@/lib/sticks/panel-copy";
import SpiritualSticksExperience from "@/components/spiritual-sticks-experience";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { absoluteUrl, canonicalPagePath, makePageMetadata, routeSeo } from "@/lib/seo";
import { stickTypeOrder, type StickType } from "@/lib/sticks/catalog";

export const maxDuration = 60;

const guanyinIndexLabels = {
  en: "Browse Guanyin fortune sticks by number",
  zh: "按签号查看观音灵签与解意",
  "zh-TW": "按籤號查看觀音靈籤與解意",
  ru: "Найти жребий Гуаньинь по номеру",
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const metadata = makePageMetadata({ ...routeSeo.sticks, locale: params?.locale });
  return { ...metadata,
    openGraph: { ...metadata.openGraph, images: [{ url: "/shrine/oracle-vessel-20260917.webp", width: 960, height: 1280, alt: "DestinyPixel Chinese fortune sticks" }] },
    twitter: { ...metadata.twitter, card: "summary_large_image", images: ["/shrine/oracle-vessel-20260917.webp"] },
  };
}

function normalizeStickType(value?: string): StickType {
  if (stickTypeOrder.includes(value as StickType)) return value as StickType;
  return "guanyin";
}

export default async function SticksPage({
  searchParams,
}: {
  searchParams?: Promise<{ locale?: string; type?: string; number?: string }>;
}) {
  const params = await searchParams;
  const locale = normalizeReportLocale(params?.locale ?? "en");
  const metadata = makePageMetadata({ ...routeSeo.sticks, locale });
  const searchCopy = getProductSearchContent("sticks", locale);
  const pageUrl = absoluteUrl(canonicalPagePath("/sticks", locale));
  const panel = stickPanelCopy(locale);
  const schema = toolPageSchema({
    locale,
    url: pageUrl,
    title: (metadata.title as { absolute: string }).absolute,
    description: metadata.description ?? "",
    heading: panel.text.heroTitle,
    faqs: searchCopy.faqs.map(({ question, answer }) => ({ q: question, a: answer })),
  });
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <SpiritualSticksExperience
      panel={panel}
      initialLocale={locale}
      initialType={normalizeStickType(params?.type)}
      initialNumber={params?.type === 'guanyin' ? validLot(params.number) : undefined}
    >
      <a className={styles.signIndex} href={sectionHref("/sticks/guanyin", locale)}>
        {guanyinIndexLabels[locale]} <span aria-hidden="true">→</span>
      </a>
      <ProductSearchContent product="sticks" locale={locale} />
    </SpiritualSticksExperience>
    </>
  );
}
