import assert from "node:assert/strict";
import editions from "@/content/tarot-spread-choice-20261204/editions.json";
import { threeCardTarotArticle, threeCardTarotRussian } from "@/lib/journal-three-card-tarot";
import type { JournalTranslation } from "@/lib/journal";
import type { ReportLocale } from "@/lib/report-i18n";

/** Strictly restore the prior edition for immutable historical receipt checks. */
export function beforeTarotSpreadChoice(copy: JournalTranslation, locale: ReportLocale): JournalTranslation {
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
