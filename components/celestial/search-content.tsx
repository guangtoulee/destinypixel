import type { ReportLocale } from "@/lib/report-i18n";
import { celestialCopy, celestialHref } from "@/lib/celestial/copy";
import { celestialSearchContent, type CelestialKind } from "@/lib/celestial/search-content";
import { tarotLearningCopy } from "@/lib/tarot-learning/copy";
import { tarotLearningHref } from "@/lib/tarot-learning/paths";
import SectionReading, { ToolGuide } from "../section-reading";

export function CelestialSearchContent({ kind, locale }: { kind: CelestialKind; locale: ReportLocale }) {
  const guide = celestialSearchContent(kind, locale);
  const c = celestialCopy(locale);
  const astro = kind === "astrology";
  return (
    <>
      <ToolGuide
        id="cel-guide-title" section={kind} title={guide.title} intro={[guide.intro]}
        lessons={[
          { title: guide.stepsTitle, body: <ol>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol> },
          ...guide.sections.map(s => ({ title: s.title, body: s.text })),
          { title: c.method, body: astro ? <>
            <p>{c.astroMethod}</p>
            <a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noreferrer">
              Astronomy Engine ↗
            </a> · Tropical / Whole Sign
          </> : c.tarotMethod },
        ]}
        faqTitle={guide.faqTitle}
        faqs={[...guide.faqs, ...(astro ? c.astroFaqs : c.tarotFaqs)].map(f => ({ title: f.q, body: f.a }))}
        note={!astro && <>
          <p><a href={tarotLearningHref(undefined, locale)}>{tarotLearningCopy(locale).title} ↗</a>{" "}
            {tarotLearningCopy(locale).intro}</p>
          <p>{c.artCredit} <a href="/tarot/attribution.json" target="_blank" rel="noreferrer">{c.source} ↗</a></p>
        </>}
      />
      <SectionReading locale={locale} section={kind} relatedLabel={guide.relatedTitle}
        related={guide.related.map(item => ({ title: item.label, href: celestialHref(item.path, locale) }))} />
    </>
  );
}
