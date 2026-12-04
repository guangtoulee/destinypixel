import editions from "@/content/tarot-spread-choice-20261204/editions.json";
import type { JournalTranslation } from "@/lib/journal";
import type { ReportLocale } from "@/lib/report-i18n";

/** Apply this four-language revision without changing earlier authored editions. */
export function withTarotSpreadChoice(copy: JournalTranslation, locale: ReportLocale): JournalTranslation {
  const revision = editions[locale];
  return {
    ...copy,
    description: revision.description,
    sections: [revision.section, ...copy.sections.map(section => section.id === "try-it" ? {
      ...section,
      paragraphs: [section.paragraphs[0], revision.drawingParagraph],
      steps: revision.drawingSteps,
    } : section)],
  };
}
