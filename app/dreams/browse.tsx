"use client";
import { useState } from "react";
import {
  Search,
  X,
  ArrowUpRight,
  ArrowDown,
  Sparkles,
  Spline,
  Gem,
  Footprints,
  Wind,
  Feather,
  Heart,
  Waves,
  Flame,
  MoonStar,
  Baby,
  Dog,
  Cat,
} from "lucide-react";
import { dreamHref } from "@/lib/dreams/paths";
import type { DreamCategory, DreamLocale } from "@/lib/dreams/types";
import { findDreams, type DreamSearchIndexItem } from "@/lib/dreams/search";
import type { DreamCopy } from "@/lib/dreams/copy";
import styles from "./dreams.module.css";

const icons = {
  snake: Spline,
  "teeth-falling-out": Gem,
  "being-chased": Footprints,
  falling: Wind,
  flying: Feather,
  "ex-partner": Heart,
  "water-drowning": Waves,
  fire: Flame,
  death: MoonStar,
  pregnant: Baby,
  dog: Dog,
  cat: Cat,
};
function writeDream(detail: string) {
  window.dispatchEvent(new CustomEvent("dream:prefill", { detail }));
}

export function Browse({
  c,
  index,
  locale,
}: {
  c: DreamCopy["browse"];
  index: DreamSearchIndexItem[];
  locale: DreamLocale;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DreamCategory | "all">("all");
  const results = findDreams(index, query).filter((i) => category === "all" || i.category === category);
  const suggestions =
    category === "objects-wealth" || category === "folklore-spirits" ? c.suggestions[category] : [];
  return (
    <>
      <div className={styles.hero}>
        <div className={styles.wrap}>
          <div className={styles.intro}>
            <div className={styles.kicker}>
              <Sparkles size={16} aria-hidden />
              {c.eyebrow}
            </div>
            <h1>{c.heading}</h1>
            <p>{c.intro}</p>
            <form
              role="search"
              className={styles.search}
              onSubmit={(e) => {
                e.preventDefault();
                document.getElementById("topics")?.focus();
              }}
            >
              <Search size={22} aria-hidden />
              <input
                aria-label={c.search}
                placeholder={c.placeholder}
                type="search"
                spellCheck={false}
                maxLength={180}
                autoComplete="off"
                value={query}
                onChange={(e) => {
                  setQuery(e.currentTarget.value);
                  setCategory("all");
                }}
              />
              {query && (
                <button type="button" aria-label={c.clear} onClick={() => setQuery("")}>
                  <X size={19} />
                </button>
              )}
            </form>
            <a href="#interpret" className={styles.jump}>
              {c.jump}
              <ArrowDown size={16} />
            </a>
          </div>
        </div>
      </div>
      <div className={styles.wrap}>
        <section className={styles.library} aria-labelledby="topics">
          <h2 tabIndex={-1} id="topics" aria-live="polite">
            {query ? c.matches : c.guides} <span>{results.length}</span>
          </h2>
          <div className={styles.filters} role="group" aria-label={c.label}>
            {(["all", ...Object.keys(c.categories)] as (DreamCategory | "all")[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={category === key}
                onClick={() => {
                  setCategory(key);
                  setQuery("");
                }}
              >
                {key === "all" ? c.all : c.categories[key]}
              </button>
            ))}
          </div>
          {results.length ? (
            <div className={styles.grid}>
              {results.map(({ slug, title }) => {
                const Icon = icons[slug];
                return (
                  <a key={slug} href={dreamHref(locale, slug)}>
                    <div className={styles.icon}>
                      <Icon size={24} strokeWidth={1.55} aria-hidden />
                    </div>
                    <div>
                      <h3>{title}</h3>
                      <p>{c.hints[slug]}</p>
                    </div>
                    <ArrowUpRight size={17} aria-hidden />
                  </a>
                );
              })}
            </div>
          ) : (
            <div className={styles.empty}>
              <h3>{suggestions.length ? c.examples : c.empty}</h3>
              <p>{c.fallback}</p>
              {suggestions.length ? (
                suggestions.map((s) => (
                  <button className={styles.reference} type="button" key={s} onClick={() => writeDream(s)}>
                    {s}
                    <ArrowDown size={16} />
                  </button>
                ))
              ) : (
                <button type="button" className={styles.primary} onClick={() => writeDream(query)}>
                  {c.use}
                  <ArrowDown size={16} />
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
