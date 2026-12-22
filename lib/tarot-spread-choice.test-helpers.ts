import assert from "node:assert/strict";
import draw from "@/content/tarot-draw-20261222/editions.json";
import editions from "@/content/tarot-spread-choice-20261204/editions.json";
import { threeCardTarotArticle, threeCardTarotRussian } from "@/lib/journal-three-card-tarot";
import type { JournalTranslation } from "@/lib/journal";
import type { ReportLocale } from "@/lib/report-i18n";

/** Check the exact replacement before replaying the 4 December edition. */
export function beforeTarotDraw(copy: JournalTranslation, locale: ReportLocale): JournalTranslation {
  const old = locale === "ru" ? threeCardTarotRussian : locale === "zh-TW" ? threeCardTarotArticle.traditionalTranslation! : threeCardTarotArticle.translations[locale];
  const prior = editions[locale];
  const lesson = draw[locale];
  const [intro, ...rest] = copy.sections;
  assert.equal(copy.description, lesson.description);
  assert.deepEqual(intro.paragraphs[0], lesson.shortcut);
  assert.deepEqual(intro.links?.[0], { text: lesson.shortcutText, href: "#try-it" });
  assert.deepEqual(rest.filter(s => s.id === "try-it"), [lesson.section]);
  const original = old.sections.find(s => s.id === "try-it")!;
  const previous = { ...original, paragraphs: [original.paragraphs[0], prior.drawingParagraph], steps: prior.drawingSteps };
  return {
    ...copy,
    description: prior.description,
    sections: [
      { ...intro, paragraphs: intro.paragraphs.slice(1), links: intro.links!.slice(1) },
      ...rest.map(s => s.id === "try-it" ? previous : s),
    ],
  };
}

/** Strictly restore the prior edition for immutable historical receipt checks. */
export function beforeTarotSpreadChoice(current: JournalTranslation, locale: ReportLocale): JournalTranslation {
  const copy = beforeTarotDraw(current, locale);
  const old = locale === "ru" ? threeCardTarotRussian : locale === "zh-TW" ? threeCardTarotArticle.traditionalTranslation! : threeCardTarotArticle.translations[locale];
  const revision = editions[locale];
  assert.equal(copy.description, revision.description);
  assert.deepEqual(copy.sections[0], revision.section);
  const drawing = copy.sections.find(section => section.id === "try-it")!;
  const oldDrawing = old.sections.find(section => section.id === "try-it")!;
  assert.deepEqual(drawing, { ...oldDrawing, paragraphs: [oldDrawing.paragraphs[0], revision.drawingParagraph], steps: revision.drawingSteps });
  const restored = { ...copy, description: old.description, sections: copy.sections.slice(1).map(section => section.id === "try-it" ? oldDrawing : section) };
  assert.deepEqual(restored, old, `${locale}: a field outside the recorded spread-choice revision changed`);
  return restored;
}
