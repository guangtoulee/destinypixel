import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, BookOpen, ChevronDown, SlidersHorizontal } from "lucide-react";
import { JournalFooter, JournalHeader } from "@/components/journal-chrome";
import DirectoryFinder from "@/components/directory-finder";
import { journalTopicIds, journalTopicHref, journalTopicLabels, journalTopicUi, normalizeJournalTopic } from "@/lib/journal-topics";
import { journalTopicEntries } from "@/lib/journal-topic-catalog";
import { hexagramHref } from "@/lib/hexagram-learning/paths";
import { trigramHref } from "@/lib/trigram-learning/paths";
import { tarotLearningHref } from "@/lib/tarot-learning/paths";
import { journalArticles, journalArticleLocales, journalHref, journalMetadata, normalizeJournalLocale } from "@/lib/journal";
import { editorialModifiedAt } from "@/lib/editorial-updates";
import { absoluteUrl, siteName } from "@/lib/seo";
import { journalUi, journalLanguageTags } from "@/lib/journal-locales";
import { pillarLibraryHref } from "@/lib/day-pillar-library";
import { getPillarImagePath } from "@/lib/archetype-assets";
import { tarotEducationCopy } from "@/lib/tarot-editorial/navigation";
import styles from "./journal.module.css";
import css from "./catalogue.module.css";

type PageProps = { searchParams?: Promise<{ locale?: string; topic?: string }> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const locale = normalizeJournalLocale(params?.locale);
  const metadata = journalMetadata(locale);
  // Filters aid discovery. The unfiltered journal remains the canonical index.
  return normalizeJournalTopic(params?.topic, locale) ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}

const indexCopy = {
  en: {
    title: "The reading room", intro: "Look up a symbol or learn how to read a whole chart, spread or verse.",
    collections: "Reference collections", library: ["Day Pillars", "Tarot cards", "Hexagrams", "Trigrams"],
    guides: "Practical guides", more: "Browse all topics",
  },
  zh: {
    title: "阅读馆", intro: "查一张牌、一卦、一个日柱，也可以从一篇指南开始，读懂自己的结果。",
    collections: "图鉴与索引", library: ["日柱图鉴", "塔罗牌义", "六十四卦", "八卦入门"],
    guides: "实用指南", more: "浏览全部主题",
  },
  "zh-TW": {
    title: "閱讀館", intro: "查一張牌、一卦、一個日柱，也可以從一篇指南開始，讀懂自己的結果。",
    collections: "圖鑑與索引", library: ["日柱圖鑑", "塔羅牌義", "六十四卦", "八卦入門"],
    guides: "實用指南", more: "瀏覽全部主題",
  },
  ru: {
    title: "Читальный зал", intro: "Найдите значение символа или узнайте, как читать натальную карту, расклад или стих.",
    collections: "Справочники", library: ["Столпы дня", "Карты Таро", "Гексаграммы", "Триграммы"],
    guides: "Практические руководства", more: "Все темы",
  },
};

