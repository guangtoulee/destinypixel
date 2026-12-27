"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type KeyboardEvent, type PointerEvent } from "react";
import {
  ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, CircleHelp, GalleryHorizontalEnd,
  Layers, Library, LoaderCircle, LockKeyhole, MoonStar, Orbit, PencilLine, Sparkle,
} from "lucide-react";
import ArchetypeMotionPlayer from "@/components/archetype-motion-player";
import { YearReviewLink } from "@/components/celestial/year-review-link";
import { CollectButton } from "@/components/collection/collect-button";
import { orbitLanguage } from "@/components/orbit/language";
import { archetypeMotion, archetypePosterPath, archetypeVideoPath } from "@/lib/archetype-motion";
import { trackToolEvent } from "@/lib/analytics";
import { birthDateHandoffEvent, offerBirthDate } from "@/lib/birth-date-handoff";
import { offerCompatibilityHandoff } from "@/lib/compatibility/handoff";
import type { ReportLocale } from "@/lib/report-i18n";
import { sectionHref } from "@/lib/locale-links";
import { studioEntry } from "@/lib/tarot-studio/entry";
import type { homeCopy } from "./home-copy";
import styles from "./home-hero.module.css";

export type PillarMiniPreview = {
  pillar: string;
  cycleIndex: number;
  slug: string;
  name: string;
  master: string;
  animal: string;
  snippet: string;
};

type Props = { locale: ReportLocale; copy: ReturnType<typeof homeCopy>; pillars: Record<string, PillarMiniPreview> };
const modes = ["birth", "pair", "ask"] as const;
type Mode = (typeof modes)[number];
const questions = [
  { path: "/tarot", icon: Layers }, { path: "/sticks", icon: Library }, { path: "/iching", icon: Orbit },
];

function localTodayIso() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function portraitUrl(locale: ReportLocale, slug: string) {
  return `${sectionHref("/discover", locale)}${locale === "en" ? "?" : "&"}pillar=${slug}`;
}

