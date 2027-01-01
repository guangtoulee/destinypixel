"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Bookmark, BookOpen, ChevronDown, Compass, Globe2, LayoutGrid, Menu, Orbit, UserRound } from "lucide-react";
import { journalLanguageTags, languageNames, sectionHref } from "@/lib/locale-links";
import { dreamHref, libraryLabel } from "@/lib/dreams/paths";
import type { ReportLocale } from "@/lib/report-i18n";
import { studioEntry } from "@/lib/tarot-studio/entry";
import DirectoryFinder from "../directory-finder";
import styles from "./site-chrome.module.css";

export type V2RealmKey =
  | "discover"
  | "tarot"
  | "sticks"
  | "dreams"
  | "astrology"
  | "iching"
  | "compatibility"
  | "tuteng"
  | "journal"
  | "tools"
  | "atelier";

type RealmItem = {
  key: Exclude<V2RealmKey, "tools" | "atelier">;
  path: string;
  glyph: string;
  label: string;
};

const navLabels = {
  en: {
    subtitle: "Celestial Manuscript",
    navAria: "DestinyPixel realms",
    langAria: "Language",
    home: "Home",
    directory: "Directory",
    more: "All tools",
    learn: "How it works",
    facts: "Pricing & methods",
    contact: "Contact",
    year2027: "2027 Guide",
    colRealms: "Readings",
    colReference: "Resources",
    statement:
      "An East–West symbolic observatory uniting 60 GanZhi Day Pillars, tropical natal charts, Mountain-Lake Tarot, temple fortune sticks, and I Ching casting.",
    boundary: "Symbolic & cultural reflection · Never a fixed verdict.",
    items: {
      discover: "60 Day Pillars",
      tarot: "Tarot",
      sticks: "Fortune Sticks",
      astrology: "Birth Chart",
      iching: "I Ching",
      compatibility: "Compatibility",
      tuteng: "Birth Totem",
      journal: "Journal",
    },
  },
  zh: {
    subtitle: "东方星历 · 问事观心",
    navAria: "DestinyPixel 核心领域导航",
    langAria: "切换语言",
    home: "首页",
    directory: "工具目录",
    more: "全部工具",
    learn: "使用指南",
    facts: "价格与计算说明",
    contact: "联系",
    year2027: "2027 流年手册",
    colRealms: "探索工具",
    colReference: "阅读与帮助",
    statement:
      "融合六十甲子日柱意象、西方回归星盘、本命几何灵构、山湖塔罗、五系灵签与易经六爻的现代命理观星台。",
    boundary: "所有排盘与占问皆作文化体验与自我观照，不替人生下判决。",
    items: {
      discover: "六十日柱",
      tarot: "山湖塔罗",
      sticks: "灵签问事",
      astrology: "本命星盘",
      iching: "易经六爻",
      compatibility: "关系合盘",
      tuteng: "本命灵构",
      journal: "深度专栏",
    },
  },
  "zh-TW": {
    subtitle: "東方星曆 · 問事觀心",
    navAria: "DestinyPixel 主導覽",
    langAria: "切換語言",
    home: "首頁",
    directory: "工具目錄",
    more: "全部工具",
    learn: "使用指南",
    facts: "價格與計算說明",
    contact: "聯絡",
    year2027: "2027 流年手冊",
    colRealms: "探索工具",
    colReference: "閱讀與說明",
    statement: "融合六十甲子日柱意象、西方回歸星盤、本命幾何靈構、山湖塔羅、五系靈籤與易經六爻的現代命理觀星台。",
    boundary: "所有排盤與占問皆供文化體驗與自我觀照，不替人生下判決。",
    items: {
      discover: "六十日柱",
      tarot: "山湖塔羅",
      sticks: "靈籤問事",
      astrology: "本命星盤",
      iching: "易經六爻",
      compatibility: "關係合盤",
      tuteng: "本命靈構",
      journal: "深度專欄",
    },
  },
  ru: {
    subtitle: "Небесный манускрипт",
    navAria: "Разделы DestinyPixel",
    langAria: "Язык",
    home: "Главная",
    directory: "Каталог",
    more: "Все инструменты",
    learn: "Руководство",
    facts: "Методы и цены",
    contact: "Связаться с нами",
    year2027: "Гид 2027",
    colRealms: "Инструменты",
    colReference: "Материалы",
    statement:
      "Восточно-западная символическая обсерватория: 60 столпов дня Бацзы, натальная карта, Таро горного озера, храмовые жребии и гексаграммы И цзин.",
    boundary: "Символическое исследование для самоанализа, а не приговор.",
    items: {
      discover: "60 столпов дня",
      tarot: "Таро",
      sticks: "Жребии",
      astrology: "Звёздная карта",
      iching: "И цзин",
      compatibility: "Совместимость",
      tuteng: "Тотем",
      journal: "Журнал",
    },
  },
} as const;

