import { archetypeMotion, archetypeVideoPath } from "@/lib/archetype-motion";
import { getDayPillarCards } from "@/lib/day-pillar-cards";
import { pillarFacts } from "@/lib/day-pillar-library";
import type { ReportLocale } from "@/lib/report-i18n";

// Public portrait metadata only. Keep the full readings out of the client gallery.
export function catalog(locale: ReportLocale) {
  return getDayPillarCards(locale).map(
    ({ slug, pillar, image, name, insight }) => {
      const { number, pinyin, russian, animal, stemElement, master } =
        pillarFacts(pillar, locale);
      const edition = archetypeMotion.find(
        (m) => m.pillar === pillar && m.slug === slug,
      );
      return {
        slug,
        pillar,
        image,
        name,
        headline: insight.headline,
        number,
        master,
        stemElement,
        pronunciation: locale === "ru" ? russian : pinyin,
        keywords: [
          name,
          pillar,
          animal,
          pinyin,
          master,
          russian,
          slug,
          String(number).padStart(2, "0"),
        ].join(" "),
        motion: edition
          ? {
              video: archetypeVideoPath(edition.slug),
              landscape: edition.landscape,
            }
          : null,
      };
    },
  );
}
export type Portrait = ReturnType<typeof catalog>[number];
