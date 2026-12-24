"use client";

import "./symbolic-insight.css";

import { kingWenFromCast,hexagramSymbol } from "@/lib/hexagram-learning/identity";
import { figureNumber } from "@/lib/hexagram-learning/names";
import { hexagramHref } from "@/lib/hexagram-learning/paths";
import { hexagramCopy } from "@/lib/hexagram-learning/copy";

import { SiteHeaderV2 } from "./v2/site-chrome";
import { useRouter } from "next/navigation";
import type { InsightCopy, InsightPanelCopy, Option } from "@/lib/insight-panel-copy";
import { ObservationGuide } from "./observation-guide";
import { journalLanguageTags, sectionHref } from "@/lib/locale-links";
import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useState, useRef } from "react";
import {
  BookOpenText,
  Camera,
  ChevronDown,
  Check,
  Clock3,
  Hand,
  HelpCircle,
  Loader2,
  MessageCircle,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import type { InsightMode } from "@/lib/ai/insights";
import {
  contentLocale,
  type ReportLocale,
} from "@/lib/report-i18n";
import {
  castOracle,
  localizeTarotCard,
  localizeTrigram,
} from "@/lib/oracle/cast";
import Image from "next/image";
import { readingDeadline, readTextResponse } from "@/lib/reading-request";
import { defaultTarotDeck } from "@/lib/celestial/tarot-decks";
import { tarotLearningHref } from "@/lib/tarot-learning/paths";

type InsightStatus = "idle" | "loading" | "ready" | "error";
type ReadingDomain = "general" | "career" | "love" | "money" | "wellbeing";

function formatDateTimeLocal(date: Date) {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);

  return local.toISOString().slice(0, 16);
}

function buildOracleSeed({
  question,
  questionTime,
  birthDate,
  domain,
  locale,
}: {
  question: string;
  questionTime: string;
  birthDate: string;
  domain: ReadingDomain;
  locale: ReportLocale;
}) {
  const cast = castOracle({ question, questionTime, birthDate, domain });

  return {
    ...cast,
    lowerTrigram: localizeTrigram(cast.lowerTrigram, locale),
    upperTrigram: localizeTrigram(cast.upperTrigram, locale),
  };
}

