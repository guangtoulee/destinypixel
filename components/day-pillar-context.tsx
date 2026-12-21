import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { pillarContext } from "@/lib/day-pillar-context";
import styles from "@/app/journal/journal.module.css";
import local from "./day-pillar-context.module.css";

type Props = { data: ReturnType<typeof pillarContext> };

export function DayPillarStructure({ data }: Props) {
  return <section className={styles.section} id="pillar-structure" aria-labelledby="pillar-structure-title">
    <h2 id="pillar-structure-title">{data.title}</h2>
    <div className={styles.tableWrap}>
      <table aria-labelledby="pillar-structure-title">
        <tbody>{data.rows.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody>
      </table>
    </div>
    <div className={styles.sources}>
      <a href="https://github.com/6tail/lunar-javascript/blob/master/lunar.js" rel="noopener noreferrer" target="_blank">
        lunar-javascript · {data.tableSource}<ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </div>
  </section>;
}

export function DayPillarPractice({ data }: Props) {
  return <>
    <section className={styles.section} id="pillar-practice" aria-labelledby="pillar-practice-title">
      <h2 id="pillar-practice-title">{data.practice}</h2>
      <p>{data.note}</p>
      <div className={local.examples}>
        <div><h3>{data.loveLabel}</h3><p>{data.love}</p></div>
        <div><h3>{data.workLabel}</h3><p>{data.work}</p></div>
      </div>
      <div className={local.links}>
        <a href={data.discoverHref}>{data.discover}<ArrowRight size={15} aria-hidden="true" /></a>
        <a href={data.compatibilityHref}>{data.compatibility}<ArrowRight size={15} aria-hidden="true" /></a>
      </div>
    </section>
    <section className={styles.section} id="pillar-faq" aria-labelledby="pillar-faq-title">
      <h2 id="pillar-faq-title">{data.faqTitle}</h2>
      {data.questions.map(({ title, body }) => <details className={local.answer} key={title}>
        <summary>{title}</summary><p>{body}</p>
      </details>)}
      <div className={styles.sources}>
        <a href="https://www.hko.gov.hk/en/gts/astron2027/files/2027cal02.pdf" target="_blank" rel="noopener noreferrer">
          {data.calendarSource}<ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
      <div className={local.links}><a href={data.yearHref}>{data.year}<ArrowRight size={15} aria-hidden="true" /></a></div>
      <div className={local.palette}>
        <span aria-hidden="true">{data.swatches.map(color => <i key={color} style={{ backgroundColor: color }} />)}</span>
        <div><p>{data.palette}</p><a href={data.atelierHref}>{data.atelier}<ArrowRight size={15} aria-hidden="true" /></a></div>
      </div>
    </section>
  </>;
}