export default async function JournalPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const locale = normalizeJournalLocale(params?.locale);
  const topic = normalizeJournalTopic(params?.topic, locale);
  const topicUi = journalTopicUi[locale];
  const labels = journalTopicLabels[locale];
  const entries = journalTopicEntries(locale);
  const selected = topic ? entries.filter(a => a.topics.includes(topic)) : [];
  const counts = Object.fromEntries(journalTopicIds.map(id => [id, entries.filter(a => a.topics.includes(id)).length]));
  const ui = journalUi[locale];
  const text = indexCopy[locale];
  const education = tarotEducationCopy[locale];
  const collections = [
    { href: pillarLibraryHref(locale), count: 60, images: ["甲子", "癸卯", "丙午"].map(getPillarImagePath) },
    { href: tarotLearningHref(undefined, locale)!, count: 78, images: ["fool", "high-priestess", "sun"].map(id => `/tarot/rws/${id}.webp`) },
    { href: hexagramHref(undefined, locale)!, count: 64, symbols: ["䷀", "䷊", "䷿"] },
    { href: trigramHref(undefined, locale), count: 8, symbols: ["☰", "☵", "☲"] },
  ].map((collection, i) => ({ ...collection, title: text.library[i] }));
  const guides = journalArticles.filter(article => !article.pillar && journalArticleLocales(article).includes(locale))
    .map(article => ({
      title: article.translations[locale].title,
      label: article.translations[locale].topic,
      date: editorialModifiedAt(article.slug, locale, article.updatedAt) || article.publishedAt,
      href: journalHref(locale, article.slug),
      education: article.kind === "education",
    })).sort((a,b) => b.date.localeCompare(a.date));
  const general = guides.filter(article => !article.education);
  const tarot = guides.filter(article => article.education);
  const list = topic ? selected : [...collections, ...general, ...tarot];
  const schema = {
    "@context": "https://schema.org", "@type": "CollectionPage",
    name: `${siteName} · ${text.title}`, url: absoluteUrl(journalHref(locale)), inLanguage: journalLanguageTags[locale],
    mainEntity: {
      "@type": "ItemList", numberOfItems: list.length,
      itemListElement: list.map(({title, href}, index) => ({
        "@type": "ListItem", position: index + 1, name: title, url: absoluteUrl(href),
      })),
    },
  };
  const filters = (
    <details className={css.filter}>
      <summary><SlidersHorizontal size={16} aria-hidden />{topic ? labels[topic] : topicUi.browse}<ChevronDown size={16} aria-hidden /></summary>
      <nav aria-label={topicUi.browse} data-topic-filter>
        <a href={journalTopicHref(locale)} aria-current={!topic ? "page" : undefined} data-topic-clear>{topicUi.all}</a>
        {journalTopicIds.filter(id => counts[id] > 0).map(id => (
          <a key={id} href={journalTopicHref(locale, id)} aria-current={topic === id ? "page" : undefined} data-topic={id}>
            {labels[id]}<small>{counts[id]}</small>
          </a>
        ))}
      </nav>
    </details>
  );

  return (
    <main className={styles.page} lang={journalLanguageTags[locale]} data-server-localized>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <JournalHeader locale={locale} topic={topic} />
      <div className={css.shell} id="topics">
        <div className={css.heading}>
          <span><BookOpen size={15} aria-hidden />{ui.journal}</span>
          <h1>{text.title}</h1>
          <p>{text.intro}</p>
        </div>
        <DirectoryFinder key={`${locale}-${topic}`} scope="journal" locale={locale} topic={topic} filter={filters}>
          {topic ? (
            <section className={css.section} id="topic-results" aria-labelledby="topic-results-title" data-topic-results={topic}>
              <div className={css.titleRow}>
                <h2 id="topic-results-title">{labels[topic]} <small>{topicUi.count(selected.length)}</small></h2>
                <a href={journalTopicHref(locale)}>{text.more}<ArrowUpRight size={16} aria-hidden /></a>
              </div>
              <div className={css.list}>
                {selected.map(article => (
                  <article key={article.slug} data-topic-result={article.slug}>
                    <a href={article.href}>
                      <h3>{article.title}</h3>
                      <ArrowUpRight aria-hidden size={17} />
                    </a>
                  </article>
                ))}
              </div>
            </section>
          ) : <>
            <nav aria-label={text.collections} className={css.shelf}>
              {collections.map(({title, count, href, images, symbols}) => (
                <a href={href} key={href} data-count={count}>
                  <div className={css.art} aria-hidden>
                    {images?.map(src => <Image key={src} src={src} alt="" width={74} height={113} sizes="74px" />)}
                    {symbols?.map(symbol => <span key={symbol}>{symbol}</span>)}
                  </div>
                  <div><small>{count.toString().padStart(2,"0")}</small>{title}<ArrowUpRight size={15} aria-hidden /></div>
                </a>
              ))}
            </nav>
            {[
              { title: text.guides, articles: general, id: "guides" },
              { title: education.title, articles: tarot, id: "tarot-education" },
            ].map(({title, articles, id}) => (
              <section key={id} className={css.section} id={id} aria-labelledby={`${id}-title`}>
                <div className={css.titleRow}>
                  <h2 id={`${id}-title`}>{title}</h2>
                  {id === "tarot-education" && <a href={tarotLearningHref("sun", locale)}>{education.sun}<ArrowUpRight size={16} aria-hidden /></a>}
                </div>
                <div className={css.list}>
                  {articles.map(article => (
                    <article key={article.href}>
                      <a href={article.href}>
                        <div className={css.meta}>{article.label}<time dateTime={article.date}>{article.date}</time></div>
                        <h3>{article.title}</h3>
                        <ArrowUpRight aria-hidden size={17} />
                      </a>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </>}
        </DirectoryFinder>
      </div>
      <aside className={styles.editorialNote}><span>{ui.editorial}</span><p>{ui.editorialBody}</p></aside>
      <JournalFooter locale={locale} />
    </main>
  );
}
