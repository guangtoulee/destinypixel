import { atelierPanelCopy } from "@/lib/atelier-panel-copy";
import SectionReading from "@/components/section-reading";
import type { Metadata } from "next";
import AtelierExperience from "@/components/atelier-experience";
import { energyElements, type EnergyElement } from "@/lib/energy-style";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { makePageMetadata, routeSeo } from "@/lib/seo";

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  return makePageMetadata({ ...routeSeo.atelier, locale: params?.locale });
}

function normalizeFocus(value?: string): EnergyElement | "All" {
  const normalized = energyElements.find(
    (element) => element.toLowerCase() === value?.toLowerCase(),
  );

  return normalized ?? "All";
}

export default async function AtelierPage({
  searchParams,
}: {
  searchParams?: Promise<{ locale?: string; focus?: string }>;
}) {
  const params = await searchParams;
  const locale = normalizeReportLocale(params?.locale ?? "en");
  return (
    <AtelierExperience
      panel={atelierPanelCopy(locale)}
      initialLocale={locale}
      initialFocus={normalizeFocus(params?.focus)}
    ><SectionReading section="atelier" locale={locale}/></AtelierExperience>
  );
}
