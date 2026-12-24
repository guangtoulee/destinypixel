"use client";
import { SiteFooterV2, SiteHeaderV2 } from "@/components/v2/site-chrome";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { OracleStage, oracleSymbols } from "./oracle-sanctuary";
import styles from "./oracle-sanctuary.module.css";
import { journalLanguageTags, languageNames } from "@/lib/locale-links";
import type { stickPanelCopy } from "@/lib/sticks/panel-copy";
import { readingDeadline, readTextResponse } from "@/lib/reading-request";
import { trackToolEvent } from "@/lib/analytics";
import { ArrowRight, ChevronDown, Loader2, Search, WandSparkles } from "lucide-react";
import {
  reportLanguageOptions,
  type ReportLocale,
} from "@/lib/report-i18n";
import {
  getStickSign,
  stickTypeOrder,
  stickTypeTotals,
  type StickSign,
  type StickType,
} from "@/lib/sticks/catalog";

const stickTypes = stickTypeOrder;
const defaultTopicIndex: Record<StickType, number> = { guanyin: 3, guandi: 0, yuelao: 1, wealth: 2, huangdaxian: 4 };

function getRandomInt(max: number) {
  const values = new Uint32Array(1);
  window.crypto.getRandomValues(values);
  return values[0] % max;
}

function createReading(locale: ReportLocale, type: StickType): StickSign {
  return getStickSign(type, getRandomInt(stickTypeTotals[type]) + 1, locale);
}