export function getV2ChromeCopy(locale: ReportLocale) {
  return navLabels[locale];
}

export function getV2RealmItems(locale: ReportLocale): RealmItem[] {
  const c = getV2ChromeCopy(locale);
  return [
    { key: "discover", path: "/discover", glyph: "✦", label: c.items.discover },
    { key: "tarot", path: "/tarot", glyph: "☽", label: c.items.tarot },
    { key: "sticks", path: "/sticks", glyph: "◈", label: c.items.sticks },
    { key: "astrology", path: "/astrology", glyph: "☉", label: c.items.astrology },
    { key: "iching", path: "/iching", glyph: "☰", label: c.items.iching },
    { key: "compatibility", path: "/compatibility", glyph: "∞", label: c.items.compatibility },
    { key: "tuteng", path: "/tuteng", glyph: "❖", label: c.items.tuteng },
    { key: "journal", path: "/journal", glyph: "§", label: c.items.journal },
  ];
}

export function AstrolabeEmblem({ className }: { className?: string }) {
  const gradient = useId();
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`${styles.emblemSvg} ${className ?? ""}`}
    >
      <defs>
        <linearGradient id={gradient} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D6A965" />
          <stop offset="52%" stopColor="#8A6BA8" />
          <stop offset="100%" stopColor="#6D9B8E" />
        </linearGradient>
      </defs>
      <g className={styles.emblemRing}>
        <circle cx="16" cy="16" r="13.5" stroke={`url(#${gradient})`} strokeWidth="1.15" strokeDasharray="2.2 2.2" />
        <circle cx="16" cy="2.5" r="1.3" fill="#C69753" />
        <circle cx="16" cy="29.5" r="1.1" fill="#8A6BA8" />
      </g>
      <circle cx="16" cy="16" r="10.2" stroke="rgba(92, 73, 110, 0.34)" strokeWidth="0.9" />
      <ellipse cx="16" cy="16" rx="10.2" ry="4.6" transform="rotate(-28 16 16)" stroke={`url(#${gradient})`} strokeWidth="0.95" />
      <path
        d="M16 7.2L17.9 14.1L24.8 16L17.9 17.9L16 24.8L14.1 17.9L7.2 16L14.1 14.1L16 7.2Z"
        fill={`url(#${gradient})`}
        fillOpacity="0.9"
      />
      <circle cx="16" cy="16" r="2.1" fill="#FAF6EE" />
    </svg>
  );
}

