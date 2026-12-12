"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Film,
  ImageIcon,
  Search,
  Sparkle,
} from "lucide-react";
import { SiteHeaderV2 } from "@/components/v2/site-chrome";
import type { ReportLocale } from "@/lib/report-i18n";
import type { Portrait } from "./catalog";
import type { Labels } from "./copy";
import Artwork from "./portrait";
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
function normalized(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\p{M}\s_-]/gu, "");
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
  const stage = useRef<HTMLElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const editions = useMemo(() => cards.filter((card) => card.motion), [cards]);
  const query = normalized(term);
  const matches = useMemo(
    () =>
      (films ? editions : cards).filter(
        (card) =>
          (element === "" || card.stemElement === Number(element)) &&
          (!query || normalized(card.keywords).includes(query)),
      ),
    [cards, editions, films, element, query],
  );
  // Filtering thumbnails should not start a new MP4 request for every keystroke.
  const selected = cards.find((card) => card.slug === slug) ?? cards[0];
  const position = matches.indexOf(selected);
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
                {{ en: "EN", zh: "简体", "zh-TW": "繁體", ru: "RU" }[language]}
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
          <div className={styles.caption} aria-live="polite" aria-atomic>
            <p className={styles.edition}>
              {selected.motion ? (
                <Film size={15} aria-hidden />
              ) : (
                <ImageIcon size={15} aria-hidden />
              )}
              {selected.motion ? c.film : c.still}
              <span />
              <b>{String(selected.number).padStart(2, "0")}</b> / {cards.length}
            </p>
            <h2>{selected.name}</h2>
            <p className={styles.identity}>
              <strong>{selected.pillar}</strong> {selected.pronunciation}{" "}
              <span>·</span> {selected.master}
            </p>
            <p className={styles.quote}>{selected.headline}</p>
            <a
              className={styles.action}
              href={path("/discover", locale, selected.slug)}
            >
              {c.detail} <ArrowUpRight size={17} aria-hidden />
            </a>
          </div>
        </section>
        <section className={styles.library} aria-label={c.browse}>
          <div className={styles.controls}>
            <div role="group" aria-label={c.browse} className={styles.toggle}>
              <button
                type="button"
                aria-pressed={films}
                disabled={!editions.length}
                onClick={() => {
                  setFilms(true);
                  if (!selected.motion && editions.length)
                    setSlug(editions[0].slug);
                }}
              >
                {c.film}
                <small>{editions.length}</small>
              </button>
              <button
                type="button"
                aria-pressed={!films}
                onClick={() => setFilms(false)}
              >
                {c.all}
                <small>{cards.length}</small>
              </button>
            </div>
            <select
              aria-label={c.elements}
              value={element}
              onChange={(event) => setElement(event.target.value)}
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
                onChange={(event) => {
                  if (!term && event.target.value) setFilms(false);
                  setTerm(event.target.value);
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
