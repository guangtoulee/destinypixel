import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { SiteHeaderV2, SiteFooterV2 } from "@/components/v2/site-chrome";
import { dreamLocales, type DreamLocale, type DreamEntry, type DreamText } from "@/lib/dreams/types";
import { dreamCopy } from "@/lib/dreams/copy";
import { article, publishedDreams } from "@/lib/dreams/catalog";
import { dreamSchema } from "@/lib/dreams/metadata";
import { journalLanguageTags } from "@/lib/locale-links";
import { ReadingForm } from "./reading-form";
import styles from "./dreams.module.css";

export function FrequentlyAsked({ title, faqs }: { title: string; faqs: DreamText["faqs"] }) {
  return (
    <section className={styles.faq} id="faq">
      <h2>{title}</h2>
      {faqs.map((f) => (
        <details key={f.question}>
          <summary>
            {f.question}
            <ChevronDown aria-hidden size={18} />
          </summary>
          <p>{f.answer}</p>
        </details>
      ))}
    </section>
  );
}
export function DreamPage({
  locale,
  entry,
  children,
  after,
}: {
  locale: DreamLocale;
  entry?: DreamEntry;
  children: ReactNode;
  after?: ReactNode;
}) {
  const c = dreamCopy(locale);
  return (
    <main className={styles.page} lang={journalLanguageTags[locale]} data-server-localized>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(dreamSchema(locale, entry)).replace(/</g, "\\u003c"),
        }}
      />
      <div className={styles.header}>
        <SiteHeaderV2
          tone="night"
          current="dreams"
          locale={locale}
          locales={dreamLocales}
          basePath={entry ? "/dreams/" + entry.slug : "/dreams"}
        />
      </div>
      {children}
      <ReadingForm
        locale={locale}
        topic={entry?.slug}
        c={c.form}
        tools={c.tools}
        disclaimer={c.disclaimer}
        traditional={c.tradition}
        modern={c.modern}
        entries={publishedDreams.map((e) => ({ slug: e.slug, title: article(e, locale).title }))}
      />
      {after}
      <div className={styles.end}>
        <p>{c.disclaimer}</p>
      </div>
      <SiteFooterV2 locale={locale} />
    </main>
  );
}
