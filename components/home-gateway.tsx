import { libraryLabel, dreamHref } from "@/lib/dreams/paths";
import { homeCopy } from "./v2/home-copy";
import OrbitEntry from "@/components/orbit/entry";
import { ArrowUpRight, BookOpen, CircleDotDashed, Coins, MoonStar, GalleryHorizontalEnd, Waypoints } from "lucide-react";
import type { ReactNode } from "react";
import ObservatoryPlate from "@/components/v2/observatory-plate";
import { AmbientAstrolabe, SiteFooterV2, SiteHeaderV2 } from "@/components/v2/site-chrome";
import {
  HomeHero,
  type PillarMiniPreview,
} from "@/components/v2/home-hero-interactive";
import { getPillarDisplay } from "@/lib/bazi-totems";
import { getDayPillarCards } from "@/lib/day-pillar-cards";
import { welcomeCopy, followUpPrice } from "@/lib/welcome-copy";
import { homeOfferCopy, type HomeReportOffer } from "@/lib/home-offer";
import { journalLanguageTags, toTraditional } from "@/lib/journal-locales";
import type { ReportLocale } from "@/lib/report-i18n";
import { sectionHref } from "@/lib/section-journeys";
import { studioEntry } from "@/lib/tarot-studio/entry";
import styles from "./home-gateway.module.css";

