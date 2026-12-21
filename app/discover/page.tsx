import { getProductSearchContent } from "@/lib/product-search-content";
import { toolPageSchema } from "@/lib/tool-page-schema";
import { stems, elementNames } from "@/lib/day-pillar-library";
import type { Metadata } from "next";
import Image from "next/image";
import { Check } from "lucide-react";
import BirthdayCardFinder from "@/components/birthday-card-finder";
import DiscoveryLanguages from "@/components/discovery-languages";
import { ProductSearchContent } from "@/components/product-search-content";
import { AmbientAstrolabe, SiteFooterV2, SiteHeaderV2 } from "@/components/v2/site-chrome";
import { getPillarImagePath } from "@/lib/archetype-assets";
import { getDayPillarCards } from "@/lib/day-pillar-cards";
import { getPillarDisplay } from "@/lib/bazi-totems";
import { pillarArticleHref, pillarCrossLinkCopy, pillarLibraryCopy, pillarLibraryHref } from "@/lib/day-pillar-library";
import { discoveryAlternates, discoveryHref, getDiscoveryCopy } from "@/lib/discovery";
import { journalLanguageTags, toTraditional } from "@/lib/journal-locales";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { absoluteUrl } from "@/lib/seo";
import styles from "@/components/discovery.module.css";

type Props = { searchParams?: Promise<{ locale?: string; pillar?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const locale = normalizeReportLocale(params?.locale ?? "en");
  const copy = getDiscoveryCopy(locale);
  const cards = getDayPillarCards(locale);
  const requestedCard = params?.pillar ? cards.find(card => card.slug === params.pillar) : undefined;

  const baseHref = discoveryHref(locale);
  const shareUrl = requestedCard
    ? `${baseHref}${locale === "en" ? "?" : "&"}pillar=${requestedCard.slug}`
    : baseHref;
  const title = requestedCard
    ? `${requestedCard.pillar} · ${requestedCard.name} | DestinyPixel`
    : copy.title;
  const description = requestedCard
    ? `${requestedCard.essence.slice(0, 145)}…`
    : copy.description;
  const image = requestedCard ? requestedCard.image : getPillarImagePath("癸卯");

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: baseHref, languages: discoveryAlternates() },
    openGraph: {
      type: "website",
      title,
      description,
      url: shareUrl,
      images: [
        {
          url: image,
          width: 896,
          height: 1200,
          alt: requestedCard ? `${requestedCard.pillar} · ${requestedCard.name}` : copy.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function Discover({ searchParams }: Props) {
  const params = await searchParams;
  const locale = normalizeReportLocale(params?.locale ?? "en");
  const copy = getDiscoveryCopy(locale);
  const local = (value: string) => locale === "zh-TW" ? toTraditional(value) : value;
  const cards = getDayPillarCards(locale).map(card => {
    const display = getPillarDisplay(card.pillar, locale);
    return {
      ...card,
      pinyin: display.pinyin,
      master: local(display.stemMeaning),
      animal: local(display.animal),
      article: pillarArticleHref(card.pillar, locale),
      palette: elementNames.en[Math.floor(stems.indexOf(card.pillar[0]) / 2)],
    };
  });
  const initialCard = cards.find(card => card.slug === params?.pillar);

  const method = {
    en: "How we calculate the Day Pillar",
    zh: "日柱的计算约定",
    "zh-TW": "日柱的計算約定",
    ru: "Как рассчитывается столп дня",
  }[locale];
  const methodText = {
    en: "We convert the Gregorian date with lunar-javascript, changing days at local civil midnight. For example, 1990-01-01 gives 丙寅 (Bing Yin). Some schools start the next day at 23:00. This date-only card makes no true solar time adjustment. For a birth near midnight, compare the recorded time and location in the full chart preview.",
    zh: "用 lunar-javascript 将公历日期换算为干支，按当地民用午夜换日。例如 1990-01-01 为丙寅（Bing Yin）。有些流派按 23:00 子初换日。仅用日期的卡片不校正真太阳时，临近午夜出生时，可在完整命盘预览中结合出生时间和地点核对。",
    "zh-TW": "用 lunar-javascript 將公曆日期換算為干支，按當地民用午夜換日。例如 1990-01-01 為丙寅（Bing Yin）。有些流派按 23:00 子初換日。僅用日期的卡片不校正真太陽時，臨近午夜出生時，可在完整命盤預覽中結合出生時間和地點核對。",
    ru: "Библиотека lunar-javascript переводит григорианскую дату в цикл знаков. Сутки меняются в местную гражданскую полночь. Например, 1990-01-01 даёт 丙寅 (Бин Инь). В некоторых школах отсчёт начинается в 23:00. Карточка без времени рождения не учитывает истинное солнечное время. Для рождения около полуночи сверьте время и место в полной карте.",
  }[locale];
  const schema = toolPageSchema({
    locale, title: copy.title, description: copy.description, heading: copy.heading,
    url: absoluteUrl(discoveryHref(locale)),
    faqs: [...copy.faqs, ...getProductSearchContent("discovery", locale).faqs.map(({question, answer}) => ({q: question, a: answer}))],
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
        current="discover"
        basePath="/discover"
        languageSlot={<DiscoveryLanguages locale={locale} />}
      />

      <div className={styles.hero}>
        <section className={styles.intro}>
          <p className={styles.label}>{copy.eyebrow}</p>
          <h1>{copy.heading}</h1>
          <p className={styles.lead}>{copy.intro}</p>
          <ul className={styles.features}>
            {copy.features.map(x => (
              <li key={x}>
                <Check size={14} />
                {x}
              </li>
            ))}
          </ul>
          <div className={styles.preview}>
            {["癸卯", "丙午", "辛巳"].map(p => {
              const c = cards.find(x => x.pillar === p)!;
              return (
                <figure key={p}>
                  <Image
                    src={c.image}
                    alt={c.name}
                    width={896}
                    height={1200}
                    sizes="(max-width:650px) 28vw, 130px"
                  />
                  <figcaption>{c.name}</figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        <BirthdayCardFinder
          key={`${locale}:${initialCard?.slug ?? "finder"}`}
          cards={cards}
          articleLabel={pillarCrossLinkCopy(locale).article}
          copy={copy.finder}
          locale={locale}
          initialCard={initialCard}
        />
      </div>

      <section className={styles.method}>
        <h2>{method}</h2><p>{methodText}</p>
      </section>
      <p className={styles.libraryBanner}>
        <a href={pillarLibraryHref(locale)}>{pillarLibraryCopy(locale).browse} →</a>
      </p>

      <ProductSearchContent product="discovery" locale={locale}
        firstLesson={{
          title: copy.nextTitle,
          body: <ol>{copy.steps.map(step => (
            <li key={step.title}><strong>{step.title}</strong>{step.body}</li>
          ))}</ol>,
        }}
        questions={copy.faqs} faqTitle={copy.faqTitle} />
      <SiteFooterV2 locale={locale} />
    </main>
  );
}
