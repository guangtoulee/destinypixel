"use client";

import { languageNames, journalLocales, sectionHref } from "@/lib/locale-links";
import { useSearchParams } from "next/navigation";
import { isPublicDayPillarSlug } from "@/lib/day-pillar-share";
import type { ReportLocale } from "@/lib/report-i18n";

export default function DiscoveryLanguages({ locale }: { locale: ReportLocale }) {
  const slug = useSearchParams().get("pillar");
  const selected = slug && isPublicDayPillarSlug(slug) ? slug : undefined;
  return <nav aria-label="Language">{journalLocales.map(language =>
    <a key={language} href={`${sectionHref("/discover", language)}${selected ? `${language === "en" ? "?" : "&"}pillar=${selected}` : ""}`} aria-current={language === locale ? "page" : undefined}>
      {languageNames[language]}
    </a>
  )}</nav>;
}
