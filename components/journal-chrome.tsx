import { journalTopicHref, type JournalTopic } from "@/lib/journal-topics";
import { destinySupportHref } from "@/lib/support-contact";
import { getJournalArticle, journalArticleLocales, journalHref, type JournalLocale } from "@/lib/journal";
import { journalLanguageLabels, journalLanguageTags, languageNames, journalUi, journalToolsHref } from "@/lib/journal-locales";
import styles from "@/app/journal/journal.module.css";

import { SiteHeaderV2 } from "./v2/site-chrome";

// Document navigation keeps query-based language metadata in sync with the body.
// Client-prefetched metadata can otherwise retain the English canonical.
export function JournalHeader({
  locale,
  slug,
  topic,
}: {
  locale: JournalLocale;
  slug?: string;
  topic?: JournalTopic;
}) {
  const ui = journalUi[locale];
  const availableLocales = journalArticleLocales(slug ? getJournalArticle(slug) : undefined);

  return (
    <SiteHeaderV2 locale={locale} current="journal"
      basePath={topic && !slug ? journalTopicHref("en", topic) : journalHref("en", slug)}
      languageSlot={
        <nav aria-label={ui.language}>
          {availableLocales.map(language => (
            <a key={language}
              href={topic && !slug ? journalTopicHref(language, topic) : journalHref(language, slug)}
              hrefLang={journalLanguageTags[language]} lang={journalLanguageTags[language]}
              title={journalLanguageLabels[language]} aria-current={locale === language ? "page" : undefined}>
              {languageNames[language]}
            </a>
          ))}
        </nav>
      }
    />
  );
}

export function JournalFooter({ locale }: { locale: JournalLocale }) {
  const ui = journalUi[locale];
  return (
    <footer className={styles.footer}>
      <div>
        <strong>DestinyPixel</strong>
        <p>{ui.footer}</p>
      </div>
      <nav aria-label={ui.footerNav}>
        <a href={journalHref(locale)}>{ui.all}</a>
        <a href={journalToolsHref(locale)}>{ui.toolDirectory}</a>
        <a href={destinySupportHref}>{ui.contact}</a>
      </nav>
    </footer>
  );
}
