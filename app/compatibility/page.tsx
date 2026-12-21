import type { Metadata } from "next";
import { toolPageSchema } from "@/lib/tool-page-schema";
import { compatibilityConventions } from "@/lib/compatibility/conventions";
import { compatibilityPanelCopy } from "@/lib/compatibility/panel-copy";
import CompatibilityExperience from "@/components/compatibility-experience";
import { ConnectionVisual } from "@/components/compatibility-home";
import { ProductSearchContent } from "@/components/product-search-content";
import { getProductSearchContent } from "@/lib/product-search-content";
import { AmbientAstrolabe, SiteFooterV2, SiteHeaderV2 } from "@/components/v2/site-chrome";
import {
  compatibilityAlternates,
  compatibilityCopy,
  compatibilityHref,
  compatibilityLocales,
} from "@/lib/compatibility/copy";
import { journalLanguageTags } from "@/lib/journal-locales";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { absoluteUrl } from "@/lib/seo";
import styles from "@/components/compatibility.module.css";

type Props = { searchParams?: Promise<{ locale?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const locale = normalizeReportLocale((await searchParams)?.locale || "en");
  const c = compatibilityCopy(locale);
  return {
    title: { absolute: c.title },
    description: c.description,
    alternates: { canonical: compatibilityHref(locale), languages: compatibilityAlternates() },
    openGraph: {
      type: "website",
      title: c.title,
      description: c.description,
      url: compatibilityHref(locale),
      images: ["/compatibility/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title: c.title,
      description: c.description,
      images: ["/compatibility/opengraph-image"],
    },
  };
}

export default async function CompatibilityPage({ searchParams }: Props) {
  const locale = normalizeReportLocale((await searchParams)?.locale || "en");
  const c = compatibilityPanelCopy(locale);
  const searchCopy = getProductSearchContent("compatibility", locale);
  const pageUrl = absoluteUrl(compatibilityHref(locale));
  const faqItems = [
    ...c.faqs.map((f) => ({ q: f.q, a: f.a })),
    ...searchCopy.faqs.map((f) => ({ q: f.question, a: f.answer })),
  ];
  const conventions = compatibilityConventions[locale];
  const schema = toolPageSchema({
    locale,
    url: pageUrl,
    title: c.title,
    description: c.description,
    heading: c.heading,
    faqs: faqItems,
  });

  return (
    <main className={styles.page} lang={journalLanguageTags[locale]} data-server-localized>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <AmbientAstrolabe tone="parchment" />
      <SiteHeaderV2
        locale={locale}
        current="compatibility"
        basePath="/compatibility"
        locales={compatibilityLocales}
      />

      <div className={styles.v2Body}>
        <div className={styles.hero}>
          <section>
            <p className={styles.eyebrow}>{c.eyebrow}</p>
            <h1>{c.heading}</h1>
            <p className={styles.lead}>{c.intro}</p>
          </section>
          <ConnectionVisual labels={c} locale={locale} />
        </div>

        <CompatibilityExperience locale={locale} copy={c} />

        <section className={styles.conventions} aria-labelledby="compatibility-method">
          <div>
            <h2 id="compatibility-method">{conventions.title}</h2>
            <p>{conventions.body}</p>
          </div>
          <div>
            <h3>{conventions.example}</h3>
            <p>{conventions.result}</p>
          </div>
        </section>
        <ProductSearchContent product="compatibility" locale={locale}
          firstLesson={{ title: c.method, body: c.methodBody }}
          questions={c.faqs} faqTitle={c.faqTitle} />
      </div>

      <SiteFooterV2 locale={locale} />
    </main>
  );
}
