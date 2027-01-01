export const dreamLocales = ["en", "zh", "zh-TW"] as const;
export type DreamLocale = (typeof dreamLocales)[number];
export const dreamSlugs = [
  "snake",
  "teeth-falling-out",
  "being-chased",
  "falling",
  "flying",
  "ex-partner",
  "water-drowning",
  "fire",
  "death",
  "pregnant",
  "dog",
  "cat",
] as const;
export type DreamSlug = (typeof dreamSlugs)[number];
export type DreamCategory =
  | "animals"
  | "people-relationships"
  | "nature-elements"
  | "body-signs"
  | "actions-scenarios"
  | "objects-wealth"
  | "symbols-omens"
  | "folklore-spirits";
export type DreamTool = "/tarot" | "/sticks" | "/atelier";
export type DreamText = {
  title: string; // short topic label such as "Snakes" or "夢見蛇"
  heading: string; // question or natural H1
  description: string; // meta
  summary: string;
  keywords: string[];
  synonyms: string[];
  traditionalMeaning: string;
  psychologicalAngle: string;
  reflectionPrompts: string[];
  variations: { title: string; description: string }[];
  faqs: { question: string; answer: string }[];
  fiveElementsLink: { element: string; note: string };
  toolReason: string;
  source: { label: string; url: string };
};
export type DreamEntry = {
  slug: DreamSlug;
  category: DreamCategory;
  relatedSlugs: DreamSlug[];
  relatedTool: DreamTool;
  published: boolean;
  datePublished: string;
  dateModified: string;
  en: DreamText;
  "zh-TW": DreamText;
};
