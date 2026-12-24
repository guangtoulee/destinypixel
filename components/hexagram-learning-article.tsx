import JournalTopicTags from "@/components/journal-topic-tags";
import Markdown from "react-markdown";
import { notFound } from "next/navigation";
import { JournalHeader, JournalFooter } from "@/components/journal-chrome";
import { ChineseNotes, Figure, FolkSection, readingSections } from "./hexagram-reader";
import { chineseReading } from "@/lib/hexagram-learning/annotations";
import { articleHeading, figureNumber } from "@/lib/hexagram-learning/names";
import reader from "@/app/journal/hexagram-reader.module.css";
import { HexagramDiagram, hexagramDiagramLabel } from "@/components/hexagram-diagram";
import { loadHexagramArticle } from "@/lib/hexagram-learning/content";
import { hexagramCopy } from "@/lib/hexagram-learning/copy";
import { hexagramHref, hexagramToolHref } from "@/lib/hexagram-learning/paths";
import { hexagramCatalog, hexagramUpdatedAt, hexagramModifiedAt } from "@/lib/hexagram-learning/metadata";
import { journalLanguageTags, journalUi } from "@/lib/journal-locales";
import { editorialUpdate } from "@/lib/editorial-updates";
import { absoluteUrl, siteName } from "@/lib/seo";
import type { ReportLocale } from "@/lib/report-i18n";
import sources from "@/content/hexagrams/sources.json";
import { isTrigramId } from "@/lib/trigram-learning/identity";
import { trigramCopy } from "@/lib/trigram-learning/copy";
import { trigramHref } from "@/lib/trigram-learning/paths";
import styles from "@/app/journal/journal.module.css";
import learn from "@/app/journal/hexagram-learning.module.css";
import trigrams from "@/app/journal/trigram-learning.module.css";

