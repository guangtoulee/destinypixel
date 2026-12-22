import "server-only";

import { tarotCards } from "@/lib/celestial/tarot-meanings";
import { toTraditional } from "@/lib/journal-locales";
import catalog from "@/lib/tarot-learning/catalog.json";
import type { TarotLearningId } from "@/lib/tarot-learning/paths";
import type { Locale } from "./copy";
import major from "./readings/major.json";
import cups from "./readings/cups.json";
import swords from "./readings/swords.json";
import pentacles from "./readings/pentacles.json";
import wands from "./readings/wands.json";
import keywords from "./readings/keywords.json";

// Keep studio examples independent of the published articles. Type-check the
// whole deck, but only send the requested language to the client.
type Reading = {
  imageNote: string;
  upright: string;
  reversed: string;
  love: string;
  loveRev: string;
  work: string;
  workRev: string;
  reflection: string;
  reflectionRev: string;
};
export type StudioCard = Reading & {
  id: string;
  number: string;
  name: string;
  image: string;
  symbols: string[];
};
const readings: Record<TarotLearningId, Record<"zh" | "en", Reading>> = {
  ...major,
  ...cups,
  ...swords,
  ...pentacles,
  ...wands,
};

function traditional(value: string) {
  return toTraditional(value)
    .replaceAll("這周", "這週")
    .replaceAll("自己的水平", "自己的能力")
    .replaceAll("賬", "帳")
    .replaceAll("聯繫", "聯絡")
    .replaceAll("簡歷", "履歷")
    .replaceAll("質量", "品質")
    .replaceAll("屏幕", "螢幕")
    .replaceAll("打印", "列印")
    .replaceAll("回消息", "回訊息")
    .replaceAll("條消息", "則訊息")
    .replaceAll("深夜消息", "深夜訊息")
    .replaceAll("計劃", "計畫")
    .replaceAll("信息", "資訊")
    .replaceAll("項目", "專案")
    .replaceAll("合同", "合約")
    .replaceAll("視頻", "影片")
    .replaceAll("短信", "簡訊")
    .replaceAll("軟件", "軟體")
    .replaceAll("“", "「")
    .replaceAll("”", "」");
}

export async function getStudioGuide(locale: Locale): Promise<StudioCard[]> {
  const articles = new Map(catalog[locale].map((entry) => [entry.cardId, entry]));
  const lang = locale === "en" ? "en" : "zh";
  return tarotCards(locale).map((card) => {
    const id = card.id as TarotLearningId;
    const article = articles.get(id);
    const text = readings[id]?.[lang];
    if (!article || !text) throw new Error(`Missing studio guide for ${locale}/${id}`);

    const reading =
      locale === "zh-TW"
        ? (Object.fromEntries(
            Object.entries(text).map(([key, value]) => [key, traditional(value)]),
          ) as Reading)
        : text;
    const symbols = keywords[id][lang];
    return {
      id,
      number: card.number,
      name: article.nameLocalized,
      image: card.image,
      symbols: locale === "zh-TW" ? symbols.map(traditional) : symbols,
      ...reading,
    };
  });
}
