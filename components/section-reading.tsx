import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import type { ReportLocale } from "@/lib/report-i18n";
import { journalArticles, journalHref } from "@/lib/journal";
import { topicCopy, topicGuides, type TopicKey } from "@/lib/topic-journeys";
import styles from "./section-journeys.module.css";

export type GuideItem = { title: string; body: ReactNode };
type ReadingLink = { title: string; href: string; description?: string };

function GuideRows({ items, numbered }: { items: GuideItem[]; numbered?: boolean }) {
  return (
    <div className={styles.rows}>
      {items.map(({ title, body }, i) => (
        <details key={title}>
          <summary>
            {numbered && <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>}
            {title}
            <ChevronDown size={17} aria-hidden />
          </summary>
          <div className={styles.explanation}>{body}</div>
        </details>
      ))}
    </div>
  );
}

type ToolGuideProps = {
  id: string;
  section: TopicKey;
  title: string;
  intro: string[];
  lessons: GuideItem[];
  faqTitle: string;
  faqs: GuideItem[];
  note?: ReactNode;
};

// Keep every answer in the initial HTML. Each disclosure can be read or
// compared independently, without script, a form submission or an account.
export function ToolGuide({ id, section, title, intro, lessons, faqTitle, faqs, note }: ToolGuideProps) {
  const celestial = section === "astrology" || section === "tarot";
  return (
    <section className={styles.guide} data-topic={section} aria-labelledby={id}
      data-celestial-guide={celestial || undefined} data-product={section === "discover" ? "discovery" : section}>
      <h2 id={id}>{title}</h2>
      <div className={styles.intro}>{intro.map(text => <p key={text}>{text}</p>)}</div>
      <div className={styles.columns}>
        <div>
          <GuideRows items={lessons} numbered />
          {note && <div className={styles.note}>{note}</div>}
        </div>
        <section aria-labelledby={`${id}-questions`}>
          <h3 id={`${id}-questions`}>{faqTitle}</h3>
          <GuideRows items={faqs} />
        </section>
      </div>
    </section>
  );
}

type ReadingProps = {
  locale: ReportLocale;
  section: TopicKey;
  additionalGuides?: string[];
  related?: ReadingLink[];
  relatedLabel?: string;
};

export default function SectionReading({
  locale, section, additionalGuides = [], related = [], relatedLabel,
}: ReadingProps) {
  const c = topicCopy(locale);
  const guides = [...new Set([...topicGuides[section], ...additionalGuides])].map(slug => {
    const article = journalArticles.find(a => a.slug === slug);
    if (!article) throw new Error(`Missing section guide: ${slug}`);
    return { title: article.translations[locale].title, href: journalHref(locale, slug) };
  });
  const links = related.filter(link => !guides.some(article => article.href === link.href));

  return (
    <section className={styles.reading} data-topic={section}
      aria-labelledby={`${section}-next-heading`} data-section-reading>
      <h2 id={`${section}-next-heading`}>{c.guides}</h2>
      <nav aria-label={c.guides} className={styles.guideGrid}>
        {guides.map(link => (
          <a key={link.href} href={link.href}>
            {link.title}<ArrowUpRight size={17} aria-hidden />
          </a>
        ))}
      </nav>
      {links.length > 0 && (
        <nav className={styles.footerLinks} aria-label={relatedLabel}
          data-described={links.some(link => link.description) || undefined}>
          {links.map(link => (
            <a key={link.href} href={link.href}>
              <span>{link.title}<ArrowUpRight size={15} aria-hidden /></span>
              {link.description && <small>{link.description}</small>}
            </a>
          ))}
        </nav>
      )}
    </section>
  );
}
