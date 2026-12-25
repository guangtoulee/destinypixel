"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { memberBenefitsEnabled } from "@/lib/member-benefits";
import { CalendarDays, ArrowLeft, ArrowUpRight, ChevronRight, Mail, Send, X } from "lucide-react";
import { journalLanguageTags, sectionHref, type JournalLocale } from "@/lib/locale-links";
import { destinySupportHref, destinyTelegramHref, publicSupportEmail } from "@/lib/support-contact";
import { ContactForm } from "./contact-form";
import styles from "./contact-dock.module.css";

const copy = {
  en: {
    tab: "Contact", title: "Get in touch", chat: "Open a chat", email: "Email us",
    reply: "Leave a message here", help: "Orders, privacy & corrections", back: "Back", close: "Close",
  },
  zh: {
    tab: "联系", title: "联系我们", chat: "打开对话", email: "邮件留言",
    reply: "留下邮箱，方便我们回信", help: "订单、隐私与纠错说明", back: "返回", close: "关闭",
  },
  "zh-TW": {
    tab: "聯絡", title: "聯絡我們", chat: "開啟對話", email: "寫信給我們",
    reply: "留下信箱，方便我們回信", help: "訂單、隱私與勘誤說明", back: "返回", close: "關閉",
  },
  ru: {
    tab: "Связь", title: "Связаться с нами", chat: "Открыть чат", email: "Написать письмо",
    reply: "Ответ придёт на вашу почту", help: "Заказы, данные и исправления", back: "Назад", close: "Закрыть",
  },
};

export function ContactDock({ locale }: { locale: JournalLocale }) {
  const t = copy[locale];
  const title = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const email = useRef<HTMLButtonElement>(null);
  // Only mount the form after an explicit choice. Keep drafts in this page's DOM
  // across Back / Close without writing them to storage or the URL.
  const [view, setView] = useState<"initial" | "compose" | "channels">("initial");
  const composing = view === "compose";

  // Tuck into the page margin when reading on a phone. A short scroll up
  // restores the whole tab. No per-frame React updates or layout reads.
  useEffect(() => {
    const tab = trigger.current;
    if (!tab) return;
    let last = 0;
    function onScroll() {
      const y = Math.max(0, window.scrollY);
      if (Math.abs(y - last) < 18 && y > 0) return;
      tab?.toggleAttribute("data-tucked", y > 64 && y > last);
      last = y;
    }
    onScroll();
    // The server-rendered footer link works immediately. Only reveal the
    // floating button once React can actually open its dialog on first tap.
    tab.setAttribute("data-ready", "");
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      tab.removeAttribute("data-ready");
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function openPanel() {
    const panel = dialog.current;
    if (!panel) return;
    // Only reserve a gutter if scrollbars actually take up space.
    panel.toggleAttribute("data-gutter", window.innerWidth > document.documentElement.clientWidth);
    panel.showModal();
  }

  useLayoutEffect(() => {
    if (!dialog.current?.open) return;
    dialog.current.scrollTop = 0;
    (composing ? heading : email).current?.focus({ preventScroll: true });
  }, [composing]);

  return (
    <div className={styles.dock} lang={journalLanguageTags[locale]} data-server-localized data-export-hide>
      <button ref={trigger} type="button" className={styles.trigger} data-contact-trigger
        aria-label={t.title} aria-haspopup="dialog" onClick={openPanel}>
        <svg width="25" height="25" viewBox="0 0 26 26" fill="none" aria-hidden="true">
          <path d="M16 6H5a2.5 2.5 0 0 0-2.5 2.5v11A2.5 2.5 0 0 0 5 22h16a2.5 2.5 0 0 0 2.5-2.5V11M3 8l8.5 6.4a2.5 2.5 0 0 0 3 0l5.2-3.9"
            stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M21 0c.8 3.8 1.4 4.4 5 5.2-3.6.8-4.2 1.4-5 5.2-.8-3.8-1.4-4.4-5-5.2 3.6-.8 4.2-1.4 5-5.2Z" fill="currentColor" />
        </svg>
        <span>{t.tab}</span>
      </button>
      <dialog ref={dialog} aria-labelledby={title} className={styles.panel} data-compose={composing}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        onClose={() => {
          if (composing) setView("channels");
          trigger.current?.focus({ preventScroll: true });
        }}>
        <div className={styles.paper}>
          <div className={styles.header}>
            {composing && <button type="button" aria-label={t.back} onClick={() => setView("channels")}><ArrowLeft size={20} /></button>}
            <h2 ref={heading} tabIndex={-1} id={title}>
              {!composing && <span aria-hidden="true">✦</span>}{composing ? t.email : t.title}
            </h2>
            <button type="button" aria-label={t.close} onClick={() => dialog.current?.close()}><X size={20} /></button>
          </div>
          <div hidden={composing}>
            {memberBenefitsEnabled && <a className={styles.channel} href={locale.startsWith("zh")?"/account?locale=zh&view=appointments#appointments":"/account?view=appointments#appointments"}>
              <span className={styles.mail}><CalendarDays size={20} aria-hidden /></span>
              <span>{{zh:"预约一对一解读","zh-TW":"預約一對一解讀",en:"Book a private reading",ru:"Личная встреча"}[locale]}<small>{{zh:"首次免费聊 10 分钟","zh-TW":"首次免費聊 10 分鐘",en:"First 10-minute chat free",ru:"Первые 10 минут бесплатно"}[locale]}</small></span>
              <ChevronRight size={18} aria-hidden />
            </a>}
            <a className={styles.channel} href={destinyTelegramHref} target="_blank" rel="noopener noreferrer">
              <span className={styles.plane}><Send size={20} aria-hidden /></span>
              <span>Telegram<small>{t.chat}</small></span>
              <ArrowUpRight size={18} aria-hidden />
            </a>
            <button ref={email} className={styles.channel} type="button" onClick={() => setView("compose")}>
              <span className={styles.mail}><Mail size={20} aria-hidden /></span>
              <span>{t.email}<small>{t.reply}</small></span>
              <ChevronRight size={18} aria-hidden />
            </button>
            <a className={styles.help} href={sectionHref(destinySupportHref, locale)}>
              {t.help}<ChevronRight size={15} aria-hidden />
            </a>
          </div>
          {view !== "initial" && <div className={styles.composer} hidden={!composing}>
            {publicSupportEmail && <a href={`mailto:${publicSupportEmail}`}>{publicSupportEmail}</a>}
            <ContactForm locale={locale} />
          </div>}
        </div>
      </dialog>
    </div>
  );
}
