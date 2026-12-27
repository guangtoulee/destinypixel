import { ArrowUpRight } from "lucide-react";
import { yearReviewEntries } from "@/lib/analytics";
import { replayPath } from "@/lib/replay/paths";
import type { ReportLocale } from "@/lib/report-i18n";
import styles from "./year-review-link.module.css";

const copy = {
  zh: {
    teaser: "财运、事业、感情，逐月对一对",
    title: "回看 2026 年运",
    invite: "哪几个月手头有点紧，什么时候又宽裕了些？拿八字和星盘算出的曲线，跟自己的经历对一对。",
    note: "免费查看全年曲线 · 登录后可看 DeepSeek 逐月解读",
  },
  "zh-TW": {
    teaser: "財運、事業、感情，逐月對一對",
    title: "回看 2026 年運",
    invite: "哪幾個月手頭有點緊，什麼時候又寬裕了些？拿八字和星盤算出的曲線，跟自己的經歷對一對。",
    note: "免費查看全年曲線 · 登入後可看 DeepSeek 逐月解讀",
  },
  en: {
    teaser: "Money, work & love by month",
    title: "My 2026 in review",
    invite: "When did money feel tight? See how your BaZi and birth chart line up with the year you remember.",
    note: "Free yearly chart · Sign in for a monthly breakdown by DeepSeek",
  },
  ru: {
    teaser: "По месяцам · На английском",
    title: "Мой 2026 год",
    invite: "В какие месяцы было туго с деньгами? Сравните разбор по бацзы и натальной карте со своими воспоминаниями.",
    note: "Бесплатный обзор на английском · Войдите, чтобы получить разбор по месяцам от DeepSeek",
  },
};

type Props = { locale: ReportLocale; source: keyof typeof yearReviewEntries };

export function YearReviewLink({ locale, source }: Props) {
  const compact = source === "home";
  const text = copy[locale];
  const language = locale === "ru" ? "en" : locale;

  return (
    <a
      className={compact ? [styles.entry, styles.compact].join(" ") : styles.entry}
      href={replayPath(language)}
      hrefLang={language}
      referrerPolicy="no-referrer"
      data-analytics-entry={yearReviewEntries[source].entry}
    >
      <strong>{text.title}</strong>
      <span className={styles.invite}>{compact ? text.teaser : text.invite}</span>
      {!compact && <span className={styles.note}>{text.note}</span>}
      <svg className={styles.sky} aria-hidden="true" viewBox="0 0 200 80" fill="none">
        <path d="M0 64Q30 58 52 38T106 35T158 18T200 15" stroke="currentColor" />
        <path d="M0 46Q18 25 53 48T113 51T164 38T200 27" stroke="currentColor" opacity=".4" />
        <circle cx="52" cy="38" r="3" fill="currentColor" />
        <circle cx="113" cy="51" r="2" fill="currentColor" />
        <path d="M158 7q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11" fill="currentColor" />
      </svg>
      <span className={styles.arrow} aria-hidden="true"><ArrowUpRight size={20} /></span>
    </a>
  );
}
