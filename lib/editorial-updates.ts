import tarotReadingPracticeBatch4 from "@/content/tarot-reading-practice-batch4-20261215/revisions.json";
import tarotReadingPracticeBatch3 from "@/content/tarot-reading-practice-batch3-20261214/revisions.json";
import tarotReadingPracticeBatch2 from "@/content/tarot-reading-practice-batch2-20261211/revisions.json";
import tarotReadingPracticeRevision from "@/content/tarot-reading-practice-20261211/revisions.json";
import threeCardPracticeRevision from "@/content/three-card-practice-20261229/revisions.json";
import guanyinEditionRevision from "@/content/guanyin-editions-20261225/revisions.json";
import drawRevision from "@/content/tarot-draw-20261222/revisions.json";
import spreadChoiceRevision from "@/content/tarot-spread-choice-20261204/revisions.json";
import twoPentaclesPlayRevision from "@/content/two-pentacles-play-20261110/revisions.json";
import interpretationFitRevision from "@/content/three-card-interpretation-fit-20261107/revisions.json";
import twoSwordsRevision from "@/content/two-swords-update-20261106/revisions.json";
import kingPentaclesRevision from "@/content/king-pentacles-update-20261105/revisions.json";
import revisions from "@/content/encyclopedia-samples-20261011/revisions.json";
import peopleRevisions from "@/content/day-pillar-people/revisions.json";
import secondBatchRevisions from "@/content/day-pillar-people/second-batch-revisions.json";
import queenSwordsRevision from "@/content/queen-swords-update-20261023/revisions.json";
import hangedManRevision from "@/content/hanged-man-update-20261024/revisions.json";
import starRevision from "@/content/star-update-20261025/revisions.json";
import questionScopeRevision from "@/content/three-card-question-scope-20261030/revisions.json";
import eightSwordsRevision from "@/content/eight-swords-update-20261102/revisions.json";
import judgementRevision from "@/content/judgement-update-20261103/revisions.json";
import moonRevision from "@/content/moon-update-20261103/revisions.json";
import sunRevision from "@/content/sun-update-20261103/revisions.json";
import sevenCupsRevision from "@/content/seven-cups-update-20261103/revisions.json";
import towerRevision from "@/content/tower-update-20261104/revisions.json";
import devilRevision from "@/content/devil-update-20261104/revisions.json";
import temperanceRevision from "@/content/temperance-update-20261105/revisions.json";
import worldRevision from "@/content/world-update-20261106/revisions.json";
import deathRevision from "@/content/death-update-20261107/revisions.json";
import hangedManPollackRevision from "@/content/hanged-man-update-20261108/revisions.json";
import justiceRevision from "@/content/justice-update-20261109/revisions.json";
import wheelRevision from "@/content/wheel-update-20261110/revisions.json";
import hermitRevision from "@/content/hermit-update-20261111/revisions.json";
import strengthRevision from "@/content/strength-update-20261112/revisions.json";
import chariotRevision from "@/content/chariot-update-20261113/revisions.json";
import { hexagramIds } from "./hexagram-learning/identity";
import { trigramIds, trigramSlug } from "./trigram-learning/identity";
import { dayPillarCycle, pillarArticleSlug } from "./day-pillar-library";
import type { ReportLocale } from "@/lib/report-i18n";

type Revision = { notes: Partial<Record<ReportLocale, string>> };
const portraitNotes: Record<ReportLocale, string> = {
  en: "Added hidden stems, Na Yin, relationship and work exercises, a 2027 Ding Wei prompt and a colour palette for this pillar.",
  zh: "补充藏干与纳音对照、婚恋及职场练习、2027 丁未年提示与日干配色。",
  "zh-TW": "補充藏干與納音對照、婚戀及職場練習、2027 丁未年提示與日干配色，並附上公開生日對照。",
  ru: "Добавлены скрытые стволы, На-инь, сверенные даты рождения, упражнения для отношений и работы, ориентир на 2027 год и палитра.",
};
const portraitRevision = {
  updatedAt: "2026-12-21",
  articles: Object.fromEntries(dayPillarCycle.map(pillar => [pillarArticleSlug(pillar), { notes: portraitNotes }])),
};
// Only these three editions changed. Russian portraits keep their earlier revision.
function readingNotes(slugs: string[], notes: Record<Exclude<ReportLocale, "ru">, string>) {
  return Object.fromEntries(slugs.map(slug => [slug, { notes }]));
}

const readingRevision = {
  updatedAt: "2026-12-24",
  articles: {
    ...readingNotes(dayPillarCycle.map(pillarArticleSlug), {
      en: "Rewrote this Day Pillar portrait with examples from everyday conversations and relationships.",
      zh: "重写了这篇日柱解读，用日常相处中的小事来谈性格和习惯。",
      "zh-TW": "重新寫了這篇日柱解讀，從日常相處的小事談性格與習慣。",
    }),
    ...readingNotes(hexagramIds, {
      en: "Added the numbered figure and a folk reading from Jin Qian Ke.",
      zh: "补入《象传》和朱熹的注解，另列《金钱课》的民间讲法。",
      "zh-TW": "補入《象傳》和朱熹的註解，另列《金錢課》的民間講法。",
    }),
    ...readingNotes(trigramIds.map(trigramSlug), {
      en: "Added a new story and compared hexagrams that share this trigram.",
      zh: "换了一个日常故事，也对照了这三爻在不同卦里的位置。",
      "zh-TW": "換了一個生活故事，也對照了這三爻在不同卦裡的位置。",
    }),
    hexagrams: { notes: { en: "Updated the summaries of all 64 hexagrams.", zh: "更新了六十四卦的简介。", "zh-TW": "更新了六十四卦的簡介。" } },
    trigrams: { notes: { en: "Updated all eight trigram summaries.", zh: "更新了八个三爻卦的简介。", "zh-TW": "更新了八個三爻卦的簡介。" } },
  },
};

const registries: { updatedAt: string; articles: Record<string, Revision> }[] = [threeCardPracticeRevision, guanyinEditionRevision, readingRevision, drawRevision, portraitRevision, tarotReadingPracticeBatch4, tarotReadingPracticeBatch3, tarotReadingPracticeBatch2, tarotReadingPracticeRevision, spreadChoiceRevision, chariotRevision, strengthRevision, hermitRevision, twoPentaclesPlayRevision, wheelRevision, justiceRevision, hangedManPollackRevision, interpretationFitRevision, deathRevision, twoSwordsRevision, worldRevision, kingPentaclesRevision, temperanceRevision, devilRevision, towerRevision, sevenCupsRevision, sunRevision, moonRevision, judgementRevision, eightSwordsRevision, questionScopeRevision, starRevision, hangedManRevision, queenSwordsRevision, secondBatchRevisions, peopleRevisions, revisions];

/** A date applies only to the language actually edited in this revision. */
export function editorialUpdate(slug: string, locale: ReportLocale) {
  for (const registry of registries) {
    if (!Object.hasOwn(registry.articles, slug)) continue;
    const note = registry.articles[slug]?.notes[locale];
    if (note) return { updatedAt: registry.updatedAt, note };
  }
  return undefined;
}

export function editorialModifiedAt(slug: string, locale: ReportLocale, previous: string) {
  return editorialUpdate(slug, locale)?.updatedAt ?? previous;
}
