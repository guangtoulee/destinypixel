import { SiteHeaderV2, SiteFooterV2 } from "@/components/v2/site-chrome";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { sectionHref, journalLanguageTags } from "@/lib/locale-links";
import { absoluteUrl, makePageMetadata } from "@/lib/seo";
import { guanyinPath, guanyinLots, guanyinLookup, guanyinSign } from "@/lib/sticks/guanyin";
import { publishedGuanyin } from "@/lib/sticks/guanyin-publication";
import s from "./collection.module.css";

const copy = {
  en: ["Guanyin fortune sticks", "Find a number from 1 to 100. Compare the opening line on your slip with the Hong Kong Chinese Temples Committee edition. Other temples may use a different order.", "Draw a stick", "Read in depth", "View source", "Read this lot", "English essays", "How to compare editions"],
  zh: ["观音灵签一百签", "按签号找到原诗与白话解意。本站依香港华人庙宇委员会版本排列，不同庙宇的编号可能不同，拿到纸签请先核对首句。", "在线抽签", "英文长解", "查看出处", "查看解意", "篇英文长解", "怎样核对签本"],
  "zh-TW": ["觀音靈籤一百籤", "按籤號找到原詩與白話解意。本站依香港華人廟宇委員會版本排列，不同廟宇的編號可能不同，拿到紙籤請先核對首句。", "線上抽籤", "英文長解", "查看出處", "查看解意", "篇英文長解", "怎樣核對籤本"],
  ru: ["100 жребиев Гуаньинь", "Найдите свой номер и сверьте первую строку с изданием Комитета китайских храмов Гонконга. В разных храмах нумерация может отличаться.", "Вытянуть жребий", "Разбор на английском", "Источник", "Краткий разбор", "статей на английском", "Как сравнить версии"],
};
type Props = {searchParams: Promise<{ locale?: string }>};
export async function generateMetadata({searchParams}: Props) {
  return makePageMetadata({
    path: guanyinPath, locale: (await searchParams).locale,
    title: "100 Guanyin Fortune Sticks by Number",
    description: "Look up Guanyin sticks 1–100. Compare the Chinese verse and its English rendering, find the temple source and explore selected in-depth readings.",
  });
}

export default async function Index({searchParams}: Props) {
  const locale = normalizeReportLocale((await searchParams).locale ?? "en");
  const [title, intro, draw, long, source, short, essays, compare] = copy[locale];
  const url = absoluteUrl(sectionHref(guanyinPath, locale));
  const schema = {
    "@context":"https://schema.org", "@type":"CollectionPage", url, name:title,
    description:intro, inLanguage:journalLanguageTags[locale],
    mainEntity:{"@type":"ItemList", numberOfItems:publishedGuanyin.length,
      itemListElement:publishedGuanyin.map((n, i) => ({
        "@type":"ListItem", position:i+1, url:absoluteUrl(guanyinPath + "/" + n), name:guanyinLots[n-1].title,
      }))},
  };
  const ranges = Array.from({length:10}, (_,i) => i*10+1);
  return <main className={s.page} data-server-localized lang={journalLanguageTags[locale]}>
    <SiteHeaderV2 locale={locale} current="sticks" basePath={guanyinPath}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <div className={s.wrap}>
      <header className={s.intro}>
        <span className={s.kicker}>DestinyPixel · {publishedGuanyin.length} {essays}</span>
        <h1>{title}</h1><p>{intro}</p>
        <div className={s.actions}><a href={sectionHref("/sticks",locale)}>{draw} ↗</a>
          <a href={sectionHref("/journal/fortune-stick-number-and-edition",locale)}>{compare} →</a></div>
      </header>
      <nav className={s.ranges} aria-label={title}>{ranges.map(n => <a key={n} href={"#range-"+n}>{n}–{n+9}</a>)}</nav>
      {ranges.map(n => <section className={s.group} id={"range-"+n} key={n}>
        <h2>{n}–{n+9}</h2>
        <ol start={n}>{guanyinLots.slice(n-1,n+9).map(row => {
          const sign = guanyinSign(row.n,locale);
          const article = guanyinPath + "/" + row.n;
          const ready = publishedGuanyin.includes(row.n);
          const href = guanyinLookup(row.n,locale);
          return <li key={row.n} id={"lot-"+row.n}>
            <a href={ready && locale==="en" ? article : href} className={s.title}>
              <span>{String(row.n).padStart(2,"0")}</span><strong>{sign.title}</strong>
            </a>
            <p lang="zh-Hant">{row.verse[0]} · {row.grade}</p>
            <div>{ready && <a href={article} hrefLang="en">{long} →</a>}<a href={href}>{short}</a><a href={row.url} hrefLang="zh-Hant">{source} ↗</a></div>
          </li>;
        })}</ol>
      </section>)}
    </div>
    <SiteFooterV2 locale={locale}/>
  </main>;
}
