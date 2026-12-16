import { getProductSearchContent, type SearchProduct } from "@/lib/product-search-content";
import type { ReportLocale } from "@/lib/report-i18n";
import SectionReading, { ToolGuide, type GuideItem } from "./section-reading";

export type ProductSearchContentProps = {
  product: SearchProduct;
  locale: ReportLocale;
  firstLesson?: GuideItem;
  faqTitle?: string;
  questions?: ReadonlyArray<{ q: string; a: string }>;
};

const moreGuides: Record<SearchProduct, string[]> = {
  compatibility: [],
  discovery: ["prepare-birth-date-time-place"],
  sticks: ["chinese-fortune-sticks-money-meaning"],
};

export function ProductSearchContent({
  product, locale, firstLesson, faqTitle, questions = [],
}: ProductSearchContentProps) {
  const c = getProductSearchContent(product, locale);
  const section = product === "discovery" ? "discover" : product;
  const lessons = c.sections.map(item => {
    const List = item.ordered ? "ol" : "ul";
    return {
      title: item.title,
      body: <>
        <p>{item.body}</p>
        {item.items && (
          <List>
            {item.items.map(point => (
              <li key={point.title}><strong>{point.title}</strong>{point.body}</li>
            ))}
          </List>
        )}
      </>,
    };
  });

  return (
    <>
      <ToolGuide
        id={`${product}-reading-guide`}
        section={section}
        title={c.title}
        intro={c.intro}
        lessons={firstLesson ? [firstLesson, ...lessons] : lessons}
        faqTitle={faqTitle ?? c.faqTitle}
        faqs={[
          ...questions.map(f => ({ title: f.q, body: f.a })),
          ...c.faqs.map(f => ({ title: f.question, body: f.answer })),
        ]}
        note={<>
          <p>{c.note}</p>
          {c.sources?.map(source => <a key={source.href} href={source.href}>{source.title} ↗</a>)}
        </>}
      />
      <SectionReading section={section} locale={locale} additionalGuides={moreGuides[product]}
        related={c.related} relatedLabel={c.relatedTitle} />
    </>
  );
}
