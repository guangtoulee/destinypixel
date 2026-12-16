"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { findItems, type SearchItem, type SearchScope } from "@/lib/directory-search";
import type { JournalLocale } from "@/lib/journal-locales";
import styles from "./directory-finder.module.css";

const labels = {
  en: {
    all: "Find a tool, card or guide", tools: "Search tools, e.g. rising sign", journal: "Find a guide, card or hexagram",
    clear: "Clear search", empty: "No matches. Try a shorter name.", loading: "Opening the index…",
    error: "Couldn’t load the index.", retry: "Try again", matches: "Results", more: "Show more",
  },
  zh: {
    all: "搜工具、牌名或文章", tools: "搜索工具，例如「上升星座」", journal: "搜索文章、牌名、卦名或日柱",
    clear: "清空搜索", empty: "没找到，试试更短的词。", loading: "正在打开目录…",
    error: "目录暂时没加载成功。", retry: "重试", matches: "搜索结果", more: "显示更多",
  },
  "zh-TW": {
    all: "搜尋工具、牌名或文章", tools: "搜尋工具，例如「上升星座」", journal: "搜尋文章、牌名、卦名或日柱",
    clear: "清除搜尋", empty: "找不到結果，試試更短的詞。", loading: "正在載入目錄…",
    error: "暫時無法載入目錄。", retry: "重試", matches: "搜尋結果", more: "顯示更多",
  },
  ru: {
    all: "Инструмент, карта или статья", tools: "Поиск по инструментам", journal: "Статья, карта или гексаграмма",
    clear: "Очистить поиск", empty: "Ничего не найдено. Попробуйте одно слово.", loading: "Загрузка каталога…",
    error: "Не удалось открыть каталог.", retry: "Повторить", matches: "Результаты", more: "Показать ещё",
  },
};

const editions = new Map<JournalLocale, Promise<SearchItem[]>>();
function loadIndex(locale: JournalLocale) {
  const pending = editions.get(locale);
  if (pending) return pending;
  // Fetch only the public language index. The text stays in component memory.
  const request = fetch(`/search-index/${locale}`, { credentials: "omit", referrerPolicy: "no-referrer" })
    .then(async response => {
      if (!response.ok) throw new Error("Index unavailable");
      const items: SearchItem[] = await response.json();
      if (!Array.isArray(items)) throw new Error("Invalid index");
      return items;
    })
    .catch(error => {
      editions.delete(locale);
      throw error;
    });
  editions.set(locale, request);
  return request;
}

export default function DirectoryFinder({
  locale, scope, topic, children, filter,
}: {
  locale: JournalLocale;
  scope: SearchScope;
  topic?: string;
  children: ReactNode;
  filter?: ReactNode;
}) {
  const copy = labels[locale];
  const small = scope === "all";
  const pageSize = small ? 7 : 16;
  const [limit, setLimit] = useState(pageSize);
  const [text, setText] = useState("");
  const [index, setIndex] = useState<SearchItem[]>();
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const id = useId();
  const searching = Boolean(text.trim());
  const results = index && searching ? findItems(index, text, scope, topic) : [];
  const status = !searching ? "" : failed ? copy.error : !index ? copy.loading
    : results.length ? `${copy.matches} · ${results.length}` : copy.empty;

  async function prepare() {
    if (busy.current || index) return;
    setFailed(false);
    busy.current = true;
    try { setIndex(await loadIndex(locale)); }
    catch { setFailed(true); }
    finally { busy.current = false; }
  }
  function clear() {
    setText("");
    setLimit(pageSize);
    input.current?.focus();
  }
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing || !text) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      event.preventDefault();
      clear();
      return;
    }
    if (!list.current) return;
    const links = [...list.current.querySelectorAll("a")];
    const position = links.findIndex(link => link === event.target);
    if (!links.length || (position < 0 && event.target !== input.current)) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (event.key === "ArrowUp" && position <= 0) input.current?.focus();
      else links[Math.min(links.length - 1, position + (event.key === "ArrowDown" ? 1 : -1))].focus();
    } else if (event.key === "Enter" && event.target === input.current) {
      event.preventDefault();
      links[0].click();
    }
  }
  return (
    <div className={styles.finder} data-finder={scope} onKeyDown={navigate}>
      <div className={styles.controls}>
        <div className={styles.inputWrap} role="search" aria-label={copy[scope]}>
          <Search aria-hidden size={18} />
          <input
            ref={input} value={text} type="search" placeholder={copy[scope]}
            aria-label={copy[scope]} aria-describedby={id}
            autoComplete="off" spellCheck={false} maxLength={100} enterKeyHint="search"
            onFocus={prepare}
            onChange={event => {
              setText(event.target.value);
              setLimit(pageSize);
              if (event.target.value) void prepare();
            }}
          />
          {text ? <button type="button" aria-label={copy.clear} onClick={clear}><X size={17} aria-hidden /></button>
            : small && <kbd aria-hidden>⌘ / Ctrl K</kbd>}
        </div>
        {filter}
      </div>
      <div className={styles.status} id={id} role="status" aria-atomic="true">
        {status}
        {failed && searching && <button type="button" onClick={prepare}>{copy.retry}</button>}
      </div>
      {index && searching ? (
        <div ref={list} className={styles.matches}>
          {results.slice(0, limit).map(item => (
            <a href={item.href} key={item.href} data-analytics-tool={item.tool}>
              <small>{item.section}</small>
              <span>{item.title}</span>
              <ArrowUpRight size={16} aria-hidden />
            </a>
          ))}
          {results.length > limit && (
            <button type="button" onClick={() => {
              setLimit(limit + pageSize);
              requestAnimationFrame(() => list.current?.querySelectorAll("a")[limit]?.focus());
            }}>{copy.more} · {results.length - limit}</button>
          )}
        </div>
      ) : children}
    </div>
  );
}
