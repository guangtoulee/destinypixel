import type { JournalArticle } from "./journal";
import en from "@/content/five-card-tarot-20261218/en.json";
import zh from "@/content/five-card-tarot-20261218/zh.json";
import zhTW from "@/content/five-card-tarot-20261218/zh-TW.json";
import ru from "@/content/five-card-tarot-20261218/ru.json";

export const fiveCardTarotArticle: JournalArticle = {
  slug: "five-card-tarot-spreads",
  kind: "education",
  publishedAt: "2026-12-18",
  updatedAt: "2026-12-18",
  exampleCards: ["two-of-cups", "two-of-pentacles", "three-of-pentacles", "six-of-swords", "ten-of-wands"],
  translations: { en, zh, "zh-TW": zhTW, ru },
};
