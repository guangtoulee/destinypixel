import type { ReportLocale } from "../report-i18n";

export const yearMeta = {
  en: ["2027 Chinese Zodiac Rankings & Free BaZi Calendar", "Compare the 12 Chinese zodiac signs, explore Tai Sui and build a free 2027 BaZi and astrology calendar by month. Birth time is optional."],
  zh: ["2027 十二生肖星级排行榜与免费八字流年手册", "查看十二生肖的事业、感情与财运星级，了解丁未年与太岁的关系。输入生日，生成 2027 年逐月八字与星盘手册，时辰未知也能使用。"],
  "zh-TW": ["2027 十二生肖星級排行榜與免費八字流年手冊", "查看十二生肖的事業、感情與財運星級，瞭解丁未年與太歲的關係。輸入生日，建立 2027 年逐月八字與星盤手冊，不知道出生時辰也能使用。"],
  ru: ["Китайский гороскоп и календарь Ба-цзы на 2027 год", "Сравните 12 знаков китайского зодиака, узнайте о Тай-суе и составьте бесплатный календарь Ба-цзы на 2027 год. Время рождения можно не указывать."],
} as const satisfies Record<ReportLocale, readonly [string, string]>;
