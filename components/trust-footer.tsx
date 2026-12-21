"use client";

import { Suspense } from "react";
import { useSearchParams, useSelectedLayoutSegments } from "next/navigation";
import { resolvedDocumentPath } from "@/lib/document-locale";
import { journalLanguageTags, type JournalLocale } from "@/lib/locale-links";
import { footerMode, footerLocale, trustLinks } from "@/lib/trust-navigation";
import styles from "./trust-footer.module.css";

function Colophon({ path, locale }: { path: string; locale: JournalLocale }) {
  const title = { en: "Site information", zh: "网站信息", "zh-TW": "網站資訊", ru: "Информация о сайте" }[locale];
  return (
    <footer className={styles.colophon} lang={journalLanguageTags[locale]} data-server-localized data-trust-footer>
      <nav aria-label={title}>
        {trustLinks(locale).map(link => (
          <a key={link.path} href={link.href} aria-current={link.path === path ? "page" : undefined}>{link.text}</a>
        ))}
      </nav>
    </footer>
  );
}

function LocalizedColophon({ path }: { path: string }) {
  return <Colophon path={path} locale={footerLocale(path, useSearchParams().getAll("locale"))} />;
}

export function TrustFooter() {
  const path = resolvedDocumentPath(useSelectedLayoutSegments());
  const mode = footerMode(path);
  if (!mode) return null;
  const english = <Colophon path={path} locale="en" />;
  return mode === "english" ? english : (
    <Suspense fallback={english}><LocalizedColophon path={path} /></Suspense>
  );
}
