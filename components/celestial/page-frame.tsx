import type { ReactNode } from "react";
import type { ReportLocale } from "@/lib/report-i18n";
import {
  celestialCopy,
  celestialHref,
} from "@/lib/celestial/copy";
import { absoluteUrl } from "@/lib/seo";
import { journalLanguageTags } from "@/lib/locale-links";
import { CelestialSearchContent } from "./search-content";
import { toolPageUpdatedAt } from "@/lib/tool-page-schema";
import { celestialContentUpdatedAt, celestialSearchContent } from "@/lib/celestial/search-content";
import SiteFunctionLinks from "@/components/site-function-links";
import "./celestial.css";
import "./tarot-workspace.css";
import { TarotHeader, TarotNavigation } from "@/components/tarot-navigation";
import { tarotWorkspaceCopy } from "@/lib/tarot-workspace-copy";
import { TarotScene } from "./tarot-scene";

export function CelestialPageFrame({
  kind,
  locale,
  children,
}: {
  kind: "astrology" | "tarot";
  locale: ReportLocale;
  children: ReactNode;
}) {
  const c = celestialCopy(locale),
    astro = kind === "astrology",
    path = `/${kind}`,
    title = astro ? c.astroTitle : c.tarotTitle,
    description = astro ? c.astroDescription : c.tarotDescription;
  const tableCopy = tarotWorkspaceCopy(locale);
  const url = absoluteUrl(celestialHref(path, locale));
  const allFaqs = [
    ...celestialSearchContent(kind, locale).faqs,
    ...(astro ? c.astroFaqs : c.tarotFaqs),
  ];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#tool`,
        name: title,
        description,
        url: absoluteUrl(celestialHref(path, locale)),
        inLanguage: journalLanguageTags[locale],
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: journalLanguageTags[locale],
        dateModified: astro ? celestialContentUpdatedAt : toolPageUpdatedAt,
        mainEntity: { "@id": `${url}#tool` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: journalLanguageTags[locale],
        mainEntity: allFaqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: c.home,
            item: absoluteUrl(celestialHref("/", locale)),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: astro ? c.astrology : c.tarot,
            item: url,
          },
        ],
      },
    ],
  };

  return (
    <main
      className={`cel-page ${astro ? "cel-astrology-page" : "cel-tarot-page"}`}
      lang={journalLanguageTags[locale]}
      data-server-localized
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      {!astro && <TarotScene />}
      <div className="cel-shell">
        <TarotHeader
          locale={locale}
          path={path}
          edition={astro ? "ASTROLOGY" : "TAROT"}
        />
        {!astro && <TarotNavigation locale={locale} current="table" />}
        <section className="cel-hero">
          <div className="cel-hero-copy">
            <p className="cel-kicker">
              {astro ? c.free : tableCopy.eyebrow}
            </p>
            <h1>{astro ? c.astroHeading : tableCopy.title}</h1>
            <p className="cel-hero-intro">
              {astro ? c.astroIntro : tableCopy.intro}
            </p>
          </div>
        </section>
        <div id="topic-tool" className="cel-topic-tool" tabIndex={-1}>
          {children}
        </div>
        <CelestialSearchContent kind={kind} locale={locale} />
        <details className="tarot-other-themes">
          <summary>{tableCopy.others} <span aria-hidden="true">＋</span></summary>
          <SiteFunctionLinks current={kind} locale={locale} />
        </details>
        <footer className="cel-footer">
          <a href={celestialHref("/", locale)}>DestinyPixel</a>
          <nav>
            <a href={celestialHref("/astrology", locale)}>{c.astrology}</a>
            <a href={celestialHref("/tarot", locale)}>{c.tarot}</a>
            <a href={celestialHref("/compatibility", locale)}>
              {locale.startsWith("zh")
                ? locale === "zh-TW"
                  ? "八字合盤"
                  : "感情适配"
                : locale === "ru"
                  ? "Совместимость"
                  : "Compatibility"}
            </a>
            <a href={celestialHref("/sticks", locale)}>
              {locale.startsWith("zh")
                ? locale === "zh-TW"
                  ? "靈籤"
                  : "灵签"
                : locale === "ru"
                  ? "Жребий"
                  : "Temple sticks"}
            </a>
          </nav>
        </footer>
      </div>
    </main>
  );
}
