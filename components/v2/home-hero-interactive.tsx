"use client";

import Image from "next/image";
import { useRef, useState, type FormEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowRight, CalendarDays, Compass, Film, ShieldCheck, Sparkles } from "lucide-react";
import ArchetypeMotionPlayer from "@/components/archetype-motion-player";
import { CollectButton } from "@/components/collection/collect-button";
import { orbitLanguage } from "@/components/orbit/language";
import { archetypeMotion, archetypePosterPath, archetypeVideoPath, featuredArchetypeMotion } from "@/lib/archetype-motion";
import { trackToolEvent } from "@/lib/analytics";
import { birthDateHandoffEvent, offerBirthDate } from "@/lib/birth-date-handoff";
import { discoveryHref } from "@/lib/discovery";
import { toTraditional } from "@/lib/journal-locales";
import type { ReportLocale } from "@/lib/report-i18n";
import { sectionHref } from "@/lib/section-journeys";
import styles from "@/components/section-journeys.module.css";
import hero from "./home-hero.module.css";

export type PillarMiniPreview = {
  pillar: string;
  cycleIndex: number;
  slug: string;
  name: string;
  image: string;
  master: string;
  animal: string;
  snippet: string;
};

type IntentionKey = "love" | "career" | "clarity";

const launcherCopy = {
  en: {
    modeAria: "Choose how to start",
    tabBirth: "Birth Archetype",
    tabBirthSub: "Date only · Free",
    tabAsk: "Ask a Question",
    tabAskSub: "Tarot · Sticks · I Ching",
    dateLabel: "Pick your Gregorian birth date",
    revealBtn: "Reveal",
    busy: "Reading…",
    tryToday: "Today's pillar",
    privacy: "Calculated locally in your browser · Never uploaded · No account",
    invalidDate: "Please choose a valid birth date between 1800 and today.",
    openPortrait: "Open full portrait",
    continueReport: "Add birth time & city",
    intentionPromptLabel: "Choose what weighs on your mind",
    intentions: {
      love: {
        chip: "Love & Connection",
        guide: "Frame it gently: “What dynamic between us deserves honest attention right now?”",
        recommended: "sticks" as const,
      },
      career: {
        chip: "Work & Decision",
        guide: "Frame it clearly: “What changes if I commit to this path over the next season?”",
        recommended: "iching" as const,
      },
      clarity: {
        chip: "Present Clarity",
        guide: "Frame it openly: “What am I overlooking in my current situation?”",
        recommended: "tarot" as const,
      },
    },
    sanctuaries: [
      {
        key: "tarot" as const,
        path: "/tarot",
        glyph: "☽",
        title: "Mountain-Lake Tarot",
        meta: "78 cards · Free table & spreads",
        desc: "Shuffle, arrange and turn cards to mirror unspoken tension and possibilities.",
      },
      {
        key: "sticks" as const,
        path: "/sticks",
        glyph: "◈",
        title: "Temple Fortune Sticks",
        meta: "Guanyin · Yuelao · Guandi · Lookup",
        desc: "Draw one numbered bamboo stick or look up a sign number you already hold.",
      },
      {
        key: "iching" as const,
        path: "/iching",
        glyph: "☰",
        title: "I Ching · Six Lines",
        meta: "3-Coin toss & Plum Blossom",
        desc: "Cast original and changed hexagrams to observe timing, momentum and turning points.",
      },
    ],
    recommendedBadge: "Suggested",
    motionBadge: "Animated example",
    dateBadge: "Selected date",
    returnToDate: "Back to result",
    motionInspect: "Read portrait",
    playLabel: "Play card animation",
    pauseLabel: "Pause card animation",
    switcherAria: "Switch living Day Pillar portrait",
  },
  zh: {
    modeAria: "选择你的探索起点",
    tabBirth: "查生日意象",
    tabBirthSub: "只需公历生日 · 免费",
    tabAsk: "问眼前心事",
    tabAskSub: "塔罗 · 灵签 · 六爻",
    dateLabel: "选择你的公历出生日期，即刻预览日柱意象",
    revealBtn: "揭晓意象",
    busy: "推算中…",
    tryToday: "看看今日干支",
    privacy: "仅在当前浏览器本地推算，不上传生日 · 免费无需登录",
    invalidDate: "请选择 1800 年至今天之间的有效公历日期。",
    openPortrait: "阅读完整意象卡",
    continueReport: "带入生日排完整图谱",
    intentionPromptLabel: "先选一个此刻最挂心的方向",
    intentions: {
      love: {
        chip: "感情走向",
        guide: "提问建议：「在这段关系里，我此刻最需要看清的互动模式与边界是什么？」",
        recommended: "sticks" as const,
      },
      career: {
        chip: "事业抉择",
        guide: "提问建议：「如果选择这条方向推进，接下来需要留意的时机与阻力在哪里？」",
        recommended: "iching" as const,
      },
      clarity: {
        chip: "当下迷茫",
        guide: "提问建议：「眼前的困局中，有哪些被我忽略的线索正在浮现？」",
        recommended: "tarot" as const,
      },
    },
    sanctuaries: [
      {
        key: "tarot" as const,
        path: "/tarot",
        glyph: "☽",
        title: "山湖塔罗牌桌",
        meta: "78 张完整牌组 · 自由摆阵",
        desc: "在静谧山湖暮色间亲手洗牌、抽选与翻牌，映照潜意识里的真实处境。",
      },
      {
        key: "sticks" as const,
        path: "/sticks",
        glyph: "◈",
        title: "灵签小殿",
        meta: "观音 · 月老 · 关帝等五系",
        desc: "摇签问事，或输入在庙里抽到的签号查解。",
      },
      {
        key: "iching" as const,
        path: "/iching",
        glyph: "☰",
        title: "易经 · 六爻起卦",
        meta: "三枚铜钱摇卦 · 梅花易数",
        desc: "推演本卦、动爻与之卦，观察一件事的来龙去脉与动变契机。",
      },
    ],
    recommendedBadge: "契合此问",
    motionBadge: "动态意象 · 示例",
    dateBadge: "所选日期的日柱意象",
    returnToDate: "返回查询结果",
    motionInspect: "查看此柱详解",
    playLabel: "播放意象动画",
    pauseLabel: "暂停意象动画",
    switcherAria: "切换五张动态日柱意象卡",
  },
  ru: {
    modeAria: "Выберите способ начала",
    tabBirth: "Образ по дате",
    tabBirthSub: "Только дата · Бесплатно",
    tabAsk: "Задать вопрос",
    tabAskSub: "Таро · Жребии · И цзин",
    dateLabel: "Выберите дату рождения по григорианскому календарю",
    revealBtn: "Открыть",
    busy: "Расчёт…",
    tryToday: "Столп сегодня",
    privacy: "Расчёт происходит локально в браузере · Без загрузки и аккаунта",
    invalidDate: "Укажите корректную дату рождения от 1800 года до сегодняшнего дня.",
    openPortrait: "Полный портрет",
    continueReport: "Добавить время и город",
    intentionPromptLabel: "О чём ваш сегодняшний вопрос?",
    intentions: {
      love: {
        chip: "Отношения",
        guide: "Подсказка для вопроса: «Какую динамику между нами важно спокойно увидеть сейчас?»",
        recommended: "sticks" as const,
      },
      career: {
        chip: "Работа и выбор",
        guide: "Подсказка для вопроса: «Что изменится, если я выберу это направление в ближайший сезон?»",
        recommended: "iching" as const,
      },
      clarity: {
        chip: "Внутренняя ясность",
        guide: "Подсказка для вопроса: «Какую важную деталь ситуации я сейчас упускаю?»",
        recommended: "tarot" as const,
      },
    },
    sanctuaries: [
      {
        key: "tarot" as const,
        path: "/tarot",
        glyph: "☽",
        title: "Таро горного озера",
        meta: "78 карт · Свободный стол",
        desc: "Перетасуйте и откройте карты в тихой сумеречной студии для самоанализа.",
      },
      {
        key: "sticks" as const,
        path: "/sticks",
        glyph: "◈",
        title: "Храмовые жребии",
        meta: "Гуаньинь · Юэлао · Гуаньди",
        desc: "Вытяните палочку онлайн или проверьте уже известный номер знака.",
      },
      {
        key: "iching" as const,
        path: "/iching",
        glyph: "☰",
        title: "И цзин · Шесть черт",
        meta: "Три монеты и Мэйхуа",
        desc: "Постройте исходную и изменённую гексаграммы для анализа перемен.",
      },
    ],
    recommendedBadge: "Рекомендуем",
    motionBadge: "Пример анимации",
    dateBadge: "Выбранная дата",
    returnToDate: "К результату",
    motionInspect: "Читать портрет",
    playLabel: "Включить анимацию",
    pauseLabel: "Пауза анимации",
    switcherAria: "Переключить оживший образ столпа дня",
  },
};

