"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { rankedZodiacEntries, zodiacRankingCategories, type ZodiacRankingCategory } from "@/lib/year2027/zodiac-ranking";
import type { AnnualEdition } from "@/lib/year2027/editions";
import type { ReportLocale } from "@/lib/report-i18n";
import { sectionHref } from "@/lib/locale-links";
import styles from "./zodiac-ranking.module.css";

function Stars({ value, lang }: { value: number; lang: ReportLocale }) {
  return <span className={styles.starRating} role="img" aria-label={lang === "ru" ? `${value} из 5` : lang === "zh-TW" ? `${value} 星，滿分 5 星` : lang === "zh" ? `${value} 星，满分 5 星` : `${value} out of 5 stars`}>
    <span aria-hidden="true"><span>{"★".repeat(value)}</span><span className={styles.emptyStars}>{"☆".repeat(5 - value)}</span></span>
    <span className={styles.starNumber} aria-hidden="true">{value}/5</span>
  </span>;
}

export function ZodiacRanking({ lang, edition }: { lang: ReportLocale; edition: AnnualEdition }) {
  const [category, setCategory] = useState<ZodiacRankingCategory>("overall");
  const [changed, setChanged] = useState(false);
  const { ranking: c, animals } = edition;
  const chinese = lang === "zh" || lang === "zh-TW";
  const taiSuiLocale = chinese ? "zh" : "en";
  const ranked = rankedZodiacEntries(category);
  return <section className={styles.section} id="zodiac-ranking" aria-labelledby="zodiac-ranking-title" data-zodiac-ranking>
    <div className={styles.heading}><div><p className={styles.eyebrow}>{c.eyebrow}</p><h2 id="zodiac-ranking-title">{c.title}</h2><p className={styles.intro}>{c.intro}</p></div><span className={styles.headingMark} aria-hidden="true">未<span>2027</span></span></div>
    <p className={styles.boundary}>{c.boundary}</p>
    <div className={styles.sort} role="group" aria-label={c.sort}>{zodiacRankingCategories.map(key => <button key={key} type="button" aria-pressed={category === key} onClick={() => { setCategory(key); setChanged(true); }}>{c.categories[key]}</button>)}</div>
    <p className={styles.srOnly} role="status" aria-live="polite">{changed ? `${c.categories[category]} · ${c.updated}` : ""}</p>
    <ol className={styles.grid} aria-label={`${c.categories[category]} · ${c.title}`}>
      {ranked.map(entry => <li key={entry.id} className={styles.card} data-zodiac={entry.id}>
        <div className={styles.cardTop}><span className={styles.place}>{chinese ? `${entry.tied ? c.tied : ""}第 ${entry.rank} ${c.rank}` : `${entry.tied ? `${c.tied} · ` : ""}${c.rank} ${entry.rank}`}</span><span className={styles.branch} aria-hidden="true">{entry.branch}</span></div>
        <div className={styles.animal}><h3>{animals[entry.id].name}</h3><span>{animals[entry.id].relation}</span></div>
        <dl className={styles.ratings}>{zodiacRankingCategories.map(key => <div key={key} data-selected={key === category || undefined}><dt>{c.categories[key]}</dt><dd><Stars value={entry.ratings[key].stars} lang={lang} /><p>{animals[entry.id].notes[key]}</p></dd></div>)}</dl>
        <details className={styles.basis}><summary>{c.basis}<span aria-hidden="true">+</span></summary><p>{animals[entry.id].basis}</p></details>
      </li>)}
    </ol>
    <details className={styles.method} open><summary>{c.method}<span aria-hidden="true">+</span></summary><div><p>{c.methodIntro}</p><p>{c.methodMore}</p><p className={styles.limits}>{c.limits}</p><div className={styles.sourceLinks}><strong>{c.sources}</strong><a href="https://zh.wikisource.org/wiki/三命通會/卷二" target="_blank" rel="noreferrer">{c.classic} <ArrowUpRight size={12} aria-hidden="true" /></a><a href="https://zh.wikisource.org/wiki/六壬大全/1" target="_blank" rel="noreferrer">{c.breaks} <ArrowUpRight size={12} aria-hidden="true" /></a></div></div></details>
    <div className={styles.next}><p>{c.footer}</p><nav aria-label={c.explore}><a href={sectionHref("/journal/ben-ming-nian-tai-sui", taiSuiLocale)} hrefLang={chinese ? "zh-Hans" : "en"} data-analytics-entry="taisui_guide">{c.guide}{lang === "zh-TW" ? "（簡體）" : lang === "ru" ? " (англ.)" : ""}<span aria-hidden="true"><ArrowUpRight size={16} /></span></a><a href="#your-year" data-analytics-entry="year_2027_personal">{c.personal}<span aria-hidden="true"><ArrowUpRight size={16} /></span></a><a href={sectionHref("/taisui", taiSuiLocale)} hrefLang={chinese ? "zh-Hans" : "en"} data-analytics-entry="taisui_peace">{c.peace}{lang === "zh-TW" ? "（簡體）" : ""}<span aria-hidden="true"><ArrowUpRight size={16} /></span></a></nav></div>
  </section>;
}