export function HomeHero({ locale, pillars, copy: c }: Props) {
  const router = useRouter();
  const studio = studioEntry(locale);
  const [mode, setMode] = useState<Mode>("birth");
  const [date, setDate] = useState("");
  const [partner, setPartner] = useState("");
  const [reading, setReading] = useState<{ card: PillarMiniPreview; preview: boolean } | null>(null);
  const matched = reading?.card ?? null;
  const preview = reading?.preview ?? false;
  const [example, setExample] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(0);
  const birthday = useRef<HTMLInputElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const heading = c[`${mode}Title`];

  function choose(next: Mode) {
    ++request.current;
    setError("");
    setBusy(false);
    setMode(next);
  }
  function moveTab(event: KeyboardEvent<HTMLDivElement>) {
    const index = modes.indexOf(mode);
    const target = { ArrowRight: (index + 1) % modes.length, ArrowLeft: (index + modes.length - 1) % modes.length,
      Home: 0, End: modes.length - 1 }[event.key];
    if (target === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    choose(modes[target]);
    event.currentTarget.querySelectorAll("button")[target]?.focus({ preventScroll: true });
  }
  function updateBirth(value: string) {
    ++request.current;
    setBusy(false);
    setError("");
    setReading(null);
    setDate(value);
  }
  async function reveal(value: string, demo = false) {
    const id = ++request.current;
    // Never turn today's example into a birthday or pass it on to another tool.
    setError("");
    if (!value || value < "1800-01-01" || value > localTodayIso()) {
      setError(c.invalid);
      birthday.current?.focus();
      return;
    }
    setBusy(true);
    if (!demo) trackToolEvent("tool_start", "day_pillar");
    try {
      const { calculateDateDayPillar } = await import("@/lib/day-pillar");
      if (id !== request.current) return;
      const lookup = calculateDateDayPillar(value, localTodayIso());
      const card = lookup.ok && pillars[lookup.pillar];
      if (!card) {
        setError(c.invalid);
        if (!demo) trackToolEvent("tool_error", "day_pillar");
        return;
      }
      setReading({ card, preview: demo });
      setExample(null);
      if (!demo) trackToolEvent("tool_success", "day_pillar");
      requestAnimationFrame(() => result.current?.focus({ preventScroll: true }));
    } catch {
      if (id === request.current) {
        setError(c.offline);
        if (!demo) trackToolEvent("tool_error", "day_pillar");
      }
    } finally {
      if (id === request.current) setBusy(false);
    }
  }
  function compare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!date || !partner || [date, partner].some(value => value < "1800-01-01" || value > localTodayIso())) {
      setError(c.invalid);
      return;
    }
    try {
      offerCompatibilityHandoff(window.sessionStorage, { date0: date, date1: partner, unknown0: true, unknown1: true });
    } catch { /* Without session storage the regular comparison form is still usable. */ }
    router.push(`${sectionHref("/compatibility", locale)}#compare`);
  }
  function continueWithDate(target: "orbit" | "report") {
    try {
      offerBirthDate(window.sessionStorage, date, Date.now(), target);
      if (target === "report") window.dispatchEvent(new Event(birthDateHandoffEvent));
    } catch { /* The forms also work when storage is disabled. */ }
    if (target === "report") {
      const details = document.querySelector<HTMLDetailsElement>("details#report");
      if (details) details.open = true;
    }
  }

  // No name attributes on dates. Even a native pre-hydration submit must never put them in a URL.
  return (
    <section className={styles.hero} aria-labelledby="welcome" data-mode={mode}>
      <div className={styles.valley} aria-hidden />
      <div className={styles.layout}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <Sparkle fill="currentColor" size={14} aria-hidden />
            {mode === "birth" ? c.label : c.labels[mode === "pair" ? 0 : 1]}
            <a data-studio-entry className={styles.studioLink} href={studio.href}>
              {studio.title}<ArrowUpRight size={15} aria-hidden />
            </a>
          </p>
          <h1 id="welcome">{heading[0]}{locale === "en" ? " " : <br />}<em>{heading[1]}</em></h1>
          <p className={styles.intro}>{c[`${mode}Intro`]}</p>
          <div role="tablist" className={styles.tabs} aria-label={c.mode} onKeyDown={moveTab}>
            {modes.map(key => (
              <button key={key} type="button" role="tab" aria-selected={key === mode}
                tabIndex={key === mode ? 0 : -1} id={`home-tab-${key}`} aria-controls={`home-${key}`}
                onClick={() => choose(key)}>{c[key]}</button>
            ))}
          </div>
          <div role="tabpanel" id="home-birth" aria-labelledby="home-tab-birth" hidden={mode !== "birth"}>
            {matched ? (
              <div className={styles.result}>
                <div className={styles.resultHeading}>
                  <h2 ref={result} tabIndex={-1}>{preview && <small>{c.todayCard}</small>}{matched.pillar} · {matched.name}</h2>
                  <button type="button" onClick={() => {
                    setReading(null);
                    setExample(null);
                    requestAnimationFrame(() => birthday.current?.focus());
                  }}><PencilLine size={14} aria-hidden />{preview ? c.enterBirth : c.edit}</button>
                </div>
                <p><strong>{matched.master} · {matched.animal}</strong> {matched.snippet}</p>
                <div className={styles.resultActions}>
                  <a className={styles.cta} href={portraitUrl(locale, matched.slug)}>
                    {preview ? c.sampleLink : c.portrait}<ArrowRight size={16} aria-hidden />
                  </a>
                  <CollectButton locale={locale} pillar={matched.pillar} />
                </div>
                {!preview && <div className={styles.next}>
                  <a href={`/astrology?locale=${locale}&view=orbit&from=portrait#topic-tool`}
                    onClick={e => { if (!(e.ctrlKey || e.shiftKey || e.metaKey || e.altKey)) continueWithDate("orbit"); }}>
                    {orbitLanguage(locale).carry}<ArrowUpRight size={14} aria-hidden />
                  </a>
                  <a href="#report" onClick={e => {
                    if (!(e.ctrlKey || e.shiftKey || e.metaKey || e.altKey)) continueWithDate("report");
                  }}>{c.report}<ArrowUpRight size={14} aria-hidden /></a>
                </div>}
              </div>
            ) : (
              <form onSubmit={event => { event.preventDefault(); void reveal(date); }}
                data-analytics-form="day_pillar" noValidate aria-busy={busy}>
                <div className={styles.labelRow}>
                  <label htmlFor="home-quick-birthday">{c.date}</label>
                  <button type="button" disabled={busy} onClick={() => void reveal(localTodayIso(), true)}>
                    <MoonStar size={14} aria-hidden />{c.today}
                  </button>
                </div>
                <div className={styles.fields}>
                  <input ref={birthday} id="home-quick-birthday" type="date" min="1800-01-01" required
                    onFocus={event => { event.currentTarget.max = localTodayIso(); void import("@/lib/day-pillar").catch(() => {}); }}
                    value={date} onChange={e => updateBirth(e.currentTarget.value)} aria-invalid={!!error}
                    aria-describedby={error ? "home-date-error" : undefined} />
                  <button type="submit" className={styles.cta} disabled={busy}>
                    {busy ? c.busy : c.reveal}
                    {busy ? <LoaderCircle size={17} aria-hidden /> : <ArrowRight size={17} aria-hidden />}
                  </button>
                </div>
                <p className={styles.privacy}><LockKeyhole size={13} aria-hidden />{c.privacy}</p>
              </form>
            )}
          </div>
          <div role="tabpanel" id="home-pair" aria-labelledby="home-tab-pair" hidden={mode !== "pair"}>
            <form onSubmit={compare} className={styles.pairForm}
              action={`${sectionHref("/compatibility", locale)}#compare`}>
              <div className={styles.pairDates}>
                <label>{c.date0}
                  <input type="date" min="1800-01-01" value={date} required
                    onFocus={event => { event.currentTarget.max = localTodayIso(); }}
                    onChange={e => updateBirth(e.currentTarget.value)} />
                </label>
                <label>{c.date1}
                  <input type="date" min="1800-01-01" value={partner} required
                    onFocus={event => { event.currentTarget.max = localTodayIso(); }}
                    onChange={e => { setPartner(e.currentTarget.value); setError(""); }} />
                </label>
              </div>
              <div className={styles.pairAction}>
                <button className={styles.cta} type="submit">{c.compare}<ArrowRight size={17} aria-hidden /></button>
                <small>{c.time} · {c.pairNote}</small>
              </div>
            </form>
          </div>
          <div role="tabpanel" id="home-ask" aria-labelledby="home-tab-ask" hidden={mode !== "ask"}>
            <div className={styles.ask}>
              {questions.map(({ path, icon: Icon }, i) =>
                <a key={path} href={sectionHref(path, locale)}>
                  <Icon size={19} strokeWidth={1.6} aria-hidden />
                  <span><strong>{c.questionTools[i][0]}</strong> {c.questionTools[i][1]}</span>
                  <ArrowRight size={16} aria-hidden />
                </a>
              )}
              <details>
                <summary><CircleHelp size={15} aria-hidden />{c.prompt}</summary>
                <ul>{c.prompts.map(hint => <li key={hint}>{hint}</li>)}</ul>
              </details>
            </div>
          </div>
          {error && <p id="home-date-error" className={styles.error} role="alert">{error}</p>}
          <YearReviewLink locale={locale} source="home" />
        </div>
        <Stage copy={c} locale={locale} pillars={pillars} mode={mode} matched={matched} preview={preview} example={example} show={setExample} />
      </div>
    </section>
  );
}

