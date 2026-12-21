"use client";

import { useState, type FormEvent } from "react";
import { sectionHref, type JournalLocale } from "@/lib/locale-links";
import styles from "./contact-form.module.css";

const copy = {
  en: {
    email: "Email for replies", message: "Message", send: "Send message", sending: "Sending…",
    note: "Leave out birth details, private links and payment information.", privacy: "How we handle messages",
    success: "Your message was accepted for delivery. Thank you.", error: "We couldn’t confirm delivery. Try again later or contact us on Telegram.",
    invalid: "Check your email address and message.", limited: "Too many requests. Please try later or use Telegram.",
  },
  zh: {
    email: "回复邮箱", message: "留言", send: "发送留言", sending: "正在发送…",
    note: "请勿填写出生资料、私人链接或付款信息。", privacy: "留言如何处理",
    success: "留言已交给邮件服务发送，谢谢。", error: "暂时无法确认是否发出，请稍后再试或通过 Telegram 联系。",
    invalid: "请检查回复邮箱和留言内容。", limited: "发送次数已达上限，请稍后再试或通过 Telegram 联系。",
  },
  "zh-TW": {
    email: "回覆信箱", message: "留言", send: "傳送留言", sending: "傳送中…",
    note: "請勿填寫出生資料、私人連結或付款資訊。", privacy: "我們如何處理留言",
    success: "已將留言交給郵件服務寄送，謝謝。", error: "暫時無法確認是否寄出，請稍後再試或透過 Telegram 聯絡。",
    invalid: "請檢查回覆信箱與留言內容。", limited: "傳送次數已達上限，請稍後再試或透過 Telegram 聯絡。",
  },
  ru: {
    email: "Почта для ответа", message: "Сообщение", send: "Отправить", sending: "Отправляем…",
    note: "Не указывайте данные о рождении, личные ссылки и платёжные реквизиты.", privacy: "Обработка сообщений",
    success: "Почтовый сервис принял сообщение для отправки. Спасибо.", error: "Не удалось подтвердить отправку. Попробуйте позже или напишите в Telegram.",
    invalid: "Проверьте адрес и текст сообщения.", limited: "Слишком много запросов. Попробуйте позже или напишите в Telegram.",
  },
};

export function ContactForm({ locale }: { locale: JournalLocale }) {
  const t = copy[locale];
  const [status, setStatus] = useState<"ready" | "sending" | "invalid" | "error" | "success" | "limited">("ready");
  const pending = status === "sending";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const body = JSON.stringify(Object.fromEntries(new FormData(form)));
    setStatus("sending");
    try {
      const result = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" }, body, cache: "no-store",
      });
      if (!result.ok) {
        setStatus(result.status === 429 ? "limited" : result.status === 400 ? "invalid" : "error");
      } else if ((await result.json()).ok === true) {
        form.reset();
        setStatus("success");
      } else setStatus("error");
    } catch { setStatus("error"); }
  }
  return (
    <form className={styles.form} onSubmit={submit} method="post" action="/api/contact" aria-busy={pending}
      onChange={() => { if (!pending && status !== "ready") setStatus("ready"); }}>
      <label>{t.email}<input name="email" autoComplete="email" type="email" maxLength={254} required readOnly={pending} /></label>
      <label>{t.message}<textarea name="message" rows={5} maxLength={1600} required readOnly={pending} aria-describedby="support-note" /></label>
      <input className={styles.trap} aria-hidden="true" tabIndex={-1} autoComplete="off" name="website" />
      <div id="support-note">{t.note} <a href={sectionHref("/privacy", locale)}>{t.privacy}</a></div>
      <button type="submit" disabled={pending}>{pending ? t.sending : t.send}</button>
      <div role="status" aria-live="polite">{status !== "ready" && !pending ? t[status] : null}</div>
    </form>
  );
}
