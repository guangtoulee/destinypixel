import { InsightPageSchema } from "@/components/insight-page-schema";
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
  return makePageMetadata({ ...routeSeo.face, locale: params?.locale });
}

export default async function FacePage({
  searchParams,
}: {
  searchParams?: Promise<{ locale?: string }>;
}) {
  const params = await searchParams;
  const locale = normalizeReportLocale(params?.locale ?? "en");
  const mode = "face";
  return (
    <>
    <InsightPageSchema page="face" locale={locale} />
    <SymbolicInsightExperience
      panel={insightPanelCopy(locale, mode)}
      initialMode={mode}
      initialLocale={locale}
    />
    </>
  );
}
