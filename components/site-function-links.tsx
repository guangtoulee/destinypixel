import type { ReportLocale } from "@/lib/report-i18n";
import { journalLanguageTags, sectionHref } from "@/lib/locale-links";
import { siteFunctions, topicCopy, type TopicKey } from "@/lib/topic-journeys";
import styles from "./section-journeys.module.css";

export default function SiteFunctionLinks({ locale, current }: { locale: ReportLocale; current: TopicKey }) {
  const c = topicCopy(locale);
  return (
    <section className={styles.functionLinks} aria-labelledby="site-functions-heading" data-site-functions>
      <h2 id="site-functions-heading">{c.functions}</h2>
      <p className={styles.functionIntro}>{c.functionsIntro}</p>
      <nav aria-label={c.functions}>
        {siteFunctions(locale, current).map(tool => {
          return <a key={tool.key} href={`${sectionHref(tool.path, tool.lang)}${tool.fragment}`}
            hrefLang={tool.lang === locale ? undefined : journalLanguageTags[tool.lang]}>
            {tool.name}<span aria-hidden="true">↗</span>
          </a>;
        })}
      </nav>
    </section>
  );
}
