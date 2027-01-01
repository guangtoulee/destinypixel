import { notFound } from "next/navigation";
import { ArrowDown, ArrowUpRight, BookOpen, ChevronRight, MoonStar } from "lucide-react";
import { sectionHref } from "@/lib/locale-links";
import { dreamHref, dreamLocale, libraryLabel } from "@/lib/dreams/paths";
import { dreamMetadata } from "@/lib/dreams/metadata";
import { article, findDream, relatedDreams } from "@/lib/dreams/catalog";
import { dreamCopy } from "@/lib/dreams/copy";
import { DreamPage, FrequentlyAsked } from "../shared";
import styles from "../dreams.module.css";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ locale?: string }> };
export async function generateMetadata({ params, searchParams }: Props) {
  const entry = findDream((await params).slug);
  return entry
    ? dreamMetadata(dreamLocale((await searchParams).locale), entry)
    : { robots: { index: false, follow: true } };
}
export default async function Guide({ params, searchParams }: Props) {
  const entry = findDream((await params).slug);
  if (!entry) notFound();
  const locale = dreamLocale((await searchParams).locale);
  const t = article(entry, locale),
    c = dreamCopy(locale);
  const hub = dreamHref(locale);
  const preset = new URLSearchParams({
    prompt: locale === "en" ? "I dreamed about " + t.title.toLowerCase() : "我" + t.title,
  });
  return (
    <DreamPage locale={locale} entry={entry}>
      <div className={styles.hero}>
        <div className={styles.wrap}>
          <div className={styles.lead}>
            <nav className={styles.crumb}>
              <a href={sectionHref("/", locale)}>{c.home}</a>
              <ChevronRight size={14} />
              <a href={hub}>{libraryLabel[locale]}</a>
              <ChevronRight size={14} />
              {t.title}
            </nav>
            <h1>{t.heading}</h1>
            <p>
              {c.byline} · {c.updated} <time dateTime={entry.dateModified}>{entry.dateModified}</time>
            </p>
            <a href="#interpret" className={styles.jump}>
              {c.form.jump}
              <ArrowDown size={16} />
            </a>
          </div>
        </div>
      </div>
      <div className={styles.wrap}>
        <div className={styles.layout}>
          <article className={styles.article}>
            <p className={styles.summary}>{t.summary}</p>
            <section id="tradition">
              <h2>{c.tradition}</h2>
              <p>{t.traditionalMeaning}</p>
              <a className={styles.reference} href={t.source.url} target="_blank" rel="noopener noreferrer">
                <BookOpen size={17} />
                {c.source} · {t.source.label}
                <ArrowUpRight size={15} />
              </a>
              <p className={styles.note}>
                <b>
                  {c.elements} · {t.fiveElementsLink.element}
                </b>
                {t.fiveElementsLink.note}
              </p>
            </section>
            <section id="reflection">
              <h2>{c.modern}</h2>
              <p>{t.psychologicalAngle}</p>
              <ul>
                {t.reflectionPrompts.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </section>
            <section id="scenes">
              <h2>{c.scenes}</h2>
              {t.variations.map((v) => (
                <div key={v.title} className={styles.scene}>
                  <h3>{v.title}</h3>
                  <p>{v.description}</p>
                </div>
              ))}
            </section>
            <FrequentlyAsked title={c.faq} faqs={t.faqs} />
            <section className={styles.method}>
              <b>{c.notes}</b>
              <p>{c.method}</p>
            </section>
            <a
              href={hub + (locale === "en" ? "?" : "&") + preset + "#interpret"}
              className={styles.reference}
            >
              {c.back}
              <ArrowUpRight size={17} />
            </a>
          </article>
          <aside className={styles.aside}>
            <nav className={styles.outline} aria-label={c.onPage}>
              <h3>{c.onPage}</h3>
              <a href="#tradition">{c.tradition}</a>
              <a href="#reflection">{c.modern}</a>
              <a href="#scenes">{c.scenes}</a>
              <a href="#faq">{c.faq}</a>
            </nav>
            <a className={styles.primary} href="#interpret">
              <MoonStar size={17} />
              {c.form.jump}
            </a>
            <h3>{c.related}</h3>
            {relatedDreams(entry.relatedSlugs).map((e) => (
              <a key={e.slug} href={dreamHref(locale, e.slug)}>
                {article(e, locale).title}
                <ChevronRight size={16} />
              </a>
            ))}
            <h3>{c.next}</h3>
            <p>{t.toolReason}</p>
            <a href={sectionHref(entry.relatedTool, locale)}>
              {c.tools[entry.relatedTool]}
              <ArrowUpRight size={16} />
            </a>
          </aside>
        </div>
      </div>
    </DreamPage>
  );
}
