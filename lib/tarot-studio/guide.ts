import "server-only";

import { tarotCards } from "@/lib/celestial/tarot-meanings";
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
const readings: Record<TarotLearningId, Record<Locale, Reading>> = {
  ...major,
  ...cups,
  ...swords,
  ...pentacles,
  ...wands,
};

export async function getStudioGuide(locale: Locale): Promise<StudioCard[]> {
  const articles = new Map(catalog[locale].map((entry) => [entry.cardId, entry]));
  return tarotCards(locale).map((card) => {
    const id = card.id as TarotLearningId;
    const article = articles.get(id);
    const reading = readings[id]?.[locale];
    if (!article || !reading) throw new Error(`Missing studio guide for ${locale}/${id}`);
    return {
      id,
      number: card.number,
      name: article.nameLocalized,
      image: card.image,
      symbols: keywords[id][locale],
      ...reading,
    };
  });
}