export default function SpiritualSticksExperience({
  initialLocale = "en",
  panel: { text, systems: localizedSystems },
  initialType = "guanyin",
  initialNumber,
  children,
}: {
  initialLocale?: ReportLocale;
  panel: ReturnType<typeof stickPanelCopy>;
  initialType?: StickType;
  initialNumber?: number;
  children?: ReactNode;
}) {
  const router = useRouter();
  const [changingLanguage, startLanguageChange] = useTransition();
  const locale = initialLocale;
  // Only Traditional Chinese needs conversion for the locally drawn sign and
  // streamed text. A failed dictionary load must not prevent a draw.
  const [convert, setConvert] = useState<((value: string) => string) | null>(null);
  useEffect(() => {
    if (locale !== "zh-TW" || convert) return;
    let active = true;
    void import("@/lib/journal-locales").then(({ toTraditional }) => {
      if (active) setConvert(() => toTraditional);
    }).catch(() => { /* Keep the original Chinese sign available offline. */ });
    return () => { active = false; };
  }, [locale, convert]);
  const localized = <T,>(value: T): T =>
    locale === "zh-TW" && convert
      ? JSON.parse(
          convert(JSON.stringify(value))
            .replaceAll("在線", "線上")
            .replaceAll("登錄", "登入")
            .replaceAll("賬號", "帳號"),
        )
      : value;
  const [selectedType, setSelectedType] = useState<StickType>(initialType);
  const [topicIndex, setTopicIndex] = useState(defaultTopicIndex[initialType]);
  const [question, setQuestion] = useState("");
  const [rawReading, setReading] = useState<StickSign | null>(() => initialNumber ? getStickSign(initialType, initialNumber, locale) : null);
  const reading = localized(rawReading);
  const [drawId, setDrawId] = useState(0);
  const [lookup, setLookup] = useState(false);
  const [lookupNumber, setLookupNumber] = useState("");
  const [aiText, setAiText] = useState("");
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [readingLocale, setReadingLocale] = useState(locale);
  if (readingLocale !== locale) {
    // Keep the drawn number while switching languages, without replaying the draw.
    setReadingLocale(locale);
    setReading(rawReading ? getStickSign(rawReading.type, rawReading.number, locale) : null);
    setAiText("");
  }
  useEffect(() => {
    document.documentElement.lang = journalLanguageTags[locale];
  }, [locale]);
  const interpretation = useRef<AbortController | null>(null);
  useEffect(() => () => {
    interpretation.current?.abort();
  }, []);
  const busy = isInterpreting || changingLanguage;
  const ui = {
    en: {
      image: "Symbolic image", reflection: "Reflection",
      select: "Tradition", draw: "Draw a stick", find: "I have a number", optional: "Optional",
      edit: "Edit question", hint: "You can keep your question to yourself. Only an optional AI reading sends what you write.",
      read: "Read your sign", footnote: "A symbolic ritual and a moment to reflect.",
    },
    zh: {
      image: "本站意象", reflection: "意象解读",
      select: "选择签堂", draw: "在线抽签", find: "已有签号", optional: "选填", edit: "修改问题",
      hint: "也可以在心里默念。只有点击 AI 解读时，才会发送写下的问题。",
      read: "查看这支签的解意", footnote: "签意是一种文化体验，也是一份自我思考的邀请。",
    },
    "zh-TW": {
      image: "本站意象", reflection: "意象解讀",
      select: "選擇籤堂", draw: "線上抽籤", find: "已有籤號", optional: "選填", edit: "修改問題",
      hint: "也可以在心裡默念。只有點選 AI 解讀時，才會送出寫下的問題。",
      read: "查看這支籤的解意", footnote: "籤意是一種文化體驗，也是一份自我思考的邀請。",
    },
    ru: {
      image: "Символический образ", reflection: "Размышление",
      select: "Традиция", draw: "Вытянуть жребий", find: "Знаю номер", optional: "Необязательно",
      edit: "Изменить вопрос", hint: "Вопрос можно оставить при себе. Текст отправляется только по запросу на разбор с ИИ.",
      read: "Прочитать толкование", footnote: "Символический ритуал и приглашение к размышлению.",
    },
  }[locale];
  const selectedSystem = localizedSystems[selectedType];

  const selectedTopic = text.topics[topicIndex];

  function chooseType(nextType: StickType) {
    if (busy || nextType === selectedType) return;
    setSelectedType(nextType);
    setTopicIndex(defaultTopicIndex[nextType]);
    setReading(null);
    setAiText("");
    setDrawId(0);

    const url = new URL(window.location.href);
    url.searchParams.delete("number");
    url.searchParams.set("type", nextType);
    url.searchParams.set("locale", locale);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function clearImportedNumber() {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("number")) return;
    url.searchParams.delete("number");
    window.history.replaceState(null, "", url.pathname + url.search);
  }

  function drawStick() {
    if (busy) return;

    clearImportedNumber();
    trackToolEvent("tool_start", "temple_sticks");
    setDrawId(id => id + 1);
    setReading(createReading(locale, selectedType));
    trackToolEvent("tool_success", "temple_sticks");
    setAiText("");
    if (window.matchMedia("(max-width: 640px)").matches) {
      document.getElementById("oracle-vessel")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "start",
      });
    }
  }

  function lookupStick() {
    if (busy || !lookupNumber.trim()) return;
    const number = Number(lookupNumber);
    if (!Number.isInteger(number) || number < 1 || number > selectedSystem.count) return;

    clearImportedNumber();
    trackToolEvent("tool_start", "temple_sticks");
    setDrawId(0);
    setReading(getStickSign(selectedType, number, locale));
    trackToolEvent("tool_success", "temple_sticks");
    setAiText("");
    requestAnimationFrame(() => document.getElementById("oracle-reading")?.focus());
  }

  async function interpretReading() {
    if (!reading || busy || interpretation.current) return;

    setAiText("");
    setIsInterpreting(true);
    const controller = new AbortController();
    interpretation.current = controller;
    const request = readingDeadline(controller.signal, 65_000);

    try {
      const response = await fetch("/api/sticks/interpret", {
        method: "POST",
        signal: request.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: selectedType,
          locale,
          number: reading.number,
          topic: selectedTopic,
          question,
        }),
      });

      await readTextResponse(response, request.signal, setAiText);
    } catch {
      if (!controller.signal.aborted) {
        setAiText({
          en: "The AI reading couldn’t finish. Your sign and its meaning are above. You can try again.",
          zh: "AI 解读未完成。签文和白话解意都还在上面，可以稍后再试。",
          "zh-TW": "AI 解讀未完成。籤文和白話解意都還在上面，可以稍後再試。",
          ru: "ИИ не закончил разбор. Жребий и его значение остались выше. Попробуйте ещё раз.",
        }[locale]);
        trackToolEvent("tool_fallback", "temple_sticks");
      }
    } finally {
      request.dispose();
      if (interpretation.current === controller) interpretation.current = null;
      if (!controller.signal.aborted) setIsInterpreting(false);
    }
  }

  const languageBar = (
    <div className={styles.v2LocaleGroup} aria-label="Language selector">
      {reportLanguageOptions.map((option) => (
        <a
          key={option.value}
          className={styles.languageLink}
          href={`/sticks?${option.value === "en" ? "" : "locale=" + option.value + "&"}type=${selectedType}`}
          aria-current={locale === option.value ? "page" : undefined}
          aria-disabled={busy || undefined}
          onClick={(event) => {
            if (busy) {
              event.preventDefault();
              return;
            }
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            try { window.localStorage.setItem("destinypixel-locale", option.value); } catch { /* The URL keeps the locale. */ }
            startLanguageChange(() => router.push(event.currentTarget.href, { scroll: false }));
          }}
        >
          {languageNames[option.value]}
        </a>
      ))}
    </div>
  );

  return (
    <main className={styles.page} lang={journalLanguageTags[locale]} data-server-localized>
      <SiteHeaderV2 locale={locale} current="sticks" basePath="/sticks" languageSlot={languageBar} />
      <div className={styles.container}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>{text.heroEyebrow}</p>
          <h1>{text.heroTitle}</h1>
          <p>{text.heroLead}</p>
        </div>
        <section id="draw-a-sign" className={styles.ritual} aria-label={text.heroTitle}>
          <div className={styles.paths} role="group" aria-label={text.heroTitle}>
            <button type="button" disabled={busy} aria-pressed={!lookup} onClick={() => setLookup(false)}>{ui.draw}</button>
            <button type="button" disabled={busy} aria-pressed={lookup} onClick={() => setLookup(true)}>{ui.find}</button>
          </div>
          <div className={styles.traditions} role="group" aria-label={ui.select}>
            {stickTypes.map((type) => {
              const system = localizedSystems[type];
              const Icon = oracleSymbols[type];
              return <button key={type} type="button" disabled={busy} data-tradition={type} aria-pressed={selectedType === type} onClick={() => chooseType(type)}>
                <span className={styles.symbol}><Icon size={22} strokeWidth={1.4} aria-hidden="true" /></span>
                <span><strong>{system.name}</strong><small>{system.domains.slice(0, 2).join(" · ")}</small></span>
              </button>;
            })}
          </div>
          <div className={styles.ritualBody} data-lookup={lookup}>
            <OracleStage
              locale={locale}
              name={selectedSystem.name}
              count={selectedSystem.count}
              caption={reading ? `${text.reveal} · ${reading.number} · ${reading.level}` : lookup ? text.lookupTitle : text.ritualIdle}
              drawId={drawId}
              number={reading?.number}
              level={reading?.level}
              readLabel={ui.read}
            />
            <form className={styles.form} onSubmit={(event) => {
              event.preventDefault();
              if (lookup) lookupStick();
              else drawStick();
            }}>
              <h2>{lookup ? text.lookupTitle : selectedSystem.name}</h2>
              <p className={styles.systemNote}>{selectedSystem.body}</p>
              <div className={styles.settings}>
                <label className={styles.traditionPicker}>
                  <span>{ui.select}</span>
                  <select disabled={busy} value={selectedType} onChange={(event) => chooseType(event.target.value as StickType)}>
                    {stickTypes.map((type) => <option key={type} value={type}>{localizedSystems[type].name}</option>)}
                  </select>
                </label>
                <label>
                  <span>{text.topicLabel}</span>
                  <select disabled={busy} value={topicIndex} onChange={(event) => {
                    setTopicIndex(Number(event.target.value));
                    setAiText("");
                  }}>
                    {text.topics.map((item, index) => <option key={item} value={index}>{item}</option>)}
                  </select>
                </label>
                {lookup && <label className={styles.numberField}>
                  <span>{text.lookupLabel} · 1–{selectedSystem.count}</span>
                  <input type="number" inputMode="numeric" required step={1} min={1} max={selectedSystem.count}
                    value={lookupNumber} placeholder={`1–${selectedSystem.count}`} disabled={busy}
                    onChange={(event) => setLookupNumber(event.target.value)} />
                </label>}
              </div>
              <details className={styles.privateQuestion}>
                <summary>
                  {question.trim() ? ui.edit : `${text.questionLabel} · ${ui.optional}`}
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <label className={styles.field}>
                  <span>{ui.hint}</span>
                  <textarea value={question} disabled={busy} aria-label={text.questionLabel} maxLength={1500}
                    placeholder={text.questionPlaceholder} onChange={(event) => {
                      setQuestion(event.target.value);
                      setAiText("");
                    }} />
                </label>
              </details>
              <button className={styles.primary} type="submit" disabled={busy}>
                {lookup ? text.lookupAction : reading ? text.redraw : text.draw}
                {lookup ? <Search size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
              </button>
            </form>
          </div>
        </section>
        <p className={styles.formFootnote}>{ui.footnote}</p>
        {reading && <section className={styles.result} id="oracle-reading" tabIndex={-1} aria-label={text.result}>
          <div className={styles.resultHeading}>
            <div className={styles.resultSeal}><strong>{String(reading.number).padStart(2, "0")}</strong><small>{reading.level}</small></div>
            <div><p>{selectedSystem.name} · {text.result} {reading.number} / {selectedSystem.count}</p><h2>{reading.title}</h2></div>
          </div>
          <div className={styles.readingColumns}>
            <div className={styles.poem}><small>{reading.reflectionOnly ? ui.image : text.poemLabel}</small><p>{reading.poem}</p></div>
            <div className={styles.plain}><small>{reading.reflectionOnly ? ui.reflection : text.plainLabel}</small><p>{reading.plain}</p></div>
          </div>
          <div className={styles.advice}><strong>{text.adviceLabel}</strong><span>{reading.advice}</span></div>
          <div className={styles.ai} id="interpret">
            <strong>{text.aiTitle}</strong>
            <p aria-live="polite" aria-busy={isInterpreting}>{localized(aiText) || text.aiEmpty}</p>
            <button className={styles.secondary} type="button" disabled={busy} onClick={interpretReading}>
              {isInterpreting ? <Loader2 className="loading-icon" size={15} aria-hidden="true" /> : <WandSparkles size={15} aria-hidden="true" />}
              {isInterpreting ? text.aiLoading : text.aiAction}
            </button>
          </div>
          {reading.type === "guanyin" && <div className={styles.readingLinks}>
            <a className={styles.signIndex} href={"/sticks/guanyin/" + reading.number} hrefLang="en">
              {{ en: "Read the full story and interpretation", zh: "阅读本签英文详解", "zh-TW": "閱讀本籤英文詳解", ru: "Подробный разбор на английском" }[locale]} →
            </a>
            <a className={styles.signIndex} href={"/sticks/guanyin" + (locale === "en" ? "" : "?locale=" + locale) + "#lot-" + reading.number}>
              {{ en: "All 100 lots and sources", zh: "核对原诗与签本", "zh-TW": "核對原詩與籤本", ru: "Сверить с оригиналом" }[locale]} →
            </a>
          </div>}
          <p className={styles.source}><strong>{text.sourceLabel}</strong>{reading.sourceNote}</p>
        </section>}
        {children}
      </div>
      <SiteFooterV2 locale={locale} />
    </main>
  );
}
