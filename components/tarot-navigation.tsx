import type { ReportLocale } from "@/lib/report-i18n";
import { celestialHref, celestialLocales } from "@/lib/celestial/copy";
import { recordCopy, memberAccountHref } from "@/lib/celestial/record-copy";
import { journalLanguageTags } from "@/lib/journal-locales";
import { tarotWorkspaceCopy } from "@/lib/tarot-workspace-copy";
import styles from "./tarot-navigation.module.css";
import { TarotDocumentLanguage } from "./tarot-document-language";
import { RealmMenu } from "./v2/site-chrome";

const REALMS_HEADING: Record<ReportLocale, string> = {
  en: "Realms",
  zh: "探索全站",
  "zh-TW": "探索全站",
  ru: "Разделы",
};

const LOCALE_LABELS: Record<ReportLocale, string> = {
  en: "EN",
  zh: "简",
  "zh-TW": "繁",
  ru: "RU",
};

export function TarotHeader({
  locale,
  path,
  availableLocales = celestialLocales,
  edition,
}: {
  locale: ReportLocale;
  path: string;
  availableLocales?: readonly ReportLocale[];
  edition?: string;
}) {
  const badge = edition ?? (path === "/astrology" ? "ASTROLOGY" : "TAROT");
  const realmsLabel = REALMS_HEADING[locale];

  return (
    <header className={styles.headerShell} data-celestial-header>
      <TarotDocumentLanguage language={journalLanguageTags[locale]} />
      <div className={styles.topRow}>
        <a className={styles.brand} href={celestialHref("/", locale)}>
          <span className={styles.brandStar} aria-hidden="true">
            ✧
          </span>
          <span className={styles.brandText}>DestinyPixel</span>
          <span className={styles.edition}>{badge}</span>
        </a>

        <div className={styles.tools}>
          <a className={styles.account} href={memberAccountHref(locale)}>
            {recordCopy(locale).account}
          </a>
          <nav aria-label="Language" className={styles.languages}>
            {availableLocales.map((l) => (
              <a
                key={l}
                href={celestialHref(path, l)}
                hrefLang={journalLanguageTags[l]}
                lang={journalLanguageTags[l]}
                aria-current={l === locale ? "page" : undefined}
              >
                {LOCALE_LABELS[l]}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <RealmMenu
        locale={locale}
        current={path.split("/")[1]}
        celestial={{
          heading: realmsLabel,
          bar: styles.realmsBar,
          kicker: styles.realmsKicker,
          track: styles.realmsTrack,
          pill: styles.realmPill,
        }}
      />
    </header>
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
