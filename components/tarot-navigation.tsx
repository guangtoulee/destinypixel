import type { ReportLocale } from "@/lib/report-i18n";
import { celestialHref, celestialLocales } from "@/lib/celestial/copy";
import { journalLanguageTags } from "@/lib/locale-links";
import { tarotWorkspaceCopy } from "@/lib/tarot-workspace-copy";
import styles from "./tarot-navigation.module.css";
import { TarotDocumentLanguage } from "./tarot-document-language";
import { SiteHeaderV2 } from "./v2/site-chrome";

export function TarotHeader({
  locale,
  path,
  availableLocales = celestialLocales,
}: {
  locale: ReportLocale;
  path: string;
  availableLocales?: readonly ReportLocale[];
  edition?: string;
}) {
  const astro = path === "/astrology";
  return (
    <>
      <TarotDocumentLanguage language={journalLanguageTags[locale]} />
      <SiteHeaderV2 locale={locale} current={astro ? "astrology" : "tarot"}
        basePath={path} locales={availableLocales} tone={astro ? "light" : "night"} />
    </>
  );
}

export function TarotNavigation({
  locale,
  current,
}: {
  locale: ReportLocale;
  current?: "table" | "library" | "guide";
}) {
  const c = tarotWorkspaceCopy(locale);
  return (
    <nav className={styles.navigation} aria-label={c.nav} data-tarot-navigation>
      <a
        href={`${celestialHref("/tarot", locale)}#table`}
        aria-current={current === "table" ? "page" : undefined}
      >
        <span aria-hidden="true">01</span>
        {c.draw}
      </a>
      <a
        href={celestialHref("/journal/tarot-cards", locale)}
        aria-current={current === "library" ? "page" : undefined}
      >
        <span aria-hidden="true">02</span>
        {c.atlas}
      </a>
      <a
        href={celestialHref("/journal/how-to-connect-three-tarot-cards", locale)}
        aria-current={current === "guide" ? "page" : undefined}
      >
        <span aria-hidden="true">03</span>
        {c.guide}
      </a>
    </nav>
  );
}
