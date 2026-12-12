"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useState } from "react";
import type { ReportLocale } from "@/lib/report-i18n";
import { collectArt } from "./device-art";
import styles from "./collect-button.module.css";

const labels = {
  en: [
    "Save on device",
    "View collection ↗",
    "Couldn’t save. Check browser storage and try again.",
    "Anyone using this browser can see saved artwork.",
  ],
  zh: [
    "收藏到本机",
    "查看收藏 ↗",
    "收藏失败，请检查浏览器存储空间后重试。",
    "使用此浏览器的人都能看到本机收藏。",
  ],
  "zh-TW": [
    "收藏至本機",
    "查看收藏 ↗",
    "收藏失敗，請檢查瀏覽器儲存空間後重試。",
    "使用此瀏覽器的人都能看到本機收藏。",
  ],
  ru: [
    "Сохранить на устройстве",
    "К коллекции ↗",
    "Проверьте доступ к хранилищу браузера и повторите попытку.",
    "Коллекция видна всем, кто пользуется этим браузером.",
  ],
};

type Props = { locale: ReportLocale; className?: string; dark?: boolean } & (
  { pillar: string; png?: never } | { png: Blob; pillar?: never }
);

export function CollectButton({ locale, pillar, png, dark, className }: Props) {
  const source = pillar ?? png;
  const [status, setStatus] = useState<{
    source: string | Blob;
    state: "saving" | "saved" | "error";
  }>();
  const state = status?.source === source ? status.state : null;
  const [save, view, error, note] = labels[locale];
  async function saveArt() {
    setStatus({ source, state: "saving" });
    try {
      await collectArt(source);
      setStatus({ source, state: "saved" });
    } catch {
      setStatus({ source, state: "error" });
    }
  }
  return (
    <span
      className={styles.wrap}
      data-dark={dark || undefined}
      aria-live="polite"
    >
      {state === "saved" ? (
        <a
          className={className}
          href={`/collection?locale=${locale}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <BookmarkCheck size={16} aria-hidden />
          {view}
        </a>
      ) : (
        <button
          className={className}
          type="button"
          title={note}
          onClick={saveArt}
          disabled={state === "saving"}
        >
          <Bookmark size={16} aria-hidden />
          {save}
        </button>
      )}
      {state === "error" && <small role="alert">{error}</small>}
    </span>
  );
}