function tarotOrientationLabel(
  orientation: "upright" | "reversed",
  locale: ReportLocale,
) {
  if (contentLocale(locale) === "zh") {
    return orientation === "upright" ? "正位" : "逆位";
  }
  if (locale === "ru") return orientation === "upright" ? "Прямая" : "Перевернутая";

  return orientation === "upright" ? "Upright" : "Reversed";
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id?: string;
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="insight-field">
      <span>{label}</span>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

type OracleSeed = ReturnType<typeof buildOracleSeed>;

function OracleVisualBoard({
  panel,
  locale,
  seed,
  figureNames,
}: {
  figureNames?: string[];
  panel: InsightPanelCopy;
  locale: ReportLocale;
  seed: OracleSeed;
}) {
  const hexagramNumber = kingWenFromCast(seed.lines);
  const figureName = hexagramNumber && figureNames?.[hexagramNumber - 1];
  const learning = hexagramCopy(locale);
  const { copy, traditional } = panel;
  const text = (label: string) => traditional[label] ?? label;
  const tarotRoles = [
    copy.oracle.situation,
    copy.oracle.obstacle,
    copy.oracle.advice,
  ];

  return (
    <aside className="insight-oracle-preview">
      <div className="oracle-hexagram-card">
        <header>
          <p>
            <Clock3 size={15} aria-hidden="true" />
            {copy.oracle.seedTitle}
          </p>
          {figureName && hexagramNumber ? (
            <strong>{figureNumber(hexagramNumber,locale)} {figureName}</strong>
          ) : <>
          <span>
            {copy.oracle.upper}: {text(seed.upperTrigram)}
          </span>
          <span>
            {copy.oracle.lower}: {text(seed.lowerTrigram)}
          </span>
          </>}
        </header>

        <div className="oracle-hexagram-visual" aria-label={copy.oracle.seedTitle}>
          {[...seed.lines].reverse().map((line) => (
            <div
              className="oracle-hexagram-line"
              key={line.index}
              data-yang={line.yang}
              data-moving={line.moving}
            >
              <small>{line.index}</small>
              <div className="oracle-hexagram-line__mark" data-yang={line.yang}>
                <span />
                <span />
              </div>
              <b>{line.moving ? "●" : ""}</b>
            </div>
          ))}
        </div>

        <footer>
          {copy.oracle.moving}:{" "}
          {seed.movingLines.length ? seed.movingLines.join(", ") : "0"}
          {hexagramNumber && <p><a className="oracle-learning-link" href={hexagramHref(hexagramNumber,locale)} target="_blank" rel="noopener noreferrer" aria-label={`${learning.read} · ${hexagramNumber} (${learning.newTab})`}>{hexagramSymbol(hexagramNumber)} {hexagramNumber} · {learning.read} ↗</a></p>}
          <p><a className="oracle-library-link" href={hexagramHref(undefined,locale)} target="_blank" rel="noopener noreferrer" aria-label={`${learning.title} (${learning.newTab})`}>{learning.title} ↗</a></p>
        </footer>
      </div>

      <div className="oracle-tarot-gallery">
        <strong>{copy.oracle.tarot}</strong>
        <div>
          {seed.tarot.map((card, index) => {
            const name = text(localizeTarotCard(card, locale));
            const orientation = tarotOrientationLabel(card.orientation, locale);
            return (
              <a className="insight-cast-card" data-orientation={card.orientation} key={card.id}
                href={tarotLearningHref(card.id,locale)} target="_blank" rel="noopener noreferrer"
                aria-label={`${tarotRoles[index]} · ${name} · ${orientation} (${learning.newTab})`}>
                <span>{tarotRoles[index]}</span>
                <Image src={defaultTarotDeck.faces[card.id]} width={180} height={312} alt="" unoptimized />
                <strong>{name}</strong>
                <small>{orientation} ↗</small>
              </a>
            );
          })}
        </div>
      </div>

      <p className="oracle-cast-note">
        <ShieldCheck size={14} aria-hidden="true" />
        {copy.oracle.castNote}
      </p>
      <a className="insight-credits" href={defaultTarotDeck.attribution} target="_blank" rel="noopener noreferrer">
        Pamela Colman Smith · TaionWC ↗
      </a>
    </aside>
  );
}

function PhotoGuide({
  mode,
  previewUrl,
  copy,
  onPhoto,
  onClear,
}: {
  mode: "palm" | "face";
  previewUrl: string | null;
  copy: InsightCopy;
  onPhoto: (event: ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
}) {
  const inputId = `insight-photo-${mode}`;
  const captureId = `insight-capture-${mode}`;

  return (
    <details className="insight-photo-card">
      <summary>
        <Camera size={17} aria-hidden />
        <span>{copy.upload.title}<small>{copy.uploadHint}</small></span>
        <ChevronDown size={16} aria-hidden />
      </summary>
      {previewUrl && (
        <div className="insight-photo-frame" data-mode={mode}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt={copy.upload.title} />
        </div>
      )}
      <div className="insight-photo-actions">
        <label htmlFor={inputId}>
          <Upload size={16} aria-hidden="true" />
          {copy.upload.photo}
        </label>
        <input id={inputId} type="file" accept="image/*" onChange={onPhoto} />
        <label htmlFor={captureId}>
          <Camera size={16} aria-hidden="true" />
          {copy.upload.capture}
        </label>
        <input
          id={captureId}
          type="file"
          accept="image/*"
          capture={mode === "face" ? "user" : "environment"}
          onChange={onPhoto}
        />
        {previewUrl && (
          <button type="button" onClick={onClear}>
            <X size={16} aria-hidden="true" />
            {copy.upload.remove}
          </button>
        )}
      </div>

    </details>
  );
}

function ResultText({ text }: { text: string }) {
  if (!text.trim()) return null;

  return (
    <div className="insight-result-text">
      {text
        .split(/\n{2,}/)
        .map((paragraph) =>
          paragraph
            .trim()
            .replace(/^#{1,6}\s*/, "")
            .replace(/\*\*(.*?)\*\*/g, "$1")
            .replace(/^\s*[-*]\s+/gm, ""),
        )
        .filter(Boolean)
        .map((paragraph, index) => {
          const isHeading = paragraph.length < 32 && !/[。.!?？]/.test(paragraph);

          return isHeading ? (
            <h3 key={`${paragraph}-${index}`}>{paragraph}</h3>
          ) : (
            <p key={`${paragraph}-${index}`}>{paragraph}</p>
          );
        })}
    </div>
  );
}

const observations = {
  palm: ["handSide","dominantHand","lineClarity","heartLine","headLine","lifeLine","fateLine","mounts"],
  face: ["faceShape","browEye","nose","mouth","jaw","expression"],
} as const;
const modes = ["palm","face","oracle"] as const;
const modeIcons = { palm: Hand, face: ScanFace, oracle: MessageCircle };

export default function SymbolicInsightExperience({
  panel,
  figureNames,
  initialMode: mode = "palm",
  initialLocale: locale = "en",
}: {
  panel: InsightPanelCopy;
  figureNames?: string[];
  initialMode?: InsightMode;
  initialLocale?: ReportLocale;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<InsightStatus>("idle");
  const [result, setResult] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [observed,setObserved] = useState<Record<string,string>>({});
  const [highlight,setHighlight] = useState<string>();
  const [showHint,setShowHint] = useState(false);
  const [oracle, setOracle] = useState({
    question: "", questionTime: "", birthDate: "", birthTime: "", domain: "general" as ReadingDomain,
  });
  const [includeBirth,setIncludeBirth] = useState(false);
  const [resultLocale,setResultLocale] = useState(locale);
  const inFlight = useRef<AbortController | null>(null);
  const copy = panel.copy;
  const active = copy.modes[mode];
  const options = (key: string) => panel.options[key];

  // Closing the optional fields also excludes them from the preview and request.
  const birthDate = includeBirth ? oracle.birthDate : "";
  const birthTime = includeBirth ? oracle.birthTime : "";
  const {question, questionTime, domain} = oracle;
  const oracleSeed = useMemo(
    () => mode === "oracle" && question.trim() && questionTime
      ? buildOracleSeed({ question, questionTime, birthDate, domain, locale }) : null,
    [mode, locale, birthDate, domain, question, questionTime],
  );

  // Wait for a pause in editing before loading another set of card images.
  // A submitted reading always uses the current seed, even during this delay.
  const [previewSeed, setPreviewSeed] = useState<OracleSeed | null>(null);
  useEffect(() => {
    if (!oracleSeed) return;
    const timer = window.setTimeout(() => setPreviewSeed(oracleSeed), 360);
    return () => window.clearTimeout(timer);
  }, [oracleSeed]);

  useEffect(() => {
    document.documentElement.lang = journalLanguageTags[locale];
    try { window.localStorage.setItem("destinypixel-locale", locale); } catch { /* The URL retains the language. */ }
  }, [locale]);
  const initializeQuestionTime = useCallback((input: HTMLInputElement | null) => {
    if (!input) return;
    const localTime = formatDateTimeLocal(new Date());
    setOracle(current => current.questionTime ? current : { ...current, questionTime: localTime });
  }, []);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);
  useEffect(() => () => inFlight.current?.abort(), []);

  function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) setPreviewUrl(URL.createObjectURL(file));
    event.target.value = "";
  }

  function resetResult() {
    setResult("");
    setShowHint(false);
    setStatus("idle");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const answers = Object.fromEntries(Object.entries(observed).filter(([,value])=>value.trim()));
    if (mode !== "oracle" && !Object.keys(answers).length) {
      setShowHint(true);
      event.currentTarget.querySelector("select")?.focus();
      return;
    }
    if (mode === "oracle" && !oracleSeed) {
      event.currentTarget.querySelector("textarea")?.focus();
      return;
    }

    const controller = new AbortController();
    inFlight.current = controller;
    const request = readingDeadline(controller.signal, 65_000);
    setStatus("loading");
    setResult("");
    setResultLocale(locale);
    const payload = mode === "oracle"
      ? { question, questionTime, domain, ...(includeBirth && { birthDate, birthTime }), oracleSeed }
      : { ...answers, hasPhotoReference: Boolean(previewUrl) };

    try {
      const response = await fetch("/api/insights", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, locale, payload }), signal: request.signal,
      });
      await readTextResponse(response, request.signal, setResult);
      setStatus("ready");
    } catch {
      if (controller.signal.aborted) return;
      setStatus("error");
      setResult({
        zh:"未能生成完整解读。你的输入还在本页，可以稍后重试。",
        "zh-TW":"未能產生完整解讀。你的輸入仍在本頁，可以稍後重試。",
        en:"The reading couldn't be completed. Your entries are still here. Please try again.",
        ru:"Не удалось завершить разбор. Ваши ответы остались на странице. Повторите попытку.",
      }[locale]);
    } finally {
      request.dispose();
      inFlight.current = null;
    }
  }

  const reveal = useCallback((panel: HTMLElement | null) => {
    if (!panel) return;
    panel.focus({preventScroll:true});
    panel.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"});
  }, []);

  return (
    <main className="insight-site" lang={journalLanguageTags[locale]} data-server-localized>
      <SiteHeaderV2 locale={locale} basePath={`/${mode}`}
        onLocaleChange={next=>router.replace(sectionHref(`/${mode}`,next),{scroll:false})} />

      <section className="insight-studio" data-mode={mode}>
        <nav className="insight-modes" aria-label={modes.map(item=>copy.modes[item].title).join(" · ")}>
          {modes.map(item => {
            const Icon = modeIcons[item];
            return <a key={item} href={sectionHref(`/${item}`,locale)} aria-current={item===mode ? "page" : undefined}>
              <Icon size={16} aria-hidden />{copy.modes[item].title}
            </a>;
          })}
        </nav>
        <header className="insight-intro">
          <h1>{active.short}</h1>
          <p>{active.body}</p>
        </header>

        <form className="insight-workspace" method="post" onSubmit={handleSubmit}
          onChangeCapture={resetResult} aria-busy={status==="loading"}>
          <div className="insight-input-panel">
            <fieldset disabled={status==="loading"}>
              {mode !== "oracle" ? <>
                <PhotoGuide mode={mode} previewUrl={previewUrl} copy={copy} onPhoto={handlePhoto}
                  onClear={()=>{setPreviewUrl(null);resetResult();}} />
                {showHint && <p role="alert">{copy.validate}</p>}
                <div className="insight-field-grid">
                  {observations[mode].map(key=>(
                    <div key={key} onFocus={()=>setHighlight(key)} onPointerEnter={()=>setHighlight(key)}>
                      <SelectField id={`observe-${key}`} label={copy.fields[key]} value={observed[key]??""}
                        options={[{value:"", label:copy.skipped},...options(key)]}
                        onChange={value=>setObserved(state=>({...state,[key]:value}))}/>
                    </div>
                  ))}
                </div>
                <label className="insight-field insight-field--full">
                  <span>{copy.fields.notes}</span>
                  <textarea value={observed.notes??""}
                    onChange={event=>setObserved({...observed,notes:event.target.value})} />
                </label>
              </> : <>
                <div className="insight-oracle-grid">
                  <label className="insight-field insight-field--full">
                    <span>{copy.fields.question}</span>
                    <textarea value={question} placeholder={copy.fields.questionPlaceholder} required
                      onChange={event=>setOracle({...oracle,question:event.target.value})} />
                  </label>
                  <label className="insight-field">
                    <span>{copy.fields.questionTime}</span>
                    <input type="datetime-local" ref={initializeQuestionTime} value={questionTime} required
                      onChange={event=>setOracle({...oracle,questionTime:event.target.value})} />
                  </label>
                  <SelectField label={copy.fields.domain} value={domain} options={options("domain")}
                    onChange={value=>setOracle({...oracle,domain:value as ReadingDomain})} />
                </div>
                <label className="insight-extra">
                  <input type="checkbox" checked={includeBirth} onChange={event=>setIncludeBirth(event.target.checked)} />
                  {copy.optional}
                </label>
                {includeBirth && <div className="insight-field-grid">
                  <label className="insight-field">
                    <span>{copy.fields.birthDate}</span>
                    <input type="date" value={birthDate} onChange={event=>setOracle({...oracle,birthDate:event.target.value})} />
                  </label>
                  <label className="insight-field">
                    <span>{copy.fields.birthTime}</span>
                    <input type="time" value={birthTime} onChange={event=>setOracle({...oracle,birthTime:event.target.value})} />
                  </label>
                </div>}
              </>}
            </fieldset>
          </div>

          <div className="insight-reference">
            {mode !== "oracle"
              ? <ObservationGuide mode={mode} labels={copy.fields} title={copy.guide} active={highlight} highlight={setHighlight}/>
              : oracleSeed && (previewSeed === oracleSeed || status === "loading" || status === "ready")
                ? <OracleVisualBoard figureNames={figureNames} panel={panel} locale={locale} seed={oracleSeed} />
                : <div className="insight-intro-cast">
                    <h2>{copy.oracle.seedTitle}</h2>
                    <p>{copy.emptyCast}</p>
                    <a className="oracle-library-link" href={hexagramHref(undefined,locale)}>
                      {hexagramCopy(locale).title} ↗
                    </a>
                  </div>}
            <details className="insight-method">
              <summary><BookOpenText size={17} aria-hidden />{copy.education[mode].title}<ChevronDown size={16} aria-hidden /></summary>
              {copy.education[mode].body.map(text=><p key={text}>{text}</p>)}
            </details>
            {mode==="oracle" &&
              <a className="oracle-workbench-link" href={sectionHref("/iching",locale)}>{copy.traditional} ↗</a>}
          </div>
          <div className="insight-send">
            <div className="insight-submit-row">
              <button type="submit" disabled={status === "loading"}>
                {status === "loading" ? <><Loader2 className="loading-icon" size={17} aria-hidden />{copy.buttons.generating}</>
                  : <><Sparkles size={17} aria-hidden />{copy.buttons.generate}</>}
              </button>
            </div>
            <p className="insight-privacy-note">
              <ShieldCheck size={16} aria-hidden />{mode==="oracle"?copy.shareQuestion:copy.upload.localOnly}
            </p>
          </div>
        </form>

        {status !== "idle" && (
          <section className="insight-result-panel" ref={reveal} tabIndex={-1} aria-labelledby="insight-reading">
            <header>
              <h2 id="insight-reading">{copy.result.title}</h2>
              <span role="status" data-status={status}>
                {status==="loading" ? <Loader2 className="loading-icon" size={15} aria-hidden />
                  : status==="ready" ? <Check size={15} aria-hidden /> : <HelpCircle size={15} aria-hidden />}
                {copy.result[status]}
              </span>
            </header>
            {result && <div lang={journalLanguageTags[resultLocale]}><ResultText text={result}/></div>}
            {status!=="loading" && <div className="insight-result-actions">
              <button type="button" onClick={resetResult}><X size={16} aria-hidden />{copy.buttons.clear}</button>
            </div>}
          </section>
        )}
      </section>
    </main>
  );
}
