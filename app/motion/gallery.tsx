"use client";

import { languageNames } from "@/lib/locale-links";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Film,
  ImageIcon,
  ListVideo,
  Maximize2,
  Minimize2,
  Search,
  Sparkle,
} from "lucide-react";
import { SiteHeaderV2 } from "@/components/v2/site-chrome";
import type { ReportLocale } from "@/lib/report-i18n";
import type { Portrait } from "./catalog";
import type { Labels } from "./copy";
import Artwork from "./portrait";
import { galleryFilter, nextFilm, selectionForFilter } from "./filters";
import styles from "./gallery.module.css";

type Props = {
  locale: ReportLocale;
  cards: Portrait[];
  initial: string;
  labels: Labels;
  elements: string[];
};
function path(base: string, locale: ReportLocale, slug?: string) {
  const params = new URLSearchParams();
  if (locale !== "en") params.set("locale", locale);
  if (slug) params.set("pillar", slug);
  return params.size ? `${base}?${params}` : base;
}
export default function Gallery({
  locale,
  cards,
  initial,
  labels: c,
  elements,
}: Props) {
  const [slug, setSlug] = useState(initial);
  const [films, setFilms] = useState(
    !!cards.find((card) => card.slug === initial)?.motion,
  );
  const [term, setTerm] = useState("");
  const [element, setElement] = useState("");
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [sequence, setSequence] = useState(false);
  const expandButton = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const { matches, totalFilms, complete } = useMemo(
    () => galleryFilter(cards, term, element, films),
    [cards, term, element, films],
  );
  function applyFilter(nextFilms: boolean, nextElement: string) {
    setFilms(nextFilms);
    setElement(nextElement);
    const next = galleryFilter(cards, term, nextElement, nextFilms);
    setSlug(selectionForFilter(next.matches, slug));
  }
  // Filtering thumbnails should not start a new MP4 request for every keystroke.
  const selected = cards.find((card) => card.slug === slug) ?? cards[0];
  const position = matches.indexOf(selected);
  const next = nextFilm(matches, selected.slug);
  const canMove = matches.length > 1 || (matches.length === 1 && position < 0);
  const move = useCallback(
    (delta: number) => {
      if (canMove) {
        const next =
          position < 0
            ? delta > 0
              ? 0
              : matches.length - 1
            : (position + delta + matches.length) % matches.length;
        setSlug(matches[next].slug);
      }
    },
    [canMove, matches, position],
  );
  useEffect(() => {
    if (
      selected.slug !== initial ||
      window.location.search.includes("pillar=")
    ) {
      const href = path("/motion", locale, selected.slug);
      if (window.location.pathname + window.location.search !== href)
        window.history.replaceState(null, "", href);
    }
  }, [initial, locale, selected.slug]);
  useEffect(() => {
    if (!expanded || !stage.current) return;
    // Keep the same video mounted, including on phones without element fullscreen.
    const restore: HTMLElement[] = [];
    let node: HTMLElement = stage.current;
    while (node.parentElement && node !== document.body) {
      for (const sibling of node.parentElement.children) {
        if (
          sibling instanceof HTMLElement &&
          sibling !== node &&
          !sibling.inert
        ) {
          sibling.inert = true;
          restore.push(sibling);
        }
      }
      node = node.parentElement;
    }
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    const button = expandButton.current;
    button?.focus({ preventScroll: true });
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setSequence(false);
      setExpanded(false);
    }
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("keydown", escape);
      root.style.overflow = before;
      restore.forEach((sibling) => {
        sibling.inert = false;
      });
      button?.focus({ preventScroll: true });
    };
  }, [expanded]);
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return;
      if (
        event.target instanceof Element &&
        event.target.closest(
          "input,select,textarea,[contenteditable],header,footer,dialog",
        )
      )
        return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        move(event.key === "ArrowRight" ? 1 : -1);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [move]);
  function choose(portrait: Portrait) {
    setSlug(portrait.slug);
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  }
  function showAll() {
    setTerm("");
    setElement("");
    setFilms(false);
  }
  return (
    <>
      <SiteHeaderV2
        locale={locale}
        current="discover"
        basePath="/motion"
        languageSlot={
          <nav aria-label={c.language}>
            {(["en", "zh", "zh-TW", "ru"] as const).map((language) => (
              <a
                key={language}
                href={path("/motion", language, selected.slug)}
                aria-current={language === locale ? "page" : undefined}
              >
                {languageNames[language]}
              </a>
            ))}
          </nav>
        }
      />
      <div className={styles.shell}>
        <div className={styles.heading}>
          <h1>
            <Sparkle size={16} aria-hidden />
            {c.title}
          </h1>
          <a href={path("/", locale)}>
            <ArrowLeft size={15} aria-hidden />
            {c.home}
          </a>
        </div>
        <section
          className={styles.stage}
          data-expanded={expanded}
          role={expanded ? "dialog" : undefined}
          aria-modal={expanded || undefined}
          ref={stage}
          tabIndex={-1}
          aria-label={c.switch}
        >
          <div
            className={styles.reel}
            onTouchStart={(e) => {
              const finger = e.touches[0];
              swipe.current =
                e.touches.length === 1
                  ? { x: finger.clientX, y: finger.clientY }
                  : null;
            }}
            onTouchCancel={() => {
              swipe.current = null;
            }}
            onTouchEnd={(e) => {
              if (!swipe.current) return;
              const dx = e.changedTouches[0].clientX - swipe.current.x;
              const dy = e.changedTouches[0].clientY - swipe.current.y;
              swipe.current = null;
              if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4)
                move(dx < 0 ? 1 : -1);
            }}
          >
            <button
              type="button"
              className={styles.arrow}
              disabled={!canMove}
              aria-label={c.previous}
              onClick={() => move(-1)}
            >
              <ChevronLeft aria-hidden size={23} />
            </button>
            <Artwork
              key={selected.slug}
              card={selected}
              labels={c}
              paused={paused}
              onPause={setPaused}
              onAdvance={sequence && next ? () => setSlug(next) : undefined}
            />
            <button
              type="button"
              className={styles.arrow}
              disabled={!canMove}
              aria-label={c.next}
              onClick={() => move(1)}
            >
              <ChevronRight aria-hidden size={23} />
            </button>
          </div>
          <div className={styles.caption}>
            <div aria-live="polite" aria-atomic>
              <p className={styles.edition}>
                {selected.motion ? (
                  <Film size={15} aria-hidden />
                ) : (
                  <ImageIcon size={15} aria-hidden />
                )}
                {selected.motion ? c.film : c.still}
                <span />
                <b>{String(selected.number).padStart(2, "0")}</b> /{" "}
                {cards.length}
              </p>
              <h2>{selected.name}</h2>
              <p className={styles.identity}>
                <strong>{selected.pillar}</strong> {selected.pronunciation}{" "}
                <span>·</span> {selected.master}
              </p>
              <p className={styles.quote}>{selected.headline}</p>
            </div>
            <div className={styles.actions}>
              {expanded ? (
                next && (
                  <button
                    type="button"
                    aria-pressed={sequence}
                    onClick={() => {
                      if (!sequence) setPaused(false);
                      setSequence(!sequence);
                    }}
                  >
                    <ListVideo size={18} aria-hidden />
                    {c.advance}
                  </button>
                )
              ) : (
                <a
                  className={styles.action}
                  href={path("/discover", locale, selected.slug)}
                >
                  {c.detail} <ArrowUpRight size={17} aria-hidden />
                </a>
              )}
              <button
                ref={expandButton}
                type="button"
                aria-expanded={expanded}
                onClick={() => {
                  setSequence(false);
                  setExpanded(!expanded);
                }}
              >
                {expanded ? (
                  <>
                    <Minimize2 size={16} aria-hidden />
                    {c.close}
                  </>
                ) : (
                  <>
                    <Maximize2 size={16} aria-hidden />
                    {c.expand}
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
        <section className={styles.library} aria-label={c.browse}>
          <div className={styles.controls}>
            {complete ? (
              <p className={styles.count} role="status">
                <Film size={17} aria-hidden />
                <span>
                  {c.total} <strong>{cards.length}</strong>
                </span>
                <span>
                  {c.results} <strong>{matches.length}</strong>
                </span>
              </p>
            ) : (
              <div role="group" aria-label={c.browse} className={styles.toggle}>
                <button
                  type="button"
                  aria-pressed={films}
                  disabled={!totalFilms}
                  onClick={() => applyFilter(true, element)}
                >
                  {c.film}
                  <small>{totalFilms}</small>
                </button>
                <button
                  type="button"
                  aria-pressed={!films}
                  onClick={() => applyFilter(false, element)}
                >
                  {c.all}
                  <small>{cards.length}</small>
                </button>
              </div>
            )}
            <select
              aria-label={c.elements}
              value={element}
              onChange={(event) => applyFilter(films, event.target.value)}
            >
              <option value="">{c.every}</option>
              {elements.map((name, index) => (
                <option value={index} key={name}>
                  {name}
                </option>
              ))}
            </select>
            <label>
              <Search size={17} aria-hidden />
              <input
                type="search"
                placeholder={c.search}
                value={term}
                aria-label={c.search}
                onChange={(event) => setTerm(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.nativeEvent.isComposing &&
                    matches[0]
                  )
                    choose(matches[0]);
                }}
              />
            </label>
          </div>
          {matches.length === 0 && (
            <div role="status" className={styles.empty}>
              <p>{c.none}</p>
              <button onClick={showAll} type="button">
                {c.reset}
              </button>
            </div>
          )}
          <div className={styles.grid}>
            {matches.map((card) => (
              <button
                key={card.slug}
                type="button"
                className={styles.tile}
                aria-pressed={selected === card}
                onClick={() => choose(card)}
              >
                <span className={styles.thumb}>
                  <Image
                    src={card.image}
                    width={240}
                    height={320}
                    alt=""
                    sizes="(max-width: 640px) 29vw, (max-width: 930px) 21vw, 178px"
                    draggable={false}
                  />
                  <span>
                    {card.motion ? (
                      <Film size={13} aria-hidden />
                    ) : (
                      <ImageIcon size={13} aria-hidden />
                    )}
                    {card.motion ? c.film : c.still}
                  </span>
                </span>
                <span className={styles.name}>{card.name}</span>
                <span className={styles.code}>
                  {String(card.number).padStart(2, "0")} · {card.pillar}
                </span>
              </button>
            ))}
          </div>
          <a
            className={styles.guide}
            href={path("/journal/day-pillars", locale)}
          >
            {c.guide}
            <ArrowUpRight size={16} aria-hidden />
          </a>
        </section>
      </div>
    </>
  );
}