export default async function HexagramLearningArticle({
  number,
  locale,
}: {
  number: number;
  locale: ReportLocale;
}) {
  const id = `hexagram-${String(number).padStart(2, "0")}`,
    a = await loadHexagramArticle(id, locale);
  if (!a) notFound();
  const c = hexagramCopy(locale),
    url = absoluteUrl(hexagramHref(number, locale)!),
    catalog = hexagramCatalog(locale);
  const t = trigramCopy(locale);
  const entry = catalog[number - 1];
  const headline = articleHeading(entry, locale);
  const chinese = locale === "zh" || locale === "zh-TW" ? locale : undefined;
  const notes = chinese && chineseReading(a, chinese);
  const sections = chinese && readingSections(chinese);
  const headings = [...a.articleMarkdown.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  let section = 0;
  const withoutTitle = a.articleMarkdown.replace(/^# [^\n]+\n/, "").trimStart();
  const subtitle = a.subtitle ? `*${a.subtitle}*` : undefined;
  const manuscript =
    subtitle && withoutTitle.startsWith(`${subtitle}\n`)
      ? withoutTitle.slice(subtitle.length).trimStart()
      : withoutTitle;
  const opening = manuscript.split(/\n\s*\n/, 1)[0];
  const rest = manuscript.slice(opening.length).trimStart();
  // In some editions the six-line figure has no heading of its own.
  // Stop at the end of the introduction so it stays in the accessible renderer.
  const lastIntro = a.introduction[a.introduction.length - 1];
  const end = rest.indexOf(lastIntro);
  const lead = locale === "ru" || end < 0 ? "" : rest.slice(0, end + lastIntro.length);
  const body = rest.slice(lead.length).trimStart();
  const citations: (
    | string
    | {
        "@type": "CreativeWork";
        name: string;
        translator: { "@type": "Person"; name: string };
        pagination: string;
      }
  )[] = notes
    ? [notes.classicUrl, notes.benyiUrl]
    : sources.filter((s) => a.sourceIds.includes(s.id)).map((s) => s.url);
  if (locale !== "ru")
    citations.push({
      "@type": "CreativeWork",
      name: locale === "en" ? "Jin Qian Ke" : locale === "zh" ? "金钱课" : "金錢課",
      translator: { "@type": "Person", name: locale === "zh-TW" ? "扶虛子" : "扶虚子" },
      pagination: `${number * 2 - 1}–${number * 2}`,
    });
  const update = editorialUpdate(id, locale);
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline,
      description: a.plainSummary,
      url,
      mainEntityOfPage: url,
      inLanguage: journalLanguageTags[locale],
      datePublished: hexagramUpdatedAt,
      dateModified: hexagramModifiedAt(number, locale),
      isAccessibleForFree: true,
      author: { "@type": "Organization", name: siteName, url: absoluteUrl("/") },
      publisher: { "@type": "Organization", name: siteName },
      citation: citations,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: c.title,
          item: absoluteUrl(hexagramHref(undefined, locale)!),
        },
        { "@type": "ListItem", position: 2, name: entry.displayName, item: url },
      ],
    },
  ];
  return (
    <main className={styles.page} lang={journalLanguageTags[locale]} data-server-localized>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <JournalHeader locale={locale} slug={id} />
      <article data-hexagram-learning={id}>
        <header className={styles.articleHero}>
          <nav className={styles.breadcrumb}>
            <a href={hexagramHref(undefined, locale)}>{c.title}</a>
            <span aria-hidden="true">/</span>
            <span>{entry.displayName}</span>
          </nav>
          {chinese ? (
            <div className={reader.hero}>
              <div>
                <h1>
                  <span>{figureNumber(number, chinese)}</span> {entry.displayName}
                </h1>
                <p className={reader.question}>{a.subtitle ?? a.title.split("：").at(-1)}</p>
                <p className={reader.answer} data-learning-short-answer>
                  {a.plainSummary}
                </p>
              </div>
              <Figure article={a} locale={chinese} />
            </div>
          ) : (
            <>
              {locale === "en" ? (
                <div className={reader.englishFigure}>
                  <HexagramDiagram bits={a.linesBottomUp} locale={locale} />
                  {figureNumber(number, locale)} · {catalog[number - 1].name}
                </div>
              ) : (
                <p className={styles.eyebrow}>
                  {String(number).padStart(2, "0")} · {a.unicode} · {a.displayName}
                </p>
              )}
              <h1>{a.title}</h1>
            </>
          )}
          <JournalTopicTags article={{ slug: id }} locale={locale} />
          {!chinese && a.subtitle && <p className={styles.subtitle}>{a.subtitle}</p>}
          {chinese ? (
            <div className={reader.intro}>
              {a.introduction.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          ) : (
            <div data-manuscript-opening>
              <div className={learn.opening} data-learning-short-answer>
                <Markdown skipHtml>{opening}</Markdown>
              </div>
              {lead && (
                <div className={learn.lead}>
                  <Markdown skipHtml>{lead}</Markdown>
                </div>
              )}
            </div>
          )}
          {update && (
            <p className={styles.byline} data-editorial-update>
              <span>
                {journalUi[locale].updated} <time dateTime={update.updatedAt}>{update.updatedAt}</time> ·{" "}
                {update.note}
              </span>
            </p>
          )}
          <a className={styles.libraryTextLink} href={hexagramToolHref(locale)}>
            {c.tool} →
          </a>
        </header>
        <div className={styles.readingLayout}>
          <aside className={styles.contents + " " + (chinese ? reader.toc : "")}>
            <p>{c.contents}</p>
            <nav aria-label={c.contents}>
              {locale === "en" && <a href="#jin-qian-ke">Jin Qian Ke · Folk reading</a>}
              {sections
                ? sections.map((s) => (
                    <a href={"#" + s.id} key={s.id}>
                      {s.title}
                    </a>
                  ))
                : headings.map((h, i) => (
                    <a href={`#section-${i + 1}`} key={i}>
                      {h}
                    </a>
                  ))}
            </nav>
          </aside>
          <div className={styles.articleBody}>
            {chinese && notes ? (
              <ChineseNotes article={a} locale={chinese} notes={notes} />
            ) : (
              <>
                {locale === "en" && <FolkSection article={a} locale="en" />}
                <nav className={trigrams.figureLinks} aria-label={t.components}>
                  <h2>{t.components}</h2>
                  {[
                    { label: t.lower, trigram: a.lowerTrigram },
                    { label: t.upper, trigram: a.upperTrigram },
                  ].map(({ label, trigram }) =>
                    isTrigramId(trigram.id) ? (
                      <a key={label} href={trigramHref(trigram.id, locale)}>
                        {label}: {trigram.symbol} {t.names[trigram.id]} →
                      </a>
                    ) : null,
                  )}
                </nav>
                <div className={learn.prose} data-full-manuscript>
                  <Markdown
                    skipHtml
                    components={{
                      h2: ({ children }) => <h2 id={`section-${++section}`}>{children}</h2>,
                      pre: ({ children }) => (
                        <pre
                          role="img"
                          aria-label={hexagramDiagramLabel(a.linesBottomUp, locale)}
                          data-hexagram-diagram
                        >
                          {children}
                        </pre>
                      ),
                      a: ({ href, children }) => (
                        <a
                          href={href}
                          target={href?.startsWith("https:") ? "_blank" : undefined}
                          rel={href?.startsWith("https:") ? "noreferrer" : undefined}
                        >
                          {children}
                        </a>
                      ),
                    }}
                  >
                    {body}
                  </Markdown>
                </div>
              </>
            )}
            <nav className={learn.related} aria-label={c.related}>
              <h2>{c.related}</h2>
              {a.related.map((r) => {
                const entry = catalog.find((x) => x.id === r.id);
                return entry ? (
                  <a key={r.id} href={hexagramHref(entry.kingWenNumber, locale)}>
                    {entry.unicode} {entry.displayName} →
                  </a>
                ) : null;
              })}
            </nav>
            <nav className={learn.pagination} aria-label={c.title}>
              {number > 1 && (
                <a rel="prev" href={hexagramHref(number - 1, locale)}>
                  ← {c.previous}: {catalog[number - 2].displayName}
                </a>
              )}
              {number < 64 && (
                <a rel="next" href={hexagramHref(number + 1, locale)}>
                  {c.next}: {catalog[number].displayName} →
                </a>
              )}
            </nav>
            <div className={styles.articleAction}>
              <a href={hexagramHref(undefined, locale)}>{c.title} →</a>
            </div>
          </div>
        </div>
      </article>
      <JournalFooter locale={locale} />
    </main>
  );
}
