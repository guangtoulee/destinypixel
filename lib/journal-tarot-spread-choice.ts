import editions from "@/content/tarot-spread-choice-20261204/editions.json";
import draw from "@/content/tarot-draw-20261222/editions.json";
import type { JournalTranslation } from "@/lib/journal";
import type { ReportLocale } from "@/lib/report-i18n";

/** Apply this four-language revision without changing earlier authored editions. */
export function withTarotSpreadChoice(copy: JournalTranslation, locale: ReportLocale): JournalTranslation {
  const chooser = editions[locale].section;
  const lesson = draw[locale];
  const intro = {
    ...chooser,
    paragraphs: [lesson.shortcut, ...chooser.paragraphs],
    links: [{ text: lesson.shortcutText, href: "#try-it" }, ...chooser.links],
  };
  return {
    ...copy,
    description: lesson.description,
    sections: [intro, ...copy.sections.map(section => section.id === "try-it" ? lesson.section : section)],
  };
}