function shortenSnippet(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars).replace(/[.,;，。；、\s]+$/, "")}…`;
}

const dreamFeature = {
  en: {
    intro: "Dreamed of a snake or a loose tooth? Compare scenes from Chinese classics or describe your own dream for an AI reading.",
    browse: "Browse dreams", ask: "Ask about my dream",
  },
  zh: {
    intro: "梦见蛇、掉牙或飞翔？看看古籍里怎么写，比较不同情境，也可以写下自己的梦，让 AI 帮你解读。",
    browse: "查梦境", ask: "解读我的梦",
  },
  "zh-TW": {
    intro: "夢見蛇、掉牙或飛翔？看看古籍裡怎麼寫，比較不同情境，也可以寫下自己的夢，讓 AI 幫你解讀。",
    browse: "查夢境", ask: "解讀我的夢",
  },
};

export default function HomeGateway({
  locale,
  reportOffer,
  children,
}: {
  locale: ReportLocale;
  reportOffer: HomeReportOffer;
  children: ReactNode;
}) {
  const offer = homeOfferCopy(locale);
  const c = labels[locale];

  const cards = getDayPillarCards(locale);
  const snippetLimit = locale === "zh" || locale === "zh-TW" ? 56 : 112;
  const previews: Record<string, PillarMiniPreview> = {};

  cards.forEach((card, index) => {
    const display = getPillarDisplay(card.pillar, locale);
    const master = locale === "zh-TW" ? toTraditional(display.stemMeaning) : display.stemMeaning;
    const animal = locale === "zh-TW" ? toTraditional(display.animal) : display.animal;
    previews[card.pillar] = {
      pillar: card.pillar,
      cycleIndex: index + 1,
      slug: card.slug,
      name: card.name,
      master,
      animal,
      snippet: shortenSnippet(card.essence, snippetLimit),
    };
  });

  const yearHref = sectionHref("/2027", locale);
  const studio = studioEntry(locale);

  return (
    <main className={styles.home} lang={journalLanguageTags[locale]} data-server-localized>
      <AmbientAstrolabe tone="parchment" />
      <SiteHeaderV2 locale={locale} basePath="/" />

      <HomeHero copy={homeCopy(locale)} locale={locale} pillars={previews} />

      <section className={styles.highlights} aria-labelledby="observatory-heading">
        <div className={styles.sectionTitle}>
          <h2 id="observatory-heading">{c.heading}</h2>
          <a href={sectionHref("/tools", locale)}>{c.all}<ArrowUpRight size={16} aria-hidden /></a>
        </div>
        <a className={styles.studio} href={studio.href} hrefLang={journalLanguageTags[studio.lang]} data-home-path="tarot-studio">
          <span className={styles.fan} aria-hidden><i /><i /><i /></span>
          <div><h3>{studio.title}</h3><p>{c.studio}</p></div>
          <ArrowUpRight size={22} strokeWidth={1.6} aria-hidden />
        </a>
        <div className={styles.cards}>
          {(["tarot", "sticks", "astrology", "compatibility"] as const).map(key => (
            <a key={key} href={sectionHref(`/${key}`, locale)} data-home-path={key}>
              <ObservatoryPlate room={key} locale={locale} />
              <h3>{c[key][0]}<ArrowUpRight size={17} strokeWidth={1.6} aria-hidden /></h3>
              <p>{c[key][1]}</p>
            </a>
          ))}
        </div>
        {locale !== "ru" && (
          <section className={styles.dreams} aria-labelledby="dreams-heading">
            <h3 id="dreams-heading"><MoonStar size={26} strokeWidth={1.5} aria-hidden />{libraryLabel[locale]}</h3>
            <p>{dreamFeature[locale].intro}</p>
            <div>
              <a href={dreamHref(locale)} data-home-path="dreams">
                {dreamFeature[locale].browse}<ArrowUpRight size={17} aria-hidden />
              </a>
              <a href={dreamHref(locale) + "#interpret"}>
                {dreamFeature[locale].ask}<ArrowUpRight size={17} aria-hidden />
              </a>
            </div>
          </section>
        )}
        <nav className={styles.more} aria-label={c.more}>
          {([
            ["iching", Coins], ["discover", GalleryHorizontalEnd],
            ["atelier", Waypoints], ["journal", BookOpen], ["year", CircleDotDashed],
          ] as const).map(([key, Icon]) => (
            <a key={key} href={key === "year" ? yearHref : sectionHref(`/${key}`, locale)}
              data-analytics-entry={key === "year" ? "home" : undefined}
              hrefLang={key === "year" ? journalLanguageTags[locale] : undefined}
              data-home-path={key}>
              <Icon size={17} strokeWidth={1.6} aria-hidden />{c[key]}
            </a>
          ))}
        </nav>
      </section>

      <OrbitEntry locale={locale} />
      <section className={styles.report} aria-labelledby="fusion-report-heading">
        <div>
          <h2 id="fusion-report-heading">{c.report}</h2>
          <p>{c.method}</p>
          {reportOffer.firstFree && <a className={styles.welcome} href={locale.startsWith("zh")?"/account?locale=zh&join=1":"/account?join=1"}>{welcomeCopy(locale).gift} <ArrowUpRight size={17} aria-hidden /></a>}
          <p className={styles.offer}>
            {reportOffer.available && reportOffer.amount
              ? reportOffer.firstFree ? followUpPrice(locale,reportOffer.amount) : offer.note.replace("{price}", reportOffer.amount) : offer.unavailable}{" "}
            <a href={sectionHref("/product-facts", locale)}>{offer.details}<ArrowUpRight size={14} aria-hidden /></a>
          </p>
        </div>
        {children}
      </section>
      <SiteFooterV2 locale={locale} />
    </main>
  );
}

const zh = {
  heading: "此刻，想了解什么？", all: "全部工具", more: "更多探索",
  tarot: ["山湖塔罗", "自己洗牌、选牌，逐张看牌意。"],
  studio: "自由摆牌，查阅 78 张牌义，写下你的日记。",
  sticks: ["求签问事", "选签筒抽一支签，或按签号解签。"],
  astrology: ["本命星盘", "看太阳、月亮和上升落在哪里。"],
  compatibility: ["八字合盘", "对照两人五行，时辰可选未知。"],
  iching: "易经六爻", discover: "六十日柱", journal: "原创文章", atelier: "手串工坊", year: "2027 流年",
  report: "绘制你的出生图谱",
  method: "填写出生日期、时间与城市，按真太阳时排出四柱，再对照五行分布与西方星盘。",
};

const labels: Record<ReportLocale, typeof zh> = {
  zh,
  "zh-TW": JSON.parse(toTraditional(JSON.stringify(zh)).replaceAll("簽", "籤")),
  en: {
    heading: "Choose a reading", all: "All tools", more: "More to explore",
    tarot: ["Tarot reading", "Shuffle, choose a spread and turn over each card."],
    studio: "Lay out cards, explore all 78 meanings and keep a private journal.",
    sticks: ["Fortune sticks", "Draw a temple stick or look up a number you have."],
    astrology: ["Birth chart", "Find your Sun, Moon and rising signs."],
    compatibility: ["BaZi compatibility", "Compare your Five Elements. Birth times optional."],
    iching: "I Ching", discover: "60 Day Pillars", journal: "Journal", atelier: "Bracelet studio", year: "2027 guide",
    report: "Create your birth map",
    method: "Add your local birth time and city. See your Four Pillars adjusted for true solar time alongside your Western natal chart.",
  },
  ru: {
    heading: "Что вам интересно?", all: "Все инструменты", more: "Другие разделы",
    tarot: ["Расклад Таро", "Перемешайте колоду и открывайте карты по одной."],
    studio: "Свободные расклады, значения 78 карт и личный дневник.",
    sticks: ["Храмовые жребии", "Вытяните палочку или найдите знак по номеру."],
    astrology: ["Натальная карта", "Узнайте знаки Солнца, Луны и асцендента."],
    compatibility: ["Совместимость", "Сравните пять стихий Бацзы. Время можно не знать."],
    iching: "И цзин", discover: "60 столпов дня", journal: "Журнал", atelier: "Браслеты", year: "Гид 2027",
    report: "Составьте свою карту рождения",
    method: "Укажите дату, время и город рождения. Сравните четыре столпа по истинному солнечному времени с западной натальной картой.",
  },
};
