import { InsightPageSchema } from "@/components/insight-page-schema";
import { hexagramCatalog } from "@/lib/hexagram-learning/metadata";
import { insightPanelCopy } from "@/lib/insight-panel-copy";
import type { Metadata } from "next";
import SymbolicInsightExperience from "@/components/symbolic-insight-experience";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { makePageMetadata, routeSeo } from "@/lib/seo";

export const maxDuration = 60;

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<{ locale?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  return makePageMetadata({ ...routeSeo.oracle, locale: params?.locale });
}

export default async function OraclePage({
  searchParams,
}: {
  searchParams?: Promise<{ locale?: string }>;
}) {
  const params = await searchParams;
  const locale = normalizeReportLocale(params?.locale ?? "en");
  const mode = "oracle";
  return (
    <>
    <InsightPageSchema page="oracle" locale={locale} />
    <SymbolicInsightExperience
      panel={insightPanelCopy(locale, mode)}
      figureNames={locale === "zh" || locale === "zh-TW" ? hexagramCatalog(locale).map(entry => entry.displayName) : undefined}
      initialMode={mode}
      initialLocale={locale}
    />
    </>
  );
}
