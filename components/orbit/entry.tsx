import { ArrowUpRight } from "lucide-react";
import type { ReportLocale } from "@/lib/report-i18n";
import { orbitLanguage } from "./language";
import styles from "./entry.module.css";

const copy = {
  en: [
    "One moment, two skies",
    "Choose a BaZi pillar and watch its paired planet light up in the chart.",
  ],
  zh: ["当八字遇见星盘", "轻点年、月、日、时四柱，看盘心的天干点亮对应星体。"],
  "zh-TW": [
    "當八字遇見星盤",
    "輕點年、月、日、時四柱，看盤心的天干點亮對應星體。",
  ],
  ru: [
    "Ба-цзы и натальная карта",
    "Выберите один из четырёх столпов, чтобы увидеть связанную с ним планету.",
  ],
};
export default function OrbitEntry({
  locale,
  compact = false,
}: {
  locale: ReportLocale;
  compact?: boolean;
}) {
  const l = orbitLanguage(locale);
  return (
    <a
      className={compact ? styles.compact : styles.feature}
      href={`/xingpan?locale=${locale}`}
    >
      <div className={styles.art} aria-hidden="true" />
      <div className={styles.story}>
        <small>
          {l.demo} · {l.scenes.join("  /  ")}
        </small>
        {!compact && (
          <>
            <h2>{copy[locale][0]}</h2>
            <p>{copy[locale][1]}</p>
          </>
        )}
        <span>
          {l.exampleAction} <ArrowUpRight size={17} strokeWidth={1.6} />
        </span>
      </div>
    </a>
  );
}
