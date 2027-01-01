import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Compass, Diamond, MoonStar, Film } from "lucide-react";
import { AmbientAstrolabe, SiteFooterV2, SiteHeaderV2 } from "@/components/v2/site-chrome";
import ObservatoryPlate from "@/components/v2/observatory-plate";
import DirectoryFinder from "@/components/directory-finder";
import { absoluteUrl, makePageMetadata, routeSeo, siteName } from "@/lib/seo";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { journalLanguageTags, journalToolsHref } from "@/lib/journal-locales";
import { sectionHref } from "@/lib/section-journeys";
import { browseDirectory, type ToolGroup } from "@/lib/tool-directory";
import { currentHomeReportOffer } from "@/lib/product-facts-server";
import styles from "./tools.module.css";

type PageProps = { searchParams?: Promise<{ locale?: string }> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  return makePageMetadata({ ...routeSeo.tools, locale: normalizeReportLocale((await searchParams)?.locale ?? "en") });
}

const copy = {
  en: {
    label: "Tool directory", title: "What would you like to explore?",
    intro: "See what each tool does and what you’ll need to get started.",
    groups: ["Ask a question", "Read your birth details", "Love and the year ahead", "Look a little closer", "Galleries and studios"],
    facts: "Methods, prices and privacy", journal: "Read the guides", learn: "Related guides in English",
  },
  zh: {
    label: "全部工具", title: "今天，想了解什么？",
    intro: "先看看能得到什么、需要准备什么，再挑一项开始。",
    groups: ["心里有件事", "从生日认识自己", "关系与流年", "观察与自省", "画廊与工坊"],
    facts: "查看方法、费用和隐私说明", journal: "去阅读馆", learn: "英文指南",
  },
  "zh-TW": {
    label: "全部工具", title: "今天，想了解什麼？",
    intro: "先看看能得到什麼、需要準備什麼，再挑一項開始。",
    groups: ["心裡有件事", "從生日認識自己", "關係與流年", "觀察與自省", "畫廊與工坊"],
    facts: "查看方法、費用和隱私說明", journal: "前往閱讀館", learn: "英文指南",
  },
  ru: {
    label: "Все инструменты", title: "Что хочется узнать?",
    intro: "Посмотрите, что даст каждый инструмент и какие данные понадобятся.",
    groups: ["Задать вопрос", "По дате рождения", "Отношения и год вперёд", "Самонаблюдение", "Галереи и мастерские"],
    facts: "Методы, цены и приватность", journal: "Перейти к статьям", learn: "Статьи на английском",
  },
};
const groups: ToolGroup[] = ["question", "birth", "relationships", "observe", "gallery"];

export default async function ToolsPage({ searchParams }: PageProps) {
  const locale = normalizeReportLocale((await searchParams)?.locale ?? "en");
  const text = copy[locale];
  const items = browseDirectory(locale, currentHomeReportOffer());
  const catalogue = groups.map(group => items.filter(item => item.group === group));
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${siteName} · ${text.label}`,
    description: text.intro,
    url: absoluteUrl(journalToolsHref(locale)),
    inLanguage: journalLanguageTags[locale],
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: catalogue.flat().map((tool, index) => ({
        "@type": "ListItem", position: index + 1, name: tool.name, url: absoluteUrl(tool.href),
      })),
    },
  };
  return (
    <main className={styles.page} lang={journalLanguageTags[locale]} data-server-localized>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <AmbientAstrolabe tone="parchment" />
      <SiteHeaderV2 locale={locale} current="tools" basePath="/tools" />
      <div className={styles.shell} id="directory">
        <div className={styles.heading}>
          <span><Compass size={16} aria-hidden />{text.label}</span>
          <h1>{text.title}</h1>
          <p>{text.intro}</p>
        </div>
        <DirectoryFinder key={locale} locale={locale} scope="tools">
          {catalogue.map((cards, i) => (
            <section key={groups[i]} className={styles.section} aria-labelledby={groups[i]}>
              <h2 id={groups[i]}><small aria-hidden>0{i + 1}</small>{text.groups[i]}</h2>
              <div className={styles.rows}>
                {cards.map(({key, name, result, prepare, href, lang}) => (
                  <a key={key} href={href} hrefLang={journalLanguageTags[lang]}
                     data-analytics-tool={key} data-analytics-location="tools" className={styles.row}>
                    <div className={styles.thumb} data-tool={key} aria-hidden>
                      {key === "dreams" ? <MoonStar /> : key === "atelier" ? <Diamond /> : key === "motion" ? <Film />
                        : <ObservatoryPlate room={key === "xingpan" ? "birth-map" : key} />}
                    </div>
                    <div>
                      <h3>{name}</h3>
                      <p>{result}</p>
                      <small>{prepare}</small>
                    </div>
                    <ArrowUpRight size={17} aria-hidden />
                  </a>
                ))}
              </div>
            </section>
          ))}
        </DirectoryFinder>
        <aside className={styles.reference}>
          <a href={sectionHref("/product-facts", locale)}>{text.facts} <ArrowUpRight size={15} aria-hidden /></a>
          <a href={sectionHref("/journal", locale)}><BookOpen size={16} aria-hidden />{text.journal}</a>
          {locale === "en" && (
            <details>
              <summary>{text.learn}</summary>
              <Link prefetch={false} href="/learn">All English guides</Link>
              <Link prefetch={false} href="/learn/guanyin-fortune-sticks">Guanyin fortune sticks</Link>
              <Link prefetch={false} href="/learn/bazi-love-compatibility">BaZi love compatibility</Link>
              <Link prefetch={false} href="/insights/i-ching-vs-tarot">I Ching vs Tarot</Link>
              <Link prefetch={false} href="/learn/chinese-palm-reading-vs-western">Chinese vs Western palmistry</Link>
            </details>
          )}
        </aside>
      </div>
      <SiteFooterV2 locale={locale} />
    </main>
  );
}
