import en from "@/content/hexagrams/readings-en.json";
import zh from "@/content/hexagrams/readings-zh.json";
import traditional from "@/content/hexagrams/readings-zh-TW.json";
import type { ReportLocale } from "../report-i18n";
import type { HexagramArticle } from "./content";
import catalog from "./catalog.json";

type Reading = Pick<HexagramArticle, "introduction" | "closing" | "subtitle"> & {
  modernExample: Pick<HexagramArticle["modernExample"], "title" | "paragraphs">;
};
const readings: Record<Exclude<ReportLocale, "ru">, Record<string, Reading>> = {
  en, zh, "zh-TW": traditional,
};

// Keep the approved manuscripts intact. Change only identifiable passages and
// use the same summary in the directory, the metadata and the full text.
export function readingEdition(source: HexagramArticle, locale: ReportLocale): HexagramArticle {
  if (locale === "ru") return source;
  const reading: Reading = readings[locale][source.id];
  const entry = catalog[locale][source.kingWenNumber - 1];
  if (!reading || entry?.id !== source.id || source.locale !== locale) {
    throw new Error("Missing hexagram reading: " + locale + "/" + source.id);
  }
  const modernExample = { ...source.modernExample, ...reading.modernExample };
  let articleMarkdown = source.articleMarkdown;
  function replace(before: string[], after: string[]) {
    if (before.length !== after.length) throw new Error("Unexpected passage count: " + source.id);
    before.forEach((passage, index) => {
      const start = articleMarkdown.indexOf(passage);
      if (!after[index]?.trim() || start < 0 || start !== articleMarkdown.lastIndexOf(passage)) {
        throw new Error("Ambiguous hexagram passage: " + locale + "/" + source.id);
      }
      articleMarkdown = articleMarkdown.slice(0, start) + after[index] + articleMarkdown.slice(start + passage.length);
    });
  }
  replace([source.plainSummary, ...source.introduction], [entry.plainSummary, ...reading.introduction]);
  replace([source.modernExample.title, ...source.modernExample.paragraphs, source.closing],
    [modernExample.title, ...modernExample.paragraphs, reading.closing]);
  // Replace the headline last. It can quote a phrase from the original text.
  if (source.subtitle) {
    if (!reading.subtitle) throw new Error("Missing reading subtitle: " + source.id);
    replace([source.subtitle], [reading.subtitle]);
  } else {
    replace([source.title], [entry.title]);
  }
  return { ...source, ...reading, title: entry.title, plainSummary: entry.plainSummary, modernExample, articleMarkdown };
}
