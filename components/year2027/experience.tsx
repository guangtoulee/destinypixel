"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { SiteHeaderV2 } from "@/components/v2/site-chrome";
import { useRouter } from "next/navigation";
import type { PlaceValue } from "@/lib/geo/place-search";
import type { City } from "@/lib/geo/cities";
import { BirthCityInput, BirthTimeZoneInput } from "../birth-city-input";
import { BirthTimeValidationError, birthTimeErrorMessage } from "@/lib/engines/time";
import { calculateYear2027, year2027Calendar } from "@/lib/year2027/model";
import { trackToolEvent } from "@/lib/analytics";
import { ZodiacRanking } from "./zodiac-ranking";
import styles from "./experience.module.css";

import type { ReportLocale as Lang } from "@/lib/report-i18n";
import type { AnnualEdition } from "@/lib/year2027/editions";
import { sectionHref } from "@/lib/locale-links";
type YearResult = ReturnType<typeof calculateYear2027>;

const stems = ["Jia", "Yi", "Bing", "Ding", "Wu", "Ji", "Geng", "Xin", "Ren", "Gui"];
const russianDayNames = ["Дерево Ян", "Дерево Инь", "Огонь Ян", "Огонь Инь", "Земля Ян", "Земля Инь", "Металл Ян", "Металл Инь", "Вода Ян", "Вода Инь"];
const branches = ["Zi", "Chou", "Yin", "Mao", "Chen", "Si", "Wu", "Wei", "Shen", "You", "Xu", "Hai"];
const dayNames = ["Yang Wood", "Yin Wood", "Yang Fire", "Yin Fire", "Yang Earth", "Yin Earth", "Yang Metal", "Yin Metal", "Yang Water", "Yin Water"];
function pillarName(value: string, lang: Lang) {
  if (lang === "zh" || lang === "zh-TW") return value;
  const stem = "甲乙丙丁戊己庚辛壬癸".indexOf(value[0]);
  const branch = "子丑寅卯辰巳午未申酉戌亥".indexOf(value[1]);
  return stem >= 0 && branch >= 0 ? `${stems[stem]}-${branches[branch]} ${value}` : value;
}
function Arrow({ diagonal = false }: { diagonal?: boolean }) { return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d={diagonal ? "M6 18 18 6M6 6h12v12" : "M4 12h15m-6-6 6 6-6 6"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>; }

function YearWheel({ c }: { c: AnnualEdition["c"] }) {
  return <figure className={styles.wheelFigure}>
    <svg viewBox="0 0 480 480" className={styles.wheel} aria-hidden="true">
      <defs><radialGradient id="year-wheel-glow"><stop offset="0" stopColor="#c9b881" stopOpacity=".12" /><stop offset="1" stopColor="#c9b881" stopOpacity="0" /></radialGradient></defs>
      <circle cx="240" cy="240" r="238" fill="url(#year-wheel-glow)" />
      <g fill="none" stroke="currentColor"><circle cx="240" cy="240" r="207" opacity=".22" /><circle cx="240" cy="240" r="179" opacity=".45" /><circle cx="240" cy="240" r="134" opacity=".18" /><circle cx="240" cy="240" r="126" opacity=".3" />
        {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M240 ${i % 5 === 0 ? 35 : 39}V${i % 5 === 0 ? 52 : 45}`} transform={`rotate(${i * 6} 240 240)`} opacity={i % 5 === 0 ? .6 : .25} />)}
        <ellipse cx="240" cy="240" rx="236" ry="70" transform="rotate(-31 240 240)" opacity=".45" />
        <path d="M240 11v22m0 414v22M11 240h22m414 0h22" opacity=".5" />
      </g>
      {Array.from({ length: 12 }, (_, i) => { const angle = ((i * 30 - 90) * Math.PI) / 180; return <text key={i} x={(240 + 157 * Math.cos(angle)).toFixed(3)} y={(244 + 157 * Math.sin(angle)).toFixed(3)} textAnchor="middle" fill="currentColor" className={styles.wheelMonth}>{String(i + 1).padStart(2, "0")}</text>; })}
      <g fill="currentColor"><circle cx="417" cy="137" r="7" /><circle cx="67" cy="340" r="4" /><path d="m370 366 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" /></g>
      <text x="240" y="195" textAnchor="middle" fill="currentColor" className={styles.wheelKicker}>{c.wheelFrom}</text>
      <text x="240" y="266" textAnchor="middle" fill="currentColor" className={styles.wheelYear}>{c.wheelYear}</text>
      <text x="240" y="300" textAnchor="middle" fill="currentColor" className={styles.wheelName}>{c.wheelName}</text>
      <text x="240" y="325" textAnchor="middle" fill="currentColor" className={styles.wheelDate}>2027.02.04</text>
    </svg>
    <figcaption><span>{c.wheelDates}</span><small>{c.wheelNote}</small></figcaption>
  </figure>;
}

export function Year2027Experience({ initialLang, edition }: { initialLang: Lang; edition: AnnualEdition }) {
  const lang = initialLang;
  const router = useRouter();
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [place, setPlace] = useState<PlaceValue>({ text: "" });
  const [unknownTime, setUnknownTime] = useState(false);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [timezone, setTimezone] = useState("");
  const [monthIndex, setMonthIndex] = useState(0);
  const [displayZone, setDisplayZone] = useState("Asia/Shanghai");
  const [result, setResult] = useState<YearResult | null>(null);
  const [resultZone, setResultZone] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorCode, setErrorCode] = useState("");
  const resultRef = useRef<HTMLElement>(null);
  const calendar = useMemo(() => year2027Calendar(), []);
  const { c } = edition;
  const month = (result?.months ?? calendar)[monthIndex];
  const story = edition.months[monthIndex];
  const lens = month.baziSegments.at(-1)?.tenGod;
  const reflection = `${lens ? edition.gods[lens.name].question : story.reflection} ${month.transits.length ? edition.withTransit : edition.withoutTransit}`;
  const selectedCity = place.city;
  const isCustom = place.manual;
  const dayIndex = result?.birth.dayMaster ? "甲乙丙丁戊己庚辛壬癸".indexOf(result.birth.dayMaster) : -1;

  useEffect(() => { document.documentElement.lang = lang === "zh" ? "zh-CN" : lang; }, [lang]);

  function changeLanguage(next: Lang) {
    const url = new URL(window.location.href);
    if (next === "en") url.searchParams.delete("locale");
    else url.searchParams.set("locale", next);
    router.replace(`${url.pathname}${url.search}${url.hash}`, { scroll: false });
  }
  // WebKit and Node use different date/time separators ("at" vs ",").
  // Keep hydration from replacing this page while a birth field is focused.
  const timeFormatter = useMemo(() => new Intl.DateTimeFormat("en-GB", {
    month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit",
    hourCycle: "h23", timeZone: displayZone,
  }), [displayZone]);

  function formatTime(value: string) {
    const { month, day, hour, minute } = Object.fromEntries(
      timeFormatter.formatToParts(new Date(value)).map(part => [part.type, part.value]),
    );
    const clock = `${hour}:${minute}`;
    if (lang === "zh" || lang === "zh-TW") return `${Number(month)}月${Number(day)}日 ${clock}`;
    if (lang === "ru") return `${day.padStart(2, "0")}.${month.padStart(2, "0")}, ${clock}`;
    const shortMonth = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"][Number(month) - 1];
    return `${Number(day)} ${shortMonth}, ${clock}`;
  }
  function scrollToResults() {
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setErrorCode("");
    trackToolEvent("tool_start", "year_2027");
    // Yield so the busy state can paint before deterministic local calculations.
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    try {
      let city: City | undefined = selectedCity;
      if (isCustom) {
        const lat = Number(latitude), lon = Number(longitude), zone = timezone.trim();
        if (!latitude.trim() || !longitude.trim() || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 89.9 || Math.abs(lon) > 180 || zone.length > 80 || (!/^[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+){1,2}$/.test(zone) && zone !== "UTC")) throw new Error("INVALID_INPUT");
        // Validates the IANA identifier without using the current offset as a birth offset.
        new Intl.DateTimeFormat("en", { timeZone: zone }).format(0);
        city = { id: "custom", label: "Custom location", country: "", latitude: lat, longitude: lon, timezone: zone, aliases: [] };
      }
      if (!city) throw new Error("INVALID_INPUT");
      const calculated = calculateYear2027({ name: "", gender: "female", locale: lang, birthDate, birthTime: unknownTime ? "" : birthTime, city, unknownTime });
      setResult(calculated); setResultZone(city.timezone);
      trackToolEvent("tool_success", "year_2027");
      scrollToResults();
    } catch (error) {
      setErrorCode(error instanceof BirthTimeValidationError ? error.code : "INVALID_INPUT");
      trackToolEvent("tool_error", "year_2027");
    } finally { setBusy(false); }
  }
  function clear() {
    setBirthDate(""); setBirthTime(""); setPlace({ text: "" }); setUnknownTime(false); setLatitude(""); setLongitude(""); setTimezone(""); setResult(null); setResultZone(""); setErrorCode(""); setDisplayZone("Asia/Shanghai");
  }

  const zones = Array.from(new Set(["Asia/Shanghai", "UTC", ...(resultZone ? [resultZone] : [])]));
  return <main className={styles.page} lang={lang === "zh" ? "zh-CN" : lang} data-server-localized>
    <div className={styles.heroWrap}>
      <SiteHeaderV2
        locale={lang} basePath="/2027" tone="night"
        onLocaleChange={changeLanguage}
      />
      <section className={styles.hero} aria-labelledby="annual-title"><div className={styles.heroCopy}><p className={styles.heroEyebrow}><span />{c.free}</p><h1 id="annual-title"><span className={styles.heroYear}>2027<span className={styles.yearStar}>✴</span></span><span className={styles.heroTitle}>{c.title}</span></h1><p className={styles.heroSubtitle}>{c.subtitle}</p><p className={styles.heroIntro}>{c.intro}</p><div className={styles.heroActions}><a href="#your-year" className={styles.lightButton} data-analytics-entry="year_2027_personal">{c.begin}<Arrow /></a><a href="#zodiac-ranking" className={styles.textButton} data-analytics-entry="year_2027_ranking">{c.rankings}<span>↘</span></a><a href="#months" className={styles.textButton}>{c.browse}<span>↘</span></a></div></div><YearWheel c={c} /></section>
      <div className={styles.heroBottom}><div><span>01—12</span>{c.period}</div><div><span>二 / II</span>{c.two}</div><div><span>◎</span>{c.local}</div><a href="#perspectives">{c.scroll}<span>↓</span></a></div>
    </div>

    <section className={styles.perspectives} id="perspectives" aria-labelledby="perspectives-title"><div className={styles.sectionHeading}><p className={styles.eyebrow}>{c.introLabel}</p><h2 id="perspectives-title">{c.introTitle}</h2></div><div className={styles.perspectiveGrid}>{c.introCards.map(card => <article key={card.n}><div className={styles.cardTop}><span>{card.n}</span><span>{card.tag}</span></div><h3>{card.title}</h3><p>{card.text}</p></article>)}</div></section>

    <ZodiacRanking lang={lang} edition={edition} />

    <section className={styles.formSection} id="your-year" aria-labelledby="form-title"><div className={styles.formPanel}><p className={styles.eyebrow}>{c.formLabel}</p><h2 id="form-title">{c.formTitle}</h2><p className={styles.formIntro}>{c.formIntro}</p><form onSubmit={submit} data-analytics-form="year_2027" aria-busy={busy}><fieldset disabled={busy} className={styles.fields}><legend className={styles.srOnly}>{c.formTitle}</legend><label>{c.date}<input type="date" min="1800-01-01" max="2100-12-31" value={birthDate} onChange={event => setBirthDate(event.target.value)} required /></label><div className={styles.timeField}><label>{c.time}<input type="time" value={unknownTime ? "" : birthTime} onChange={event => setBirthTime(event.target.value)} required={!unknownTime} disabled={unknownTime || busy} /></label><label className={styles.check}><input type="checkbox" checked={unknownTime} onChange={event => setUnknownTime(event.target.checked)} />{c.unknown}</label></div><label className={styles.fullField}>{c.city}<BirthCityInput locale={lang} label={c.city} customLabel={c.custom} value={place} onChange={setPlace} /></label>{isCustom && <><label>{c.latitude}<input type="number" min="-89.9" max="89.9" step="any" value={latitude} onChange={event => setLatitude(event.target.value)} required /></label><label>{c.longitude}<input type="number" min="-180" max="180" step="any" value={longitude} onChange={event => setLongitude(event.target.value)} required /></label><label className={styles.fullField}>{c.timezone}<BirthTimeZoneInput locale={lang} label={c.timezone} placeholder="Asia/Shanghai" value={timezone} onChange={setTimezone} /><small className={styles.fieldHelp}>{c.timezoneHelp}</small></label></>}</fieldset><p className={`${styles.timeNote} ${unknownTime ? styles.unknownNote : ""}`}><span aria-hidden="true">{unknownTime ? "◌" : "◷"}</span>{unknownTime ? c.unknownNote : c.knownNote}</p><button className={styles.darkButton} type="submit" disabled={busy}>{busy ? c.calculating : c.calculate}{busy ? <span className={styles.spinner} /> : <Arrow />}</button>{errorCode && <p className={styles.error} role="alert">{birthTimeErrorMessage(errorCode, lang) ?? c.invalid}</p>}<div className={styles.formFoot}><p>{c.privacy} <a href={sectionHref("/privacy", lang)}>{c.privacyLink} ↗</a></p><button type="button" onClick={clear} disabled={busy}>{c.clear}</button></div></form></div><aside className={styles.formAside}><div className={styles.asideArtwork} aria-hidden="true"><svg viewBox="0 0 280 300" fill="none"><path d="M140 18v264M37 150h206" stroke="currentColor" opacity=".2" /><circle cx="140" cy="150" r="102" stroke="currentColor" opacity=".35" /><ellipse cx="140" cy="150" rx="51" ry="102" stroke="currentColor" transform="rotate(35 140 150)" opacity=".6" /><ellipse cx="140" cy="150" rx="51" ry="102" stroke="currentColor" transform="rotate(-35 140 150)" opacity=".6" /><circle cx="140" cy="150" r="17" fill="currentColor" opacity=".8" /><circle cx="225" cy="94" r="5" fill="currentColor" /><path d="m54 225 2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="currentColor" /></svg></div><h3>{c.sideTitle}</h3><p>{c.sideText}</p><span className={styles.asideFoot}>{c.sideFoot}</span></aside></section>

    {result && <section className={styles.resultSection} ref={resultRef} id="reading" aria-labelledby="result-title"><div className={styles.resultHeading}><div><p className={styles.eyebrow}>{c.yearLabel}</p><h2 id="result-title">{c.resultTitle}</h2><p>{c.resultNote}</p></div><span className={styles.resultBadge}>{result.timeKnown ? c.known : c.dateOnly}</span></div><div className={styles.basisGrid}><article className={styles.basisCard}><p className={styles.cardLabel}>01 / {c.baziBasis}</p><h3>{c.dayMaster}<strong>{result.birth.dayMaster ? lang === "zh" || lang === "zh-TW" ? `${result.birth.dayMaster}日主` : `${stems[dayIndex]} · ${(lang === "ru" ? russianDayNames : dayNames)[dayIndex]}` : c.notCalculated}</strong></h3><dl className={styles.pillars}>{(["year", "month", "day", "hour"] as const).map((key, i) => <div key={key}><dt>{c.pillars[i]}</dt><dd>{result.birth.pillars[key] ? pillarName(result.birth.pillars[key]!, lang) : key === "hour" ? c.notCalculated : c.uncertain}</dd></div>)}</dl><p>{result.timeKnown ? c.knownBasis : c.unknownBasis}</p>{!result.birth.dayMaster && <p className={styles.boundaryNote}>{c.noDayMaster}</p>}{result.birth.solarTime && <div className={styles.calculationLine}><span>{c.solar}</span><code>{result.birth.solarTime.date} {result.birth.solarTime.time}</code><small>{result.birth.solarTime.totalCorrectionMinutes >= 0 ? "+" : ""}{result.birth.solarTime.totalCorrectionMinutes.toFixed(1)} {c.minute}</small></div>}</article><article className={styles.basisCard}><p className={styles.cardLabel}>02 / {c.skyBasis}</p><h3>{c.sun}<strong>{result.birth.sun ? edition.signs[result.birth.sun.sign] : c.notCalculated}</strong></h3>{result.birth.sun && <div className={styles.sunPosition}><span aria-hidden="true">☉</span><div><b>{result.birth.sun.longitude !== undefined ? `${result.birth.sun.longitude.toFixed(2)}°` : `${result.birth.sun.longitudeRange[0].toFixed(2)}° — ${result.birth.sun.longitudeRange[1].toFixed(2)}°`}</b><small>{result.timeKnown ? c.longitudeLabel : c.sunRange}</small></div></div>}<p>{result.timeKnown ? c.skyKnown : c.skyUnknown}</p>{!result.birth.sun && <p className={styles.boundaryNote}>{c.noSun}</p>}<p className={styles.omission}>{c.noAngles}</p>{result.birth.utc && <div className={styles.calculationLine}><span>{c.utc}</span><code>{result.birth.utc.replace("T", " ").replace(/:00Z$/, " UTC")}</code></div>}</article></div></section>}

    <section className={styles.monthsSection} id="months" aria-labelledby="months-title"><div className={styles.calendarHeading}><div><p className={styles.eyebrow}>{c.monthsLabel}</p><h2 id="months-title">{c.monthsTitle}</h2><p>{result ? c.personalCalendar : c.publicCalendar}</p></div><label className={styles.zoneSelect}>{c.displayZone}<select value={displayZone} onChange={event => setDisplayZone(event.target.value)}>{zones.map(zone => <option key={zone} value={zone}>{zone}</option>)}</select></label></div><div role="tablist" aria-label={c.tabs} className={styles.monthTabs}>{Array.from({ length: 12 }, (_, i) => <button role="tab" type="button" id={`month-tab-${i}`} key={i} aria-selected={monthIndex === i} aria-controls="month-panel" tabIndex={monthIndex === i ? 0 : -1} onClick={() => setMonthIndex(i)} onKeyDown={event => { if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) { event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? 11 : (i + (event.key === "ArrowRight" ? 1 : 11)) % 12; setMonthIndex(next); document.getElementById(`month-tab-${next}`)?.focus(); } }}><span>{String(i + 1).padStart(2, "0")}</span><small>{new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : lang, { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2027, i, 1)))}</small></button>)}</div><div className={styles.monthPanel} role="tabpanel" id="month-panel" aria-labelledby={`month-tab-${monthIndex}`} tabIndex={0}><header className={styles.monthTitle}><div className={styles.monthNumber}>{String(monthIndex + 1).padStart(2, "0")}<span>/ 2027</span></div><div><p className={styles.monthEyebrow}>{new Intl.DateTimeFormat(lang, { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2027, monthIndex, 1))).toUpperCase()}</p><h3>{story.title}</h3><p>{c.monthContainer}</p></div><span className={styles.monthStar} aria-hidden="true">✳</span></header><div className={styles.monthSystems}><article className={styles.monthBazi}><h4><span>01</span>{c.baziMonth}</h4><div className={styles.termSegments}>{month.baziSegments.map((segment, i) => <div className={styles.termSegment} key={segment.startUtc}><p className={styles.segmentTime}><span className={styles.segmentDot} /><time dateTime={segment.startUtc}>{formatTime(segment.startUtc)}</time> — <time dateTime={segment.endUtc}>{formatTime(segment.endUtc)}</time></p>{segment.jie && <p className={styles.jieLabel}>{c.term} · {edition.terms[segment.jie] ?? segment.jie}</p>}<dl className={styles.flowPillars}><div><dt>{c.baziYear}</dt><dd>{pillarName(segment.yearPillar, lang)}</dd></div><div><dt>{c.baziFlow}</dt><dd>{pillarName(segment.monthPillar, lang)}</dd></div></dl>{segment.tenGod && <div className={styles.tenGod}><p>{c.baziPersonal}<strong>{edition.gods[segment.tenGod.name].name}</strong></p><p>{edition.gods[segment.tenGod.name].theme}</p><p className={styles.segmentQuestion}>{edition.gods[segment.tenGod.name].question}</p></div>}{i === 0 && !result && <p className={styles.personalHint}>{c.personalizedHint}</p>}</div>)}</div><p className={styles.minuteNote}>{displayZone} · {c.termBoundary}</p></article><article className={styles.monthSky}><h4><span>02</span>{c.skyMonth}</h4><div className={styles.snapshotMeta}><span>{c.snapshot}</span><b><time dateTime={month.snapshotUtc}>{month.snapshotUtc.slice(0, 10)} · 12:00 UTC</time></b><span>{c.orb}</span></div>{month.transits.length > 0 ? <div className={styles.transits}>{month.transits.map(transit => <div className={styles.transit} key={`${transit.body}-${transit.aspect}`}><div className={styles.transitHeading}><span aria-hidden="true">{transit.body === "Jupiter" ? "♃" : "♄"}</span><h5>{edition[transit.body].name}<small>{transit.angle}° · {c.sun}</small></h5></div><p>{edition[transit.body][transit.aspect === "square" || transit.aspect === "opposition" ? "hard" : "soft"]}</p><small className={styles.orbValue}>{transit.orbRange ? `${c.rangeOrb}: ${transit.orbRange[0].toFixed(2)}° – ${transit.orbRange[1].toFixed(2)}°` : `${c.exactOrb}: ${transit.orb.toFixed(2)}°`}</small></div>)}</div> : <div className={styles.noTransit}><span aria-hidden="true">{result ? "◌" : "☉"}</span><p>{!result ? c.needBirth : !result.birth.sun ? c.uncertainSun : c.noTransit}</p></div>}<p className={styles.snapshotWarning}><span>{c.sampleOnly}</span>{c.snapshotNote}</p></article></div><aside className={styles.reflection}><div className={styles.reflectionIntro}><p className={styles.eyebrow}>{c.reflectionTag}</p><h4>{c.reflectionTitle}</h4><p>{c.reflectionNote}</p></div><div className={styles.reflectionBody}>{result && <p className={styles.personalReflection}>{reflection}</p>}<div><span>{c.question}</span><p>{story.question}</p></div><div><span>{c.practice}</span><p>{story.practice}</p></div></div></aside></div></section>

    <section className={styles.methodSection} aria-labelledby="method-title"><div className={styles.methodIntro}><p className={styles.eyebrow}>{c.methodLabel}</p><h2 id="method-title">{c.methodTitle}</h2><span aria-hidden="true">✷</span></div><div className={styles.methodContent}>{c.methodRows.map((row, i) => <details className={styles.methodRow} key={i}><summary><span>{String(i + 1).padStart(2, "0")}</span>{row.title}<b aria-hidden="true">+</b></summary><p>{row.body}</p></details>)}<div className={styles.sources}><h3>{c.sources}</h3><a href="https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2027.pdf" target="_blank" rel="noreferrer">{c.hko} ↗</a><a href="https://www.hko.gov.hk/tc/gts/astron2027/files/2027cal02.pdf" target="_blank" rel="noreferrer">{c.feb} ↗</a><a href="https://www.hko.gov.hk/tc/gts/time/24solarterms.htm" target="_blank" rel="noreferrer">{c.hkoTerms} ↗</a><a href="https://www.iana.org/time-zones" target="_blank" rel="noreferrer">{c.iana} ↗</a><div>{c.engines}: <a href="https://github.com/6tail/lunar-javascript" target="_blank" rel="noreferrer">lunar-javascript ↗</a><a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noreferrer">Astronomy Engine ↗</a></div></div></div></section>
    <footer className={styles.footer}><div className={styles.footerTop}><a href={sectionHref("/", lang)} className={styles.wordmark}><span className={styles.brandStar}>✳</span>DestinyPixel</a><p>{c.footerLine}</p><span>MMXXVII</span></div><p className={styles.disclaimer}>{c.disclaimer}</p><div className={styles.footerBottom}><span>© DestinyPixel · 2027 · {c.title}</span><div><a href={sectionHref("/astrology", lang)}>{c.fullChart}<Arrow diagonal /></a><a href={sectionHref("/tools", lang)}>{c.backTools}<Arrow /></a></div></div></footer>
  </main>;
}