function getCopy(locale: ReportLocale) {
  if (locale === "zh-TW") {
    return JSON.parse(toTraditional(JSON.stringify(launcherCopy.zh))) as (typeof launcherCopy)["zh"];
  }
  return locale === "zh" ? launcherCopy.zh : locale === "ru" ? launcherCopy.ru : launcherCopy.en;
}

function localTodayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function HomeHero({
  locale,
  pillars,
  intro,
  children,
}: {
  locale: ReportLocale;
  pillars: Record<string, PillarMiniPreview>;
  intro: ReactNode;
  children: ReactNode;
}) {
  const copy = getCopy(locale);
  const [mode, setMode] = useState<"birth" | "ask">("birth");
  const [dateValue, setDateValue] = useState("");
  const [matched, setMatched] = useState<PillarMiniPreview | null>(null);
  const [example, setExample] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [intention, setIntention] = useState<IntentionKey>("clarity");
  const calcRequestId = useRef(0);

  async function evaluateDate(rawDate: string, trackStart = false) {
    // Even a cleared or partial date must invalidate an in-flight calculation.
    const reqId = ++calcRequestId.current;
    setDateValue(rawDate);
    setError("");
    if (rawDate !== dateValue) setMatched(null);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
      setBusy(false);
      if (trackStart) setError(copy.invalidDate);
      return;
    }

    setBusy(true);
    if (trackStart) trackToolEvent("tool_start", "day_pillar");

    try {
      const { calculateDateDayPillar } = await import("@/lib/day-pillar");
      if (calcRequestId.current !== reqId) return;
      const result = calculateDateDayPillar(rawDate, localTodayIso());
      if (!result.ok) {
        setMatched(null);
        setError(copy.invalidDate);
        trackToolEvent("tool_error", "day_pillar");
        return;
      }
      const found = pillars[result.pillar];
      if (!found) {
        setMatched(null);
        setError(copy.invalidDate);
        return;
      }
      setMatched(found);
      setExample(null);
      trackToolEvent("tool_success", "day_pillar");
    } catch {
      if (calcRequestId.current === reqId) {
        setError(copy.invalidDate);
      }
    } finally {
      if (calcRequestId.current === reqId) {
        setBusy(false);
      }
    }
  }

  function handleBirthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void evaluateDate(dateValue, true);
  }

  function handleContinueToReport() {
    try {
      if (dateValue) {
        offerBirthDate(window.sessionStorage, dateValue);
        window.dispatchEvent(new Event(birthDateHandoffEvent));
      }
    } catch {
      /* Ignore storage blocks */
    }
    const detailsEl = document.getElementById("report") as HTMLDetailsElement | null;
    if (detailsEl) {
      detailsEl.open = true;
      detailsEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const discoverBase = discoveryHref(locale);
  const activeIntention = copy.intentions[intention];

  const launcher = (
    <div className={styles.launcherShell}>
      <div className={styles.launcherTabs} role="tablist" aria-label={copy.modeAria}>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "birth"}
          className={styles.launcherTab}
          data-active={mode === "birth"}
          onClick={() => setMode("birth")}
        >
          <span className={styles.launcherTabTitle}>
            <CalendarDays size={15} aria-hidden="true" />
            {copy.tabBirth}
          </span>
          <small>{copy.tabBirthSub}</small>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "ask"}
          className={styles.launcherTab}
          data-active={mode === "ask"}
          onClick={() => setMode("ask")}
        >
          <span className={styles.launcherTabTitle}>
            <Compass size={15} aria-hidden="true" />
            {copy.tabAsk}
          </span>
          <small>{copy.tabAskSub}</small>
        </button>
      </div>

      {mode === "birth" ? (
        <div className={styles.launcherPanel}>
          <form onSubmit={handleBirthSubmit} className={styles.birthQuickForm} data-analytics-form="day_pillar" noValidate>
            <div className={styles.birthLabelRow}>
              <label htmlFor="home-quick-birthday">{copy.dateLabel}</label>
              <button
                type="button"
                className={styles.sampleDateChip}
                onClick={() => {
                  const today = localTodayIso();
                  void evaluateDate(today, true);
                }}
              >
                <Sparkles size={12} aria-hidden="true" />
                {copy.tryToday}
              </button>
            </div>
            <div className={styles.birthInputGroup}>
              <input
                id="home-quick-birthday"
                name="birthday"
                type="date"
                min="1800-01-01"
                max="2100-12-31"
                value={dateValue}
                onFocus={event => {
                  event.currentTarget.max = localTodayIso();
                  void import("@/lib/day-pillar");
                }}
                onChange={event => {
                  void evaluateDate(event.currentTarget.value, false);
                }}
                aria-invalid={Boolean(error)}
                required
              />
              <button type="submit" className={styles.birthSubmitBtn} disabled={busy}>
                <span>{busy ? copy.busy : copy.revealBtn}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
            {error ? (
              <p className={styles.launcherError} role="alert">
                {error}
              </p>
            ) : null}
            <p className={styles.launcherPrivacy}>
              <ShieldCheck size={13} aria-hidden="true" />
              <span>{copy.privacy}</span>
            </p>
          </form>

          {matched ? (
            <div className={styles.miniPreviewCard} aria-live="polite">
              <div className={styles.miniPreviewThumb}>
                <Image
                  key={matched.slug}
                  src={matched.image}
                  alt={`${matched.pillar} · ${matched.name}`}
                  width={96}
                  height={128}
                  sizes="96px"
                />
              </div>
              <div className={styles.miniPreviewBody}>
                <div className={styles.miniPreviewBadges}>
                  <span className={styles.ganzhiSeal}>{matched.pillar}</span>
                  <span className={styles.elementTag}>
                    {matched.master} · {matched.animal}
                  </span>
                </div>
                <h3>{matched.name}</h3>
                <p>{matched.snippet}</p>
                <div className={styles.miniPreviewActions}>
                  <a className={hero.carry} href={`/astrology?locale=${locale}&view=orbit&from=portrait#topic-tool`}
                    onClick={event=>{
                      if(event.ctrlKey||event.shiftKey||event.metaKey||event.altKey)return;
                      try {offerBirthDate(window.sessionStorage,dateValue,Date.now(),"orbit");} catch { /* Manual entry remains available. */ }
                    }}>
                    <Sparkles size={15} aria-hidden/>{orbitLanguage(locale).carry}<ArrowRight size={14} aria-hidden/>
                  </a>
                  <a
                    className={styles.miniPrimaryLink}
                    href={`${discoverBase}${locale === "en" ? "?" : "&"}pillar=${matched.slug}`}
                  >
                    <span>{copy.openPortrait}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </a>
                  <a
                    className={styles.miniSecondaryLink}
                    href="#report"
                    onClick={handleContinueToReport}
                  >
                    <span>{copy.continueReport}</span>
                    <span aria-hidden="true">↓</span>
                  </a>
                  <CollectButton locale={locale} pillar={matched.pillar}/>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className={styles.launcherPanel}>
          <p className={styles.intentionHeading}>{copy.intentionPromptLabel}</p>
          <div className={styles.intentionChips} role="group" aria-label={copy.intentionPromptLabel}>
            {(["love", "career", "clarity"] as const).map(key => (
              <button
                key={key}
                type="button"
                className={styles.intentionChip}
                aria-pressed={intention === key}
                onClick={() => setIntention(key)}
              >
                {copy.intentions[key].chip}
              </button>
            ))}
          </div>
          <p className={styles.intentionPromptBox}>{activeIntention.guide}</p>
          <div className={styles.sanctuaryQuickGrid}>
            {copy.sanctuaries.map(item => {
              const isSuggested = activeIntention.recommended === item.key;
              return (
                <a
                  key={item.key}
                  href={sectionHref(item.path, locale)}
                  className={styles.sanctuaryQuickCard}
                  data-suggested={isSuggested}
                >
                  <div className={styles.sanctuaryQuickTop}>
                    <span className={styles.sanctuaryGlyph} aria-hidden="true">
                      {item.glyph}
                    </span>
                    {isSuggested ? <span className={styles.suggestedPill}>{copy.recommendedBadge}</span> : null}
                  </div>
                  <strong>{item.title}</strong>
                  <small>{item.meta}</small>
                  <p>{item.desc}</p>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <section className={styles.hero}>
      <div className={styles.heroCopyCol}>
        {intro}
        {launcher}
        {children}
      </div>
      <HeroMotionShowcase
        locale={locale}
        pillars={pillars}
        matched={mode === "birth" ? matched : null}
        example={example}
        onExample={setExample}
      />
    </section>
  );
}

function HeroMotionShowcase({
  locale,
  pillars,
  matched,
  example,
  onExample,
}: {
  locale: ReportLocale;
  pillars: Record<string, PillarMiniPreview>;
  matched: PillarMiniPreview | null;
  example: string | null;
  onExample: (pillar: string | null) => void;
}) {
  const copy = getCopy(locale);
  const frameRef = useRef<HTMLDivElement>(null);
  const pauseState = useState(false);
  const [controlSlot, setControlSlot] = useState<HTMLSpanElement | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const galleryLabel = { en: "Motion gallery", zh: "动态画廊", "zh-TW": "動態畫廊", ru: "Живая галерея" }[locale];
  const active = pillars[example ?? matched?.pillar ?? archetypeMotion[0].pillar];
  const motion = archetypeMotion.find(item => item.pillar === active.pillar);
  const showingResult = matched?.pillar === active.pillar;
  const discoverBase = discoveryHref(locale);
  const activeInspectHref = `${discoverBase}${locale === "en" ? "?" : "&"}pillar=${active.slug}`;

  function adjacent(direction: number) {
    const index = featuredArchetypeMotion.findIndex(card => card.pillar === active.pillar);
    const count = featuredArchetypeMotion.length;
    return index < 0 ? (direction > 0 ? 0 : count - 1) : (index + direction + count) % count;
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    const el = frameRef.current;
    if (!el) return;
    el.style.setProperty("--tilt-x", `${((0.5 - py) * 9).toFixed(2)}deg`);
    el.style.setProperty("--tilt-y", `${((px - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty("--foil-x", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--foil-y", `${(py * 100).toFixed(1)}%`);
    el.style.setProperty("--foil-opacity", "1");
  }

  function handlePointerLeave() {
    const el = frameRef.current;
    if (!el) return;
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
    el.style.setProperty("--foil-x", "50%");
    el.style.setProperty("--foil-y", "28%");
    el.style.setProperty("--foil-opacity", "0.45");
  }

  return (
    <div className={`${styles.showcaseColumn} ${hero.showcase}`}>
      <div
        className={styles.showcasePerspective}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div
          ref={frameRef}
          className={styles.showcaseFrame}
          data-landscape={motion?.landscape ?? false}
        >
          <div className={styles.showcaseHeaderBar}>
            <span className={styles.showcaseEdition}>{showingResult ? copy.dateBadge : copy.motionBadge}</span>
            <span className={styles.showcaseCycleNo} style={{ marginLeft: "auto", whiteSpace: "nowrap" }}>
              No.{String(active.cycleIndex).padStart(2, "0")} / 60
            </span>
            {motion && <span ref={setControlSlot} style={{ flex: "none", width: 44, height: 44 }} />}
          </div>

          <div
            className={`${styles.showcaseMediaStage} ${hero.media}`}
            onTouchStart={event => {
              const point = event.touches[0];
              swipe.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
            }}
            onTouchCancel={() => { swipe.current = null; }}
            onTouchEnd={event => {
              const start = swipe.current;
              swipe.current = null;
              if (!start) return;
              const dx = event.changedTouches[0].clientX - start.x;
              const dy = event.changedTouches[0].clientY - start.y;
              if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                onExample(featuredArchetypeMotion[adjacent(dx < 0 ? 1 : -1)].pillar);
              }
            }}
            data-landscape={motion?.landscape ?? false}
            style={motion?.landscape ? { backgroundImage: `url(${archetypePosterPath(motion.slug)})` } : undefined}
          >
            {motion ? (
              <ArchetypeMotionPlayer
                key={motion.slug}
                className={styles.showcasePlayer}
                pauseState={pauseState}
                controlSlot={controlSlot}
                src={archetypeVideoPath(motion.slug)}
                poster={archetypePosterPath(motion.slug)}
                label={`${active.pillar} · ${active.name}`}
                playLabel={copy.playLabel}
                pauseLabel={copy.pauseLabel}
              />
            ) : (
              <Image
                key={active.slug}
                className={hero.portrait}
                src={active.image}
                alt={`${active.pillar} · ${active.name}`}
                fill
                sizes="(max-width: 440px) 92vw, 382px"
              />
            )}
            <div className={styles.holographicFoil} aria-hidden="true" />
          </div>

          <div className={`${styles.showcaseCaptionBar} ${hero.caption}`}>
            <div>
              <div className={styles.showcaseTitleRow}>
                <span className={styles.showcasePillarSeal}>{active.pillar}</span>
                <strong>{active.name}</strong>
              </div>
              <p className={styles.showcaseSubMeta}>
                {active.master} · {active.animal}
              </p>
            </div>
            <a className={styles.showcaseInspectLink} href={activeInspectHref}>
              <span>{copy.motionInspect}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      <div className={`${styles.motionPillStrip} ${hero.gallery}`} role="group" aria-label={copy.switcherAria}
        onKeyDown={event => {
          if (event.altKey || event.metaKey || event.ctrlKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          const next = adjacent(event.key === "ArrowLeft" ? -1 : 1);
          onExample(featuredArchetypeMotion[next].pillar);
          event.currentTarget.querySelectorAll("button")[next]?.focus({ preventScroll: true });
        }}>
        {featuredArchetypeMotion.map(item => {
          const selected = item.pillar === active.pillar;
          const name = pillars[item.pillar].name;
          return (
            <button
              key={item.slug}
              type="button"
              className={styles.motionThumbPill}
              aria-pressed={selected}
              aria-label={`${item.pillar} · ${name}`}
              onClick={() => onExample(item.pillar)}
            >
              <Image
                src={archetypePosterPath(item.slug)}
                alt=""
                width={34}
                height={44}
                loading="lazy"
              />
              <span className={styles.motionThumbText}>
                <strong>{item.pillar}</strong>
                <small>{name}</small>
              </span>
            </button>
          );
        })}
      </div>
      <a className={hero.films} href={`/motion?locale=${locale}&pillar=${active.slug}`}>
        <Film size={17} aria-hidden="true" /> {galleryLabel}
        <span>{archetypeMotion.length} / 60</span>
        <ArrowRight size={16} aria-hidden="true" />
      </a>
      {matched && !showingResult && (
        <button type="button" className={hero.back} onClick={() => onExample(null)}>
          <span aria-hidden="true">↩</span> {copy.returnToDate} · {matched.pillar} {matched.name}
        </button>
      )}
    </div>
  );
}
