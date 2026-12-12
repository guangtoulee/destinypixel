import type { Metadata } from "next";
import { SiteFooterV2 } from "@/components/v2/site-chrome";
import { elementNames } from "@/lib/day-pillar-library";
import { journalLanguageTags } from "@/lib/journal-locales";
import { normalizeReportLocale, contentLocale } from "@/lib/report-i18n";
import { catalog } from "./catalog";
import { copy } from "./copy";
import Gallery from "./gallery";
import styles from "./gallery.module.css";

type Props = { searchParams: Promise<{ locale?: string; pillar?: string }> };
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const locale = normalizeReportLocale((await searchParams).locale ?? "en");
  const { title, description } = copy[locale];
  return {
    title: { absolute: `${title} | DestinyPixel` },
    description,
    robots: { index: false, follow: true },
    alternates: {
      canonical: locale === "en" ? "/motion" : `/motion?locale=${locale}`,
    },
  };
}
export default async function MotionPage({ searchParams }: Props) {
  const params = await searchParams;
  const locale = normalizeReportLocale(params.locale ?? "en");
  const cards = catalog(locale);
  const selected =
    cards.find((card) => card.slug === params.pillar) ??
    cards.find((card) => card.motion) ??
    cards[0];
  return (
    <main
      className={styles.page}
      lang={journalLanguageTags[locale]}
      data-server-localized
    >
      <Gallery
        key={`${locale}-${selected.slug}`}
        locale={locale}
        cards={cards}
        initial={selected.slug}
        labels={copy[locale]}
        elements={elementNames[contentLocale(locale)]}
      />
      <SiteFooterV2 locale={locale} />
    </main>
  );
}