export function AmbientAstrolabe({
  tone = "parchment",
}: {
  tone?: "parchment" | "night";
} = {}) {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lights = Array.from(layer.querySelectorAll<HTMLElement>("[data-aura]"));
    const positions = lights.map(() => ({ x: 0, y: 0 }));
    const speeds = [92, 235, 410];
    let targetX = 0, targetY = 0, frame = 0, last = 0;

    function tick(time: number) {
      frame = 0;
      if (document.hidden || media.matches) return;
      const dt = Math.min(48, time - last || 16);
      last = time;
      let moving = false;
      lights.forEach((light, index) => {
        const position = positions[index];
        const ease = 1 - Math.exp(-dt / speeds[index]);
        position.x += (targetX - position.x) * ease;
        position.y += (targetY - position.y) * ease;
        const dx = position.x * [1, -.6, .24][index];
        const dy = position.y * [1, .48, -.31][index];
        light.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        moving ||= Math.abs(targetX - position.x) + Math.abs(targetY - position.y) > 0.35;
      });
      if (moving) frame = requestAnimationFrame(tick);
    }

    function move(x: number, y: number) {
      targetX = x;
      targetY = y;
      if (!frame && !media.matches && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function follow(event: PointerEvent) {
      if (!event.isPrimary || media.matches) return;
      const strength = event.pointerType === "touch" ? .62 : 1;
      move((event.clientX - innerWidth * .5) * strength, (event.clientY - innerHeight * .5) * strength);
    }
    function rest() { move(0, 0); }
    function release(event: PointerEvent) { if (event.pointerType !== "mouse") rest(); }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      targetX = targetY = 0;
      lights.forEach((light, i) => {
        light.style.removeProperty("transform");
        positions[i] = { x: 0, y: 0 };
      });
    }
    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };
    window.addEventListener("pointermove", follow, options);
    window.addEventListener("pointerdown", follow, options);
    window.addEventListener("pointerup", release, options);
    window.addEventListener("pointercancel", rest, options);
    window.addEventListener("blur", rest, options);
    document.documentElement.addEventListener("pointerleave", rest, options);
    document.addEventListener("visibilitychange", reset, options);
    media.addEventListener("change", reset, options);
    return () => {
      listeners.abort();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={layerRef} className={styles.ambientLayer} data-tone={tone} aria-hidden="true">
      <div className={styles.auraGlow} data-aura="sun" />
      <div className={styles.auraGlow} data-aura="violet" />
      <div className={styles.auraGlow} data-aura="jade" />
      <div className={styles.vellumGrain} />
      <svg className={styles.astrolabeBackdrop} viewBox="0 0 600 600" fill="none">
        <g className={styles.slowSpin}>
          <circle cx="300" cy="300" r="276" stroke="currentColor" strokeWidth="1" />
          <circle cx="300" cy="300" r="254" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 7" />
          <circle cx="300" cy="300" r="198" stroke="currentColor" strokeWidth="0.85" />
          <ellipse cx="300" cy="300" rx="254" ry="104" transform="rotate(-24 300 300)" stroke="currentColor" strokeWidth="0.9" />
          <ellipse cx="300" cy="300" rx="254" ry="104" transform="rotate(36 300 300)" stroke="currentColor" strokeWidth="0.75" strokeDasharray="5 6" />
          <line x1="24" y1="300" x2="576" y2="300" stroke="currentColor" strokeWidth="0.7" />
          <line x1="300" y1="24" x2="300" y2="576" stroke="currentColor" strokeWidth="0.7" />
          <circle cx="300" cy="46" r="4.5" fill="currentColor" />
          <circle cx="498" cy="300" r="3.5" fill="currentColor" />
          <circle cx="158" cy="442" r="4" fill="currentColor" />
        </g>
        <g className={styles.reverseSpin}>
          <circle cx="300" cy="300" r="136" stroke="currentColor" strokeWidth="0.85" strokeDasharray="2 5" />
          <polygon points="300,164 418,368 182,368" stroke="currentColor" strokeWidth="0.7" />
          <polygon points="300,436 418,232 182,232" stroke="currentColor" strokeWidth="0.7" />
        </g>
      </svg>

      <svg className={styles.astrolabeBackdropSecondary} viewBox="0 0 500 500" fill="none">
        <g className={styles.reverseSpin}>
          <circle cx="250" cy="250" r="228" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" />
          <circle cx="250" cy="250" r="176" stroke="currentColor" strokeWidth="0.85" />
          <ellipse cx="250" cy="250" rx="212" ry="88" transform="rotate(28 250 250)" stroke="currentColor" strokeWidth="0.85" />
        </g>
      </svg>
    </div>
  );
}

const localeShortLabels: Record<ReportLocale, string> = { en: "EN", zh: "简体", "zh-TW": "繁體", ru: "RU" };
const dreamNavLabel = { en: "Dreams", zh: "解梦", "zh-TW": "解夢" };
const navigation = {
  en: {
    account: "My account", self: "Birth & identity", ask: "Ask a question", read: "Explore", saved: "My collection",
    menu: "Menu", explore: "Explore", orbit: "Star Loom", gallery: "Motion gallery", atelier: "Bracelet studio",
    chart: "Birth chart", sticks: "Fortune sticks", pair: "Compatibility", tarot: "Tarot", journal: "Journal",
  },
  zh: {
    account: "我的账号", self: "从出生开始", ask: "问一件事", read: "探索与阅读", saved: "我的收藏",
    menu: "菜单", explore: "探索", orbit: "星命仪", gallery: "动态画廊", atelier: "五行手串",
    chart: "星盘", sticks: "抽签", pair: "合盘", tarot: "塔罗", journal: "专栏",
  },
  "zh-TW": {
    account: "我的帳號", self: "從出生開始", ask: "問一件事", read: "探索與閱讀", saved: "我的收藏",
    menu: "選單", explore: "探索", orbit: "星命儀", gallery: "動態畫廊", atelier: "五行手串",
    chart: "星盤", sticks: "抽籤", pair: "合盤", tarot: "塔羅", journal: "專欄",
  },
  ru: {
    account: "Мой аккаунт", self: "О себе", ask: "Задать вопрос", read: "Изучить", saved: "Моя коллекция",
    menu: "Меню", explore: "Ещё", orbit: "Звёздный круг", gallery: "Галерея", atelier: "Браслеты",
    chart: "Натальная карта", sticks: "Жребии", pair: "Совместимость", tarot: "Таро", journal: "Журнал",
  },
} as const;