type StageProps = Props & {
  mode: Mode;
  matched: PillarMiniPreview | null;
  preview: boolean;
  example: string | null;
  show: (key: string | null) => void;
};

function Stage({ locale, copy: c, pillars, mode, matched, preview, example, show }: StageProps) {
  const stage = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const pauseState = useState(false);
  const count = archetypeMotion.length;
  const index = Math.max(0, archetypeMotion.findIndex(item => item.pillar === (example ?? matched?.pillar)));
  const motion = archetypeMotion[index];
  const card = pillars[motion.pillar];
  const own = card.pillar === matched?.pillar;
  const neighbor = (direction: number) => archetypeMotion[(index + direction + count) % count];

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 11}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 16}deg`);
    el.style.setProperty("--sheen", `${x * 100}%`);
  }
  function rest() {
    for (const prop of ["--rx", "--ry", "--sheen"]) stage.current?.style.removeProperty(prop);
  }

  return (
    <div className={styles.stage} data-view={mode}>
      <div className={styles.halo} aria-hidden><span /><i /><b /></div>
      <div ref={stage} className={styles.deck} onPointerMove={tilt} onPointerLeave={rest}
        onKeyDown={event => {
          if (mode !== "birth" || event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          show(neighbor(event.key === "ArrowLeft" ? -1 : 1).pillar);
        }}
        onTouchStart={event => {
          const first = event.touches[0];
          swipe.current = event.touches.length === 1 ? { x: first.clientX, y: first.clientY } : null;
        }}
        onTouchCancel={() => { swipe.current = null; }}
        onTouchEnd={event => {
          const start = swipe.current;
          swipe.current = null;
          if (!start || mode !== "birth") return;
          const x = event.changedTouches[0].clientX - start.x;
          const y = event.changedTouches[0].clientY - start.y;
          if (Math.abs(x) > 44 && Math.abs(x) > Math.abs(y) * 1.5) show(neighbor(x < 0 ? 1 : -1).pillar);
        }}>
        {mode === "birth" ? (
          <>
            {([-1, 1] as const).map(dir => {
              const side = neighbor(dir);
              const Icon = dir < 0 ? ChevronLeft : ChevronRight;
              return <div className={styles.side} data-side={dir} key={dir}>
                <Image alt={side.pillar + " · " + side.slug.replaceAll("-", " ")} src={archetypePosterPath(side.slug)} width={300} height={400}
                  unoptimized draggable={false} />
                <button type="button" aria-label={dir < 0 ? c.previous : c.next} onClick={() => show(side.pillar)}>
                  <Icon size={21} aria-hidden />
                </button>
              </div>;
            })}
            <div key={motion.slug} className={styles.face} data-wide={motion.landscape}
              style={motion.landscape ? { backgroundImage: `url(${archetypePosterPath(motion.slug)})` } : undefined}>
              <ArchetypeMotionPlayer eager className={styles.player} pauseState={pauseState}
                src={archetypeVideoPath(motion.slug)} poster={archetypePosterPath(motion.slug)}
                label={`${card.pillar} · ${card.name}`} playLabel={c.play} pauseLabel={c.pause} />
            </div>
          </>
        ) : (
          <div aria-hidden className={styles.still} key={mode}>
            {(mode === "ask" ? ["moon", "star", "sun"].map(key => `/tarot/rws/${key}.webp`)
              : ["gui_chou", "gui_mao"].map(archetypePosterPath)).map(src =>
              <Image key={src} src={src} alt={mode === "ask" ? c.ask : c.pair} width={300} height={400} draggable={false} />
            )}
          </div>
        )}
      </div>
      {mode === "birth" ? (
        <div className={styles.caption}>
          <a href={portraitUrl(locale, card.slug)} aria-live="polite" aria-atomic>
            <small>{own ? (preview ? c.todayCard : c.yours) : c.sample} · {String(card.cycleIndex).padStart(2, "0")}</small>
            <strong>{card.pillar} · {card.name}</strong><ArrowUpRight size={15} aria-hidden />
          </a>
          {matched && !own ?
            <button type="button" onClick={() => show(null)}><ChevronLeft size={14} aria-hidden />{preview ? c.todayCard : c.back}</button> :
            <a href={`/motion?locale=${locale}&pillar=${card.slug}`}>
              <GalleryHorizontalEnd size={15} aria-hidden />{c.gallery}
            </a>}
        </div>
      ) : (
        <p className={styles.caption}>
          <small>{mode === "pair" ? c.pairExample : c.askExample}</small>
          <strong>{mode === "pair" ? c.pairCaption : c.askCaption}</strong>
        </p>
      )}
    </div>
  );
}
