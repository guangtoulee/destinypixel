import { atelierPanelCopy } from "@/lib/atelier-panel-copy";
import SectionReading, { ToolGuide } from "@/components/section-reading";
import type { Metadata } from "next";
import AtelierExperience from "@/components/atelier-experience";
import { atelierFocus, crystalChartPath } from "@/lib/atelier-chart";
import { atelierGuides } from "@/lib/atelier-guide";
import { sectionHref } from "@/lib/locale-links";
import { toolPageSchema } from "@/lib/tool-page-schema";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { absoluteUrl, makePageMetadata, routeSeo } from "@/lib/seo";

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  return makePageMetadata({ ...routeSeo.atelier, locale: params?.locale });
}

export default async function AtelierPage({
  searchParams,
}: {
  searchParams?: Promise<{ locale?: string; focus?: string; element?: string }>;
}) {
  const params = await searchParams;
  const locale = normalizeReportLocale(params?.locale ?? "en");
  const panel = atelierPanelCopy(locale);
  const guide = atelierGuides[locale];
  const metadata = makePageMetadata({ ...routeSeo.atelier, locale });
  const schema = toolPageSchema({
    locale,
    url: absoluteUrl(sectionHref("/atelier", locale)),
    title: (metadata.title as { absolute: string }).absolute,
    description: metadata.description ?? "",
    heading: panel.copy.title,
    faqs: guide.faqs,
    category: "DesignApplication",
  });

  return (
    <AtelierExperience
      panel={panel}
      initialLocale={locale}
      initialFocus={atelierFocus(params?.element, params?.focus)}
      chart={guide.chart}
      chartUrl={absoluteUrl(crystalChartPath(locale))}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <ToolGuide
        section="atelier"
        id="bracelet-design"
        title={guide.title}
        intro={guide.intro}
        lessons={guide.lessons}
        faqTitle={guide.faqTitle}
        faqs={guide.faqs.map(({ q, a }) => ({ title: q, body: a }))}
        note={<>
          <p>{guide.note}</p>
          <a href="https://paintedfate.com/classics/zpzq/08" rel="noopener noreferrer">{guide.source}</a>
        </>}
      />
      <SectionReading section="atelier" locale={locale} related={[
        { title: guide.discover, href: sectionHref("/discover", locale) },
        { title: guide.learn, href: "/learn" },
      ]} />
    </AtelierExperience>
  );
}
