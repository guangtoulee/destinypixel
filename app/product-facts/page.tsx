import { absoluteUrl } from "@/lib/seo";
import { welcomeCopy, followUpPrice } from "@/lib/welcome-copy";
import type { Metadata } from "next";
import { currentProductCatalog } from "@/lib/product-facts-server";
import { productFactsCopy, productFactsHref, productFactsAlternates, productFactsLocales } from "@/lib/product-facts";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { SiteHeaderV2 } from "@/components/v2/site-chrome";
import { journalLanguageTags } from "@/lib/journal-locales";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";
type Props = { searchParams?: Promise<{ locale?: string }> };
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const locale = normalizeReportLocale((await searchParams)?.locale || "en"), c = productFactsCopy(locale);
  const title = {
    en: "Tools, prices and calculation methods | DestinyPixel",
    zh: "工具、价格与计算方法 | DestinyPixel",
    "zh-TW": "工具、價格與計算方法 | DestinyPixel",
    ru: "Инструменты: цены и методы | DestinyPixel",
  }[locale];
  return { title: { absolute: title }, description: c.intro, alternates: { canonical: productFactsHref(locale), languages: productFactsAlternates() } };
}
export default async function ProductFactsPage({ searchParams }: Props) {
  const locale = normalizeReportLocale((await searchParams)?.locale || "en"), c = productFactsCopy(locale), catalog = currentProductCatalog();
  const more = {
    en: "Inputs, AI & saving", zh: "填写资料、AI 与保存", "zh-TW": "填寫資料、AI 與儲存", ru: "Данные, ИИ и сохранение",
  }[locale];
  const list = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: c.title, description: c.intro,
    url: absoluteUrl(productFactsHref(locale)), inLanguage: journalLanguageTags[locale],
    mainEntity: { "@type": "ItemList", numberOfItems: catalog.products.length,
      itemListElement: catalog.products.map((p,i) => ({ "@type": "ListItem", position: i+1,
        name: p.translations[locale].name, url: p.translations[locale].url })) },
  };
  return <main className={styles.page} lang={journalLanguageTags[locale]} data-server-localized>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(list).replace(/</g, "\\u003c") }} />
    <SiteHeaderV2 locale={locale} basePath="/product-facts" locales={productFactsLocales} />
    <div className={styles.content}>
      <section className={styles.hero}>
        <h1>{c.title}</h1>
        <p>{c.intro}</p>
        <small>{c.reviewed} · <time dateTime={catalog.updatedAt}>{catalog.updatedAt}</time></small>
      </section>
      <div className={styles.products}>
        {catalog.products.map(p => {
          const t = p.translations[locale];
          const offer = "completeReport" in p.pricing ? p.pricing.completeReport : undefined;
          return (
            <article key={p.id} id={p.id}>
              <div className={styles.title}>
                <h2><a href={t.url}>{t.name} <span aria-hidden="true">↗</span></a></h2>
                <p className={styles.tag}>{p.pricing.model === "free" ? c.free : c.paid}</p>
              </div>
              <p>{t.purpose}</p>
              {offer && (
                <aside>
                  {offer.firstFree ? <><strong>{welcomeCopy(locale).gift}</strong><p>{welcomeCopy(locale).intro} {followUpPrice(locale,offer.amount)}</p></> : offer.available
                    ? <><strong>{c.offer} · {offer.amount} {offer.currency}</strong><p>{c.priceNote}</p></>
                    : c.unavailable}
                </aside>
              )}
              <details>
                <summary>{more}</summary>
                <dl>
                  <dt>{c.input}</dt><dd>{t.inputs}</dd>
                  <dt>{c.ai}</dt><dd>{t.ai}</dd>
                  <dt>{c.saving}</dt><dd>{t.saving}</dd>
                </dl>
                {"guide" in t && t.guide && <p><a href={t.guide.url}>{t.guide.label} →</a></p>}
              </details>
            </article>
          );
        })}
      </div>
    <section className={styles.notes}><h2>{c.sources}</h2><p>{c.sourceNote}</p><a href={`/journal/fortune-stick-number-and-edition${locale === "en" ? "" : `?locale=${locale}`}`}>{locale === "zh-TW" ? "籤號與版本說明" : locale === "zh" ? "签号与版本说明" : locale === "ru" ? "Номера и версии жребиев" : "Stick numbers and editions"} →</a><h2>{c.limits}</h2><p>{c.boundary}</p><p>{c.privacy}</p></section>
    <section id="birthplaces" className={styles.notes}>
      <h2>{{ en: "Birthplace search", zh: "全球出生地搜索", "zh-TW": "全球出生地搜尋", ru: "Поиск места рождения" }[locale]}</h2>
      <p>{catalog.birthplaceSearch.descriptions[locale]}</p>
      <a href={catalog.birthplaceSearch.url}>{catalog.birthplaceSearch.name}</a> · <a href={catalog.birthplaceSearch.licenseUrl}>{catalog.birthplaceSearch.license}</a>
    </section>
    <footer className={styles.footer}><p>{c.scope}</p><nav aria-label="Machine-readable facts"><a href="/api/products.json">products.json</a><a href="/api/ai-profile.json">ai-profile.json</a><a href="/.well-known/agent-products.json">agent-products.json</a><a href="/llms.txt">llms.txt</a></nav></footer>
    </div>
  </main>;
}
