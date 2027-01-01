import "server-only";
import { simplify } from "./simplify";
import { dreamSlugs, type DreamEntry, type DreamLocale, type DreamSlug, type DreamText } from "./types";
import snake from "./entries/snake";
import teeth from "./entries/teeth-falling-out";
import chased from "./entries/being-chased";
import falling from "./entries/falling";
import flying from "./entries/flying";
import ex from "./entries/ex-partner";
import water from "./entries/water-drowning";
import fire from "./entries/fire";
import death from "./entries/death";
import pregnant from "./entries/pregnant";
import dog from "./entries/dog";
import cat from "./entries/cat";
import type { DreamSearchIndexItem } from "./search";

const entries: DreamEntry[] = [
  snake,
  teeth,
  chased,
  falling,
  flying,
  ex,
  water,
  fire,
  death,
  pregnant,
  dog,
  cat,
];

// Convert only editorial strings. Never rewrite a cited URL or any user input.
function simplified(t: DreamText): DreamText {
  return JSON.parse(
    JSON.stringify(t, (key, value) => (typeof value === "string" && key !== "url" ? simplify(value) : value)),
  );
}
const editions = new Map(
  entries.map((e) => [e.slug, { en: e.en, "zh-TW": e["zh-TW"], zh: simplified(e["zh-TW"]) }]),
);
export function article(entry: DreamEntry, locale: DreamLocale) {
  return editions.get(entry.slug)![locale];
}
const present = (s: string) => Boolean(s?.trim());
function complete(t: DreamText) {
  return (
    [
      t.title,
      t.heading,
      t.summary,
      t.traditionalMeaning,
      t.psychologicalAngle,
      t.description,
      t.fiveElementsLink.element,
      t.fiveElementsLink.note,
      t.source.label,
      t.source.url,
      t.toolReason,
    ].every(present) &&
    t.keywords.some(present) &&
    t.synonyms.some(present) &&
    t.source.url.startsWith("https://") &&
    t.variations.length >= 3 &&
    t.variations.every((v) => present(v.title) && present(v.description)) &&
    new Set(t.variations.map((v) => v.title)).size === t.variations.length &&
    t.faqs.length >= 4 &&
    t.faqs.length <= 6 &&
    t.faqs.every((f) => present(f.question) && present(f.answer)) &&
    new Set(t.faqs.map((f) => f.question)).size === t.faqs.length &&
    t.reflectionPrompts.length >= 2 &&
    t.reflectionPrompts.every(present)
  );
}
export function canPublish(entry: DreamEntry) {
  return (
    entry.published === true &&
    complete(entry.en) &&
    complete(entry["zh-TW"]) &&
    dreamSlugs.includes(entry.slug) &&
    entry.relatedSlugs.length >= 3 &&
    new Set(entry.relatedSlugs).size === entry.relatedSlugs.length &&
    entry.relatedSlugs.every((slug) => slug !== entry.slug && dreamSlugs.includes(slug)) &&
    Date.parse(entry.datePublished) <= Date.parse(entry.dateModified)
  );
}
export const publishedDreams = entries.filter(canPublish);
export const findDream = (slug: string) => publishedDreams.find((e) => e.slug === slug);
export function searchIndex(locale: DreamLocale): DreamSearchIndexItem[] {
  return publishedDreams.map((e) => {
    const t = article(e, locale);
    const terms = new Set<string>([e.slug.replaceAll("-", " ")]);
    for (const v of Object.values(editions.get(e.slug)!)) {
      for (const term of [v.title, ...v.synonyms, ...v.keywords]) terms.add(term);
    }
    return { slug: e.slug, category: e.category, title: t.title, terms: [...terms] };
  });
}
export function relatedDreams(slugs: DreamSlug[]) {
  return slugs.map(findDream).filter((entry): entry is DreamEntry => !!entry);
}
