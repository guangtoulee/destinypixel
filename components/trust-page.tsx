import { SiteHeaderV2 } from "@/components/v2/site-chrome";
import { trustCopy } from "@/lib/trust-copy";
import { publicSupportEmail, reviewDate, trustSchema, type TrustPath } from "@/lib/trust-pages";
import { destinyTelegramHref } from "@/lib/support-contact";
import { journalLanguageTags, sectionHref, type JournalLocale } from "@/lib/locale-links";
import { trustLinks } from "@/lib/trust-navigation";
import { ContactForm } from "./contact-form";
import styles from "./trust-page.module.css";

const labels = {
  en: { updated: "Updated", telegram: "Message us on Telegram", guide: "How to check a stick’s source", help: "Report service guide", account: "My account" },
  zh: { updated: "更新于", telegram: "通过 Telegram 联系我们", guide: "怎样核对签诗出处", help: "报告与购买说明", account: "我的账号" },
  "zh-TW": { updated: "更新於", telegram: "透過 Telegram 聯絡我們", guide: "如何核對籤詩來源", help: "報告與購買說明（簡體）", account: "我的帳號（簡體）" },
  ru: { updated: "Обновлено", telegram: "Написать в Telegram", guide: "Как проверить источник жребия", help: "Покупка отчёта (EN)", account: "Мой аккаунт (EN)" },
};

export function TrustPage({ path, locale }: { path: TrustPath; locale: JournalLocale }) {
  const reviewedAt = reviewDate(path);
  const copy = trustCopy[locale][path];
  const text = labels[locale];
  const fallback = locale === "zh" || locale === "zh-TW" ? "zh" : "en";
  const schema = trustSchema(path, locale);
  const supportLink = trustLinks(locale).find(link => link.path === "/contact")!;
  return (
    <main className={styles.page} lang={journalLanguageTags[locale]} data-server-localized>
      <SiteHeaderV2 locale={locale} basePath={path} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <article className={styles.article}>
        <header>
          <p className={styles.date}>{text.updated} <time dateTime={reviewedAt}>{reviewedAt}</time></p>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
          {path === "/contact" && <ContactForm locale={locale} />}
          {path === "/contact" && (
            <div className={styles.channels}>
              {publicSupportEmail && <a href={`mailto:${publicSupportEmail}`}>{publicSupportEmail}</a>}
              <a href={destinyTelegramHref} rel="noopener noreferrer" target="_blank">{text.telegram} ↗</a>
            </div>
          )}
        </header>
        {copy.sections.map(([heading, body]) => (
          <section key={heading}><h2>{heading}</h2><p>{body}</p></section>
        ))}
        <aside>
          {path === "/about"
            ? <a href={sectionHref("/journal/fortune-stick-number-and-edition", locale)}>{text.guide}</a>
            : <>
              <a href={sectionHref("/service", fallback)} hrefLang={journalLanguageTags[fallback]}>{text.help}</a>
              <a href={sectionHref("/account", fallback)} hrefLang={journalLanguageTags[fallback]}>{text.account}</a>
            </>}
          {path !== "/contact" && <a href={supportLink.href}>{supportLink.text} →</a>}
        </aside>
      </article>
    </main>
  );
}
