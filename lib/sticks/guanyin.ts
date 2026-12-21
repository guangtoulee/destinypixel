import type { StickSign } from "./catalog";
import type { ReportLocale } from "@/lib/report-i18n";
import lots from "./guanyin-data.json";
import russian from "./guanyin-ru.json";

// Keep the historical script in the verse, including in the Simplified Chinese UI.
// Titles, English renderings, Russian summaries and all commentary are editorial.
export const guanyinLots = lots;
export const guanyinPath = "/sticks/guanyin";
export function validLot(value?: string) {
  return typeof value === "string" && /^(?:[1-9]\d?|100)$/.test(value) ? Number(value) : undefined;
}
export function guanyinLookup(n: number, locale: ReportLocale = "en") {
  return "/sticks?" + (locale === "en" ? "" : "locale=" + locale + "&") + "type=guanyin&number=" + n + "#oracle-reading";
}

const grades = {
  上籤: ["Upper", "上签", "Верхний"],
  中籤: ["Middle", "中签", "Средний"],
  下籤: ["Lower", "下签", "Нижний"],
};

export function guanyinSign(n: number, locale: ReportLocale): StickSign {
  const row = lots[n - 1];
  const base = { type: "guanyin" as const, number: n, total: lots.length, isSeeded: true };
  const [en, zh, ru] = grades[row.grade as keyof typeof grades];
  if (locale === "en") return {
    ...base, level: en, title: row.title, poem: row.en, plain: row.meaning, advice: row.question,
    sourceNote: "Guanyin lot " + n + " in the Hong Kong Chinese Temples Committee collection. Free English rendering and reflection by DestinyPixel." +
      (n === 33 ? " For the lamp and fire verse shown here previously, compare no. 10 in this edition." : ""),
  };
  if (locale === "ru") return {
    ...base, level: ru, ...russian[n - 1], poem: row.ru,
    sourceNote: "Сборник Комитета китайских храмов Гонконга. Краткий пересказ и вопросы подготовила редакция DestinyPixel." +
      (n === 33 ? " Стих о светильнике из прежней версии здесь идёт под номером 10." : ""),
  };
  return {
    ...base, level: locale === "zh-TW" ? row.grade : zh, title: row.story, poem: row.verse.join("，").replace(/，([^，]+)，/, "，$1。") + "。",
    plain: row.zh, advice: row.advice,
    sourceNote: "签号、签等、典故名与诗文据香港华人庙宇委员会《观音签》。白话解意与提示由 DestinyPixel 撰写。" +
      (n === 33 ? "旧版「石中藏玉」所写的提灯觅火，在此版本请参照第 10 签。" : ""),
  };
}
