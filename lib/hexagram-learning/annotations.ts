import folk from "@/content/hexagrams/jin-qian-ke.json";
import notes from "@/content/hexagrams/zhouyi-notes.json";
import sources from "@/content/hexagrams/sources.json";
import { toTraditional } from "@/lib/journal-locales";
import type { HexagramArticle } from "./content";

export type ChineseLocale = "zh" | "zh-TW";
export function chineseText(locale: ChineseLocale, value: string) {
  if (locale === "zh") return value;
  return toTraditional(value)
    .replaceAll("鹹卦", "咸卦")
    .replace("鹹講", "咸講")
    .replaceAll("“", "「")
    .replaceAll("”", "」");
}

export function folkReading(id: string, locale: ChineseLocale | "en") {
  const item = folk[id as keyof typeof folk];
  const reading = locale === "en" ? item.en : item.zh;
  const localize = (s: string) => (locale === "zh-TW" ? chineseText(locale, s) : s);
  return {
    image: localize(reading.image),
    scene: localize(reading.scene),
    meaning: localize(reading.meaning),
    // The four original seven-character lines are kept separate from the retelling.
    verse: item.verse.match(/.{7}/gu)!,
  };
}

// Project just the Chinese source text and commissioned readings. Never use
// the translator's English commentary as a fallback for a missing annotation.
export function chineseReading(article: HexagramArticle, locale: ChineseLocale) {
  const n = notes[article.id as keyof typeof notes];
  const source = sources.find((s) => s.id.startsWith("zhouyi-") && article.sourceIds.includes(s.id));
  if (!source || !n || n.lines.length !== 6) throw new Error("Missing Chinese edition for " + article.id);
  const localize = (s: string) => chineseText(locale, s);
  return {
    classicUrl: source.url,
    benyiUrl: n.benyiUrl,
    judgment: localize(n.judgment),
    image: n.xiang[0],
    plainImage: localize(n.plainImage),
    commentary: localize(n.commentary),
    lines: article.lineNotes.map(({ position, label, classical }, index) => ({
      position,
      label,
      classical,
      xiang: n.xiang[index + 1],
      plain: localize(n.lines[index]),
    })),
    special: article.specialStatement && {
      label: article.specialStatement.label,
      classical: article.specialStatement.classical,
      xiang: n.xiang[7],
      plain: localize(
        article.kingWenNumber === 1
          ? "群龙都在，却没有哪一条一定要争着领头。这句附在乾卦六爻之后。"
          : "坤卦六爻之后还有这一句。开头肯承当，往后也得有始有终。",
      ),
    },
  };
}