export function SiteHeaderV2({
  locale,
  current,
  basePath = "/",
  locales = ["en", "zh", "zh-TW", "ru"],
  languageSlot,
  localePath,
  onLocaleChange,
  tone = "light",
}: {
  locale: ReportLocale;
  current?: V2RealmKey;
  basePath?: string;
  locales?: readonly ReportLocale[];
  languageSlot?: ReactNode;
  localePath?: (value: ReportLocale) => string;
  onLocaleChange?: (value: ReportLocale) => void;
  tone?: "light" | "night";
}) {
  const copy = getV2ChromeCopy(locale);
  const n = navigation[locale];
  const go = (path: string) => sectionHref(path, locale);
  const year = sectionHref("/2027", locale);
  const studio = studioEntry(locale);
  const primary = [
    ["tarot", n.tarot], ["sticks", n.sticks], ["astrology", n.chart],
    ["compatibility", n.pair],
    ...(locale === "ru" ? [] : [["dreams", dreamNavLabel[locale]] as const]),
    ["journal", n.journal],
  ] as const;
  const groups = [
    { title: n.self, icon: Orbit, entries: [
      [go("/discover"), copy.items.discover], [go("/astrology"), copy.items.astrology],
      [go("/compatibility"), copy.items.compatibility], [go("/tuteng"), copy.items.tuteng],
    ] },
    { title: n.ask, icon: Compass, entries: [
      [go("/tarot"), copy.items.tarot], [studio.href, studio.title], [go("/sticks"), copy.items.sticks],
      ...(locale === "ru" ? [] : [[dreamHref(locale), libraryLabel[locale]] as const]),
      [go("/iching"), copy.items.iching],
    ] },
    { title: n.read, icon: BookOpen, entries: [
      [go("/journal"), copy.items.journal], [go("/motion"), n.gallery],
      [go("/atelier"), n.atelier], [year, copy.year2027],
    ] },
  ] as const;
  const header = useRef<HTMLElement>(null);
  const menuGroup = useId();

  // Native disclosures stay navigable before hydration. Clicking away or leaving
  // either disclosure by keyboard must also dismiss it without stealing focus.
  useEffect(() => {
    const node = header.current;
    if (!node) return;
    function closeOutside(event: Event) {
      for (const disclosure of node!.querySelectorAll<HTMLDetailsElement>("details[open]")) {
        if (!disclosure.contains(event.target as Node)) disclosure.open = false;
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing) return;
      if (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey) {
        if (document.querySelector('dialog[open], [aria-modal="true"]') ||
            (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]'))) return;
        const panel = node!.querySelector<HTMLDetailsElement>("[data-directory]");
        const input = panel?.querySelector<HTMLInputElement>('input[type="search"]');
        if (!panel || !input) return;
        event.preventDefault();
        panel.open = true;
        input.focus();
        return;
      }
      if (event.key !== "Escape") return;
      const open = node!.querySelector<HTMLDetailsElement>("details[open]");
      if (open) {
        open.open = false;
        open.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const onSection = (href: string) => href.split("?")[0] === basePath && !href.includes("#");
  const account = n.account;
  return (
    <header ref={header} className={styles.headerWrap} data-v2-header data-tone={tone}
      data-journal-masthead={current === "journal" || undefined}
      data-celestial-header={current === "tarot" || current === "astrology" || undefined}
      onClick={event => {
        const link = (event.target as HTMLElement).closest("a");
        const owner = link?.closest("details");
        if (owner) {
          owner.open = false;
          if (event.defaultPrevented) owner.querySelector("summary")?.focus();
        }
      }}
    >
      <div className={styles.headerInner}>
        <a className={styles.brandLink} href={go("/")} aria-label={`DestinyPixel · ${copy.home}`}>
          <AstrolabeEmblem />
          <span className={styles.brandWordmark}>DestinyPixel</span>
        </a>
        <nav className={styles.realmNav} aria-label={copy.navAria} data-section-navigation data-realms-bar>
          <div className={styles.primaryLinks}>
            {primary.map(([key, label]) => (
              <a key={key} href={go(`/${key}`)} data-active={current === key || undefined}
                aria-current={basePath === `/${key}` ? "page" : undefined}>{label}</a>
            ))}
          </div>
          <details name={menuGroup} className={styles.directory} data-directory>
            <summary data-realm-toggle>
              <span className={styles.wideAction}>{n.explore}<ChevronDown size={14} aria-hidden /></span>
              <span className={styles.compactAction}><Menu size={22} aria-hidden /><span>{n.menu}</span></span>
            </summary>
            <div className={styles.menuPanel}>
              <DirectoryFinder key={locale} locale={locale} scope="all">
                <div className={styles.menuColumns}>
                  {groups.map(({ title, icon: Icon, entries }) => (
                    <div key={title}>
                      <p><Icon size={16} aria-hidden />{title}</p>
                      {entries.map(([href, label]) =>
                        <a key={href} href={href} aria-current={onSection(href) ? "page" : undefined}>{label}</a>
                      )}
                    </div>
                  ))}
                </div>
              </DirectoryFinder>
              <div className={styles.menuBase}>
                <a href={go("/tools")} aria-current={current === "tools" ? "page" : undefined}>
                  <LayoutGrid size={16} aria-hidden />{copy.directory}
                </a>
                <a href={`/xingpan?locale=${locale}`}><Orbit size={16} aria-hidden />{n.orbit}</a>
                <a href={go("/collection")} aria-current={basePath === "/collection" ? "page" : undefined}><Bookmark size={16} aria-hidden />{n.saved}</a>
              </div>
            </div>
          </details>
        </nav>
        <div className={styles.utilities}>
          <details name={menuGroup} className={styles.language}>
            <summary aria-label={`${copy.langAria} · ${languageNames[locale]}`} data-language-toggle>
              <Globe2 size={17} aria-hidden />{localeShortLabels[locale]}
              <ChevronDown size={13} aria-hidden />
            </summary>
            <div className={styles.localeSlot}>
              {languageSlot ?? (
                <nav aria-label={copy.langAria}>
                  {locales.map(target => (
                    <a key={target} href={localePath?.(target) ?? sectionHref(basePath, target)}
                      onClick={onLocaleChange ? event => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                        event.preventDefault();
                        onLocaleChange(target);
                      } : undefined}
                      lang={journalLanguageTags[target]}
                      hrefLang={journalLanguageTags[target]} aria-current={target === locale ? "page" : undefined}>
                      {languageNames[target]}
                    </a>
                  ))}
                </nav>
              )}
            </div>
          </details>
          <a className={styles.profile} href={go("/account")} aria-label={account} title={account}>
            <UserRound size={19} strokeWidth={1.65} aria-hidden />
          </a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooterV2({ locale }: { locale: ReportLocale }) {
  const copy = getV2ChromeCopy(locale);
  const realms = getV2RealmItems(locale);
  const yearHref = sectionHref("/2027", locale);

  return (
    <footer className={styles.footer}>
      <div className={styles.footerGrid}>
        <div className={styles.footerBrand}>
          <a className={styles.brandLink} href={sectionHref("/", locale)}>
            <AstrolabeEmblem />
            <span className={styles.brandText}>
              <span className={styles.brandWordmark}>DestinyPixel</span>
              <span className={styles.brandSub}>{copy.subtitle}</span>
            </span>
          </a>
          <p className={styles.footerStatement}>{copy.statement}</p>
        </div>

        <div>
          <p className={styles.footerColTitle}>{copy.colRealms}</p>
          <nav className={styles.footerNav} aria-label={copy.colRealms}>
            {realms.slice(0, 6).map(item => (
              <a key={item.key} href={sectionHref(item.path, locale)}>
                {item.label}
              </a>
            ))}
            <a href={sectionHref("/tuteng", locale)}>{copy.items.tuteng}</a>
            <a href={yearHref} hrefLang={journalLanguageTags[locale]}>
              {copy.year2027}
            </a>
          </nav>
        </div>

        <div>
          <p className={styles.footerColTitle}>{copy.colReference}</p>
          <nav className={styles.footerNav} aria-label={copy.colReference}>
            <a href={sectionHref("/tools", locale)}>{copy.more}</a>
            <a href={sectionHref("/journal", locale)}>{copy.items.journal}</a>
            <a href="/learn" hrefLang="en">{copy.learn}{locale !== "en" ? " · EN" : ""}</a>
          </nav>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <span>© {new Date().getFullYear()} DestinyPixel</span>
        <span>{copy.boundary}</span>
      </div>
    </footer>
  );
}
