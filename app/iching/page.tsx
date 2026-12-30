import Link from "next/link";
import { cookies } from "next/headers";
import { destinyMemberSessionCookie } from "@/lib/member-store";
import { dailyLimit } from "@/lib/iching/quota";
import { focusLibrary } from "@/lib/iching/focus-library";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { IChingWorkbench } from "@/components/iching-workbench";
import { JournalFooter } from "@/components/journal-chrome";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { journalLanguageTags } from "@/lib/journal-locales";
import { SiteHeaderV2 } from "@/components/v2/site-chrome";
import { hexagramCatalog } from "@/lib/hexagram-learning/metadata";
import { hexagramHref } from "@/lib/hexagram-learning/paths";
import { toolPageSchema } from "@/lib/tool-page-schema";
import { ichingCopy, ichingBranches, ichingFaqs, ichingTrigrams } from "@/lib/iching/copy";
import { ichingHref, trigramLibraryHref } from "@/lib/iching/paths";
import { ichingMetadata } from "@/lib/iching/metadata";
import { absoluteUrl } from "@/lib/seo";
import pageStyles from "./iching.module.css";

type Props = { searchParams?: Promise<{ locale?: string; cast?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const locale = normalizeReportLocale((await searchParams)?.locale ?? "en");
  const meta = ichingMetadata(locale);
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      images: ["/opengraph-image"],
    },
    twitter: {
      ...meta.twitter,
      card: "summary_large_image",
      images: ["/opengraph-image"],
    },
  };
}

export default async function IChingPage({ searchParams }: Props) {
  const params = await searchParams;
  const locale = normalizeReportLocale(params?.locale ?? "en");
  // Only the six valid line values may pass into a shared reading.
  const cast = typeof params?.cast === "string" ? params.cast.trim() : "";
  const initialLines = /^[6-9](,[6-9]){5}$/.test(cast) ? cast.split(",").map(Number) : undefined;
  const c = ichingCopy(locale);
  const faqs = ichingFaqs(locale);
  const schema = toolPageSchema({
    locale,
    url: absoluteUrl(ichingHref(locale)),
    title: c.title,
    description: c.description,
    heading: c.heading,
    category: "EducationalApplication",
    faqs,
  });

  return (
    <main className={pageStyles.page} lang={journalLanguageTags[locale]} data-server-localized>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />

      <SiteHeaderV2 locale={locale} basePath="/iching" current="iching" />

      <header className={pageStyles.hero}>
        <div>
          <p className={pageStyles.eyebrow}>{c.eyebrow}</p>
          <h1>{c.heading}</h1>
          <p className={pageStyles.intro}>{c.intro}</p>
          <div className={pageStyles.heroLinks}>
            <a href={trigramLibraryHref(locale)}>
              {c.trigrams} <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            <a href={hexagramHref(undefined, locale)}>
              {c.hexagrams} <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className={pageStyles.heroArt} aria-hidden="true">
          <div className={pageStyles.orbit} />
          <div className={pageStyles.heroHexagram}>
            {[1, 0, 1, 0, 1, 0].map((yang, i) => (
              <span key={i} data-yang={yang === 1}>
                <i />
                <i />
              </span>
            ))}
          </div>
          <span className={pageStyles.artNumber}>01 — 64</span>
          <span className={pageStyles.artSymbol}>䷿</span>
        </div>
      </header>

      <IChingWorkbench
        initialLines={initialLines}
        library={focusLibrary(locale)}
        dailyLimit={dailyLimit()}
        hasSession={(await cookies()).has(destinyMemberSessionCookie)}
        locale={locale}
        copy={c}
        catalog={hexagramCatalog(locale).map(({ kingWenNumber, displayName, plainSummary }) => ({
          kingWenNumber,
          displayName,
          plainSummary,
        }))}
        branches={ichingBranches(locale)}
        trigrams={ichingTrigrams[locale]}
      />

      <section className={pageStyles.learning} aria-labelledby="iching-learning">
        <div>
          <p className={pageStyles.eyebrow}>☰ ☱ ☲ ☳ ☴ ☵ ☶ ☷</p>
          <h2 id="iching-learning">{c.learning}</h2>
          <p>{c.learningIntro}</p>
        </div>
        <div className={pageStyles.learningCards}>
          {locale === "zh" && (
            <Link href="/journal/emperor-reversed-yu-to-jin?locale=zh">
              <span aria-hidden>䷏</span>
              起卦手记 · 卦刚发出去，他就回了消息
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          )}
          <a href={trigramLibraryHref(locale)}>
            <span>08</span>
            {c.trigrams}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
          <a href={hexagramHref(undefined, locale)}>
            <span>64</span>
            {c.hexagrams}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className={pageStyles.scope}>
        <h2>{c.scopeTitle}</h2>
        <p>{c.scope}</p>
        <p>{c.note}</p>
        {faqs.map(({ q, a }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <details>
          <summary>{c.yarrowTitle}</summary>
          <p>{c.yarrowBody}</p>
          <a
            href="https://zh.wikisource.org/wiki/易傳/繫辭上"
            target="_blank"
            rel="noopener noreferrer"
          >
            {c.yarrowSource} <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </details>
        <details>
          <summary>{c.sources}</summary>
          <a
            href="https://people.willamette.edu/~rloftus/Asia%20201/AS%20201%203CoinCasting.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            {c.coinsSource} <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a
            href="https://zh.wikisource.org/wiki/梅花易數/卷一"
            target="_blank"
            rel="noopener noreferrer"
          >
            {c.meihuaSource} <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a
            href="https://www.hko.gov.hk/tc/gts/time/stemsandbranches.htm"
            target="_blank"
            rel="noopener noreferrer"
          >
            {c.calendarSource} <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a
            href="https://zh.wikisource.org/zh/增刪卜易"
            target="_blank"
            rel="noopener noreferrer"
          >
            {c.liuyaoSource} <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </details>
      </section>

      <JournalFooter locale={locale} />
    </main>
  );
}
