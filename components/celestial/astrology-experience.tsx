"use client";
import OrbitEntry from "@/components/orbit/entry";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { orbitLanguage } from "@/components/orbit/language";
import { takeBirthDate } from "@/lib/birth-date-handoff";
import type { OrbitData } from "@/lib/celestial/orbit-data";
import { ArrowUpRight, Orbit, Sparkles } from "lucide-react";
import type { PlaceValue } from "@/lib/geo/place-search";
import { BirthCityInput, BirthTimeZoneInput } from "../birth-city-input";
import {
  parseNatalInput,
  planetSymbols,
  signSymbols,
  type NatalChart,
} from "@/lib/celestial/astrology";
import type { CelestialCopy } from "@/lib/celestial/copy";
import { sectionHref } from "@/lib/locale-links";
import type { NatalReading } from "@/lib/celestial/natal-reading";
import type { ReportLocale } from "@/lib/report-i18n";
import { AstrologyRequestError, requestChart, requestInterpretation } from "@/lib/celestial/astrology-request";
import { astrologyFeedback } from "@/lib/celestial/astrology-feedback";
import { readBirthFields } from "@/lib/celestial/astrology-fields";
import { trackToolEvent } from "@/lib/analytics";
import { ChartWheel, type ChartSelection } from "./chart-wheel";
import { YearReviewLink } from "./year-review-link";

// Keep the calculated chart interactive while the optional panels load.
const SaveCelestialRecord = dynamic(
  () => import("./save-record").then(m => m.SaveCelestialRecord),
  { loading: () => null },
);
const NatalReadingPanel = dynamic(
  () => import("./natal-reading-panel").then(m => m.NatalReadingPanel),
  { loading: () => null },
);

const ChartDialog = dynamic(() => import("@/components/orbit/chart-dialog"), { ssr: false });

const chartGuideLabels: Record<ReportLocale, string> = {
  en: "Read your Sun, Moon and rising signs together",
  zh: "太阳、月亮和上升星座怎么看？",
  "zh-TW": "太陽、月亮和上升星座怎麼看？",
  ru: "Как читать Солнце, Луну и асцендент вместе",
};

const fieldCopy = {
  en: { hour: "Hour", minute: "Minute", date: "Check the date. Use year-month-day, for example 2000-03-20.", time: "Enter hours and minutes, for example 08:30 or 20:30. Leave out the seconds." },
  zh: { hour: "时", minute: "分", date: "请核对公历年月日，按 2000-03-20 这样的格式填写。", time: "请用 24 小时制，只填时和分。早上 8 点半填 08:30，晚上填 20:30。" },
  "zh-TW": { hour: "時", minute: "分", date: "請核對西元年月日，按 2000-03-20 這樣的格式填寫。", time: "請用 24 小時制，只填時和分。早上 8 點半填 08:30，晚上填 20:30。" },
  ru: { hour: "Часы", minute: "Минуты", date: "Проверьте дату. Укажите год, месяц и день, например 2000-03-20.", time: "Укажите часы и минуты без секунд, например 08:30 или 20:30." },
};
const clockOptions = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

function BirthClock({ locale, label, invalid }: { locale: ReportLocale; label: string; invalid: boolean }) {
  const [split, setSplit] = useState(false);
  const native = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // Choose once so rotating a phone never clears an entered time.
    if (!native.current?.value && window.matchMedia?.("(max-width: 700px), (pointer: coarse)").matches) {
      setSplit(true);
    }
  }, []);
  const copy = fieldCopy[locale];
  if (!split) return (
    <label>
      {label}
      <input ref={native} type="time" name="time" placeholder="08:30" required
        aria-invalid={invalid || undefined} aria-describedby={invalid ? "cel-birth-error" : undefined} />
    </label>
  );
  return (
    <div className="cel-birth-clock" role="group" aria-label={label}>
      <span>{label}</span>
      <div>
        <select name="hour" aria-label={copy.hour} defaultValue="" required>
          <option value="" disabled>{copy.hour}</option>
          {clockOptions.slice(0, 24).map(v => <option key={v} value={v}>{v}</option>)}
        </select>
        <span aria-hidden="true">:</span>
        <select name="minute" aria-label={copy.minute} defaultValue="" required>
          <option value="" disabled>{copy.minute}</option>
          {clockOptions.map(v => <option key={v} value={v}>{v}</option>)}
        </select>
      </div>
    </div>
  );
}

export default function AstrologyExperience({
  locale,
  copy: c,
  demo,
  enterOrbit = false,
}: {
  locale: ReportLocale;
  copy: CelestialCopy;
  demo: NatalChart;
  enterOrbit?: boolean;
}) {
  const [orbit, setOrbit] = useState<OrbitData | null>(null);
  const [opening, setOpening] = useState(false);
  const [orbitError, setOrbitError] = useState(false);
  const orbitText = orbitLanguage(locale);
  const birthDate = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!enterOrbit || new URLSearchParams(window.location.search).get("from") !== "portrait") return;
    try {
      const date = takeBirthDate(window.sessionStorage, Date.now(), "orbit");
      if (birthDate.current && !birthDate.current.value && date) birthDate.current.value = date;
    } catch { /* The form also works without session storage. */ }
  }, [enterOrbit]);
  const [chart, setChart] = useState(demo),
    [isDemo, setDemo] = useState(true),
    [place, setPlace] = useState<PlaceValue>({ text: "" }),
    [zone, setZone] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [invalidField, setInvalidField] = useState<"date" | "time" | null>(null),
    [selected, setSelected] = useState("Sun"),
    [tab, setTab] = useState("planets"),
    [house, setHouse] = useState(0),
    [aspect, setAspect] = useState(0),
    [pinned, setPinned] = useState<ChartSelection>(null),
    [preview, setPreview] = useState<ChartSelection>(null),
    [reading, setReading] = useState<NatalReading | null>(null),
    [aiBusy, setAiBusy] = useState(false),
    [aiStatus, setAiStatus] = useState("");
  const input = useRef<Record<string, unknown> | null>(null),
    controller = useRef<AbortController | null>(null),
    formController = useRef<AbortController | null>(null),
    revision = useRef(0),
    results = useRef<HTMLElement>(null);
  useEffect(
    () => () => {
      controller.current?.abort();
      formController.current?.abort();
    },
    [],
  );
  const position = (n: number) =>
    `${c.signs[Math.floor(n / 30)]} ${(n % 30).toFixed(2)}°`;
  async function openOrbit(current: NatalChart, submitted: Record<string, unknown>) {
    const rev = revision.current;
    setOpening(true);
    setOrbitError(false);
    try {
      const { buildOrbitData } = await import("@/lib/celestial/orbit-data");
      if (rev === revision.current) {
        setOrbit(buildOrbitData(current, parseNatalInput(submitted, place.city).input));
      }
    } catch {
      if (rev === revision.current) setOrbitError(true);
    } finally {
      if (rev === revision.current) setOpening(false);
    }
  }
  function resetResult() {
    controller.current?.abort();
    formController.current?.abort();
    revision.current++;
    input.current = null;
    setDemo(true);
    setChart(demo);
    setSelected("Sun");
    setAspect(0);
    setPinned(null);
    setPreview(null);
    setOrbit(null);
    setOrbitError(false);
    setOpening(false);
    setReading(null);
    setAiBusy(false);
    setAiStatus("");
    setBusy(false);
    setError("");
    setInvalidField(null);
  }
  const city = place.manual ? "custom" : place.city?.id;
  function invalidateChart() {
    if (busy || !isDemo) resetResult();
    else if (error) {
      setError("");
      setInvalidField(null);
    }
  }
  async function calculate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    resetResult();
    trackToolEvent("tool_start", "astrology");
    const fields = readBirthFields(data);
    if (!fields.ok) {
      setInvalidField(fields.field);
      setError(fields.reason === "unsupported-year"
        ? astrologyFeedback(fields.reason, locale)
        : fieldCopy[locale][fields.field]);
      trackToolEvent("tool_error", "astrology", fields.reason, fields.field);
      const control = e.currentTarget.elements.namedItem(fields.field);
      if (control instanceof HTMLElement) control.focus();
      return;
    }
    const payload = {
      birthDate: fields.birthDate,
      birthTime: fields.birthTime,
      cityId: city,
      ...(city === "custom" ? {
        latitude: Number(data.get("latitude")),
        longitude: Number(data.get("longitude")),
        timezone: data.get("timezone"),
      } : {}),
      locale,
    };
    const abort = new AbortController();
    formController.current = abort;
    setBusy(true);
    let next: NatalChart;
    try {
      next = await requestChart(payload, abort.signal);
    } catch (error) {
      if (abort.signal.aborted) return;
      const reason = error instanceof AstrologyRequestError ? error.reason : "client";
      setError(astrologyFeedback(reason, locale));
      trackToolEvent("tool_error", "astrology", reason);
      return;
    } finally {
      if (!abort.signal.aborted) setBusy(false);
    }
    if (abort.signal.aborted) return;
    setChart(next);
    setDemo(false);
    input.current = payload;
    trackToolEvent("tool_success", "astrology", undefined, fields.kind);
    try {
      results.current?.scrollIntoView({ behavior: enterOrbit ? "instant" : "smooth", block: "start" });
    } catch { /* Scrolling is optional on older mobile browsers. */ }
    if (enterOrbit) void openOrbit(next, payload);
  }
  async function interpret() {
    if (!input.current) return;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    const rev = revision.current;
    setAiBusy(true);
    setAiStatus("");
    try {
      const result = await requestInterpretation(input.current, abort.signal);
      if (!abort.signal.aborted && rev === revision.current) setReading(result);
    } catch (error) {
      if (abort.signal.aborted || rev !== revision.current) return;
      setAiStatus(error instanceof AstrologyRequestError && error.reason === "limited" ? "limited" : "unavailable");
      trackToolEvent("tool_fallback", "astrology");
    } finally {
      if (!abort.signal.aborted && rev === revision.current) setAiBusy(false);
    }
  }
  const p = chart.placements.find((p) => p.body === selected)!,
    pi = chart.placements.indexOf(p),
    a = chart.aspects[aspect];
  const planetName = (body: string) =>
    c.planetNames[chart.placements.findIndex((p) => p.body === body)];
  const wheelTarget = preview || pinned;
  const wheelPlanet = wheelTarget?.kind === "planet" ? chart.placements.find(p => p.body === wheelTarget.body) : undefined;
  const wheelAspect = wheelTarget?.kind === "aspect" ? chart.aspects[wheelTarget.index] : undefined;
  function selectWheel(target: ChartSelection, toggle = true) {
    setPreview(null);
    setPinned(toggle && JSON.stringify(target) === JSON.stringify(pinned) ? null : target);
    if (target?.kind === "planet") { setSelected(target.body); setTab("planets"); }
    if (target?.kind === "aspect") { setAspect(target.index); setTab("aspects"); }
  }
  return (
    <>
      <div className="cel-astro-layout" id="create">
        <div className="cel-form-rail">
          <form
            className="cel-form"
            data-analytics-form="astrology"
            onSubmit={calculate}
            onChange={event => {
              // The editable fields also handle clicks on a suggestion.
              if ((event.target as HTMLElement).getAttribute("role") !== "combobox") invalidateChart();
            }}
          >
            <div className="cel-form-icon">
              <Orbit size={26} />
            </div>
            <h2>{c.formTitle}</h2>
            <div className="cel-field-pair cel-birth-fields">
              <label>
                {c.date}
                <input
                  type="date"
                  ref={birthDate}
                  name="date"
                  placeholder="2000-03-20"
                  aria-invalid={invalidField === "date" || undefined}
                  aria-describedby={invalidField === "date" ? "cel-birth-error" : undefined}
                  required
                  min="1800-01-01"
                  max="2100-12-31"
                />
              </label>
              <BirthClock label={c.time} locale={locale} invalid={invalidField === "time"} />
            </div>
            {invalidField && <p className="cel-error cel-birth-error" role="alert" id="cel-birth-error">{error}</p>}
            <label>
              {c.city}
              <BirthCityInput
                locale={locale}
                label={c.city}
                value={place}
                customLabel={c.custom}
                onChange={value => {
                  invalidateChart();
                  setPlace(value);
                  if (!value.manual) setZone("");
                }}
              />
            </label>
            {city === "custom" && (
              <div className="cel-custom-location">
                <div className="cel-field-pair">
                  <label>
                    {c.latitude}
                    <input
                      name="latitude"
                      type="number"
                      step="any"
                      min="-89.9"
                      max="89.9"
                      required
                    />
                  </label>
                  <label>
                    {c.longitude}
                    <input
                      name="longitude"
                      type="number"
                      step="any"
                      min="-180"
                      max="180"
                      required
                    />
                  </label>
                </div>
                <label>
                  {c.timezone}
                  <BirthTimeZoneInput
                    locale={locale}
                    label={c.timezone}
                    name="timezone"
                    value={zone}
                    onChange={value => { invalidateChart(); setZone(value); }}
                    placeholder={locale === "zh" ? "Asia/Shanghai" : locale === "zh-TW" ? "Asia/Taipei" : locale === "ru" ? "Europe/Moscow" : "Europe/London"}
                  />
                </label>
                <p className="cel-small cel-muted">{c.timezoneHelp}</p>
              </div>
            )}
            <p className="cel-small cel-muted">{c.exactTime}</p>
            <button className="cel-button" disabled={busy}>
              {busy ? c.loading : enterOrbit ? orbitText.create : c.calculate}
              <ArrowUpRight size={18} />
            </button>
            {error && !invalidField && (
              <p role="alert" className="cel-error">
                {error}
              </p>
            )}
            <p className="cel-small cel-muted">{c.privacy}</p>
          </form>
          {isDemo && <OrbitEntry locale={locale} compact />}
        </div>
        <section ref={results} className="cel-chart-stage" aria-busy={busy}>
          <div className="cel-stage-label">
            <span className="cel-status-dot" />
            {isDemo ? c.example : c.result}
          </div>
          {!isDemo && (
            <button type="button" className="cel-orbit-open" disabled={busy || opening}
              onClick={() => input.current && openOrbit(chart, input.current)}>
              <Orbit size={18} /> {opening ? c.loading : orbitText.open} <ArrowUpRight size={16} />
            </button>
          )}
          {orbitError && <p className="cel-orbit-error" role="alert">{c.error}</p>}
          {orbit && <ChartDialog data={orbit} names={c.planetNames} signs={c.signs} locale={locale}
            onDismiss={() => setOrbit(null)}
            onInspect={body => {
              selectWheel({kind:"planet", body}, false);
              setOrbit(null);
              requestAnimationFrame(() => results.current?.querySelector(".cel-wheel-inspector")?.scrollIntoView({ block:"center" }));
            }} />}
          <ChartWheel
            chart={chart}
            copy={c}
            selection={wheelTarget}
            pinned={pinned}
            onSelect={selectWheel}
            onPreview={setPreview}
          />
          <div className="cel-wheel-legend" aria-label={c.aspects}>
            <span><i style={{ background: "#507fa9" }} />{c.aspectNames.trine} / {c.aspectNames.sextile}</span>
            <span><i style={{ background: "#b96373" }} />{c.aspectNames.square} / {c.aspectNames.opposition}</span>
            <span><i style={{ background: "#ae8545" }} />{c.aspectNames.conjunction}</span>
          </div>
          <div className="cel-wheel-inspector">
            <div className="cel-wheel-inspector-head">
              <p className="cel-kicker">{preview ? c.wheelPreview : pinned ? c.wheelPinned : c.wheelExplore}</p>
              {wheelTarget && <button className="cel-button-text" onClick={() => selectWheel(null)}>{c.wheelClear} ×</button>}
            </div>
            {wheelPlanet ? <>
              <h3>{planetSymbols[wheelPlanet.body]} {planetName(wheelPlanet.body)} · {position(wheelPlanet.longitude)} · {c.house} {wheelPlanet.house}</h3>
              <p>{c.planetRoles[chart.placements.indexOf(wheelPlanet)]} {c.signStyles[Math.floor(wheelPlanet.longitude / 30)]}</p>
              <div className="cel-wheel-relations">{chart.aspects.map((item, i) => item.bodies.includes(wheelPlanet.body) &&
                <button key={i} onClick={() => selectWheel({kind:"aspect", index:i}, false)}>{item.bodies.map(planetName).join(" · ")} · {c.aspectNames[item.type]}</button>)}</div>
            </> : wheelAspect ? <>
              <h3>{wheelAspect.bodies.map(planetName).join(" · ")} · {c.aspectNames[wheelAspect.type]}</h3>
              <p>{c.aspectMeanings[wheelAspect.type]}</p>
              <small>{c.orb} {wheelAspect.orb.toFixed(2)}° · {c.aspectHint}</small>
            </> : <p>{c.wheelHelp}</p>}
          </div>
          <div className="cel-big-three">
            {[
              [c.sun, chart.placements[0].longitude, "☉"],
              [c.moon, chart.placements[1].longitude, "☽"],
              [c.rising, chart.ascendant, "↗"],
            ].map(([label, lon, symbol]) => (
              <div key={label}>
                <span>
                  {symbol} {label}
                </span>
                <strong>{c.signs[Math.floor(Number(lon) / 30)]}</strong>
                <small>{(Number(lon) % 30).toFixed(2)}°</small>
              </div>
            ))}
          </div>
          <p className="cel-chart-guide">
            <a href={sectionHref("/journal/sun-moon-rising-signs-explained", locale)}>
              <span>{chartGuideLabels[locale]}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </p>
        </section>
      </div>
      {!isDemo && <YearReviewLink locale={locale} source="astrology" />}

      <section className="cel-chart-detail">
        <div className="cel-tabs" role="tablist" aria-label={c.astrology}>
          {["planets", "houses", "aspects"].map((t) => (
            <button
              role="tab"
              id={`tab-${t}`}
              aria-controls="chart-panel"
              aria-selected={tab === t}
              key={t}
              onClick={() => { setTab(t); setPreview(null); setPinned(t === "planets" ? {kind:"planet",body:selected} : t === "aspects" && a ? {kind:"aspect",index:aspect} : null); }}
            >
              {c[t as "planets"]}
            </button>
          ))}
        </div>
        <div
          id="chart-panel"
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          className="cel-detail-layout"
        >
          <div className="cel-detail-list">
            {tab === "planets" &&
              chart.placements.map((p, i) => (
                <button
                  key={p.body}
                  onClick={() => selectWheel({kind:"planet",body:p.body}, false)}
                  className={p.body === selected ? "is-active" : ""}
                >
                  <span className="cel-glyph">{planetSymbols[p.body]}</span>
                  <strong>{c.planetNames[i]}</strong>
                  <span>
                    {signSymbols[Math.floor(p.longitude / 30)]}{" "}
                    {position(p.longitude)}
                  </span>
                  <small>
                    {c.house} {p.house}
                    {p.retrograde ? " · R" : ""}
                  </small>
                </button>
              ))}
            {tab === "houses" &&
              chart.houses.map((lon, i) => (
                <button
                  key={i}
                  onClick={() => setHouse(i)}
                  className={i === house ? "is-active" : ""}
                >
                  <span className="cel-glyph">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <strong>{c.houseNames[i]}</strong>
                  <span>{c.signs[Math.floor(lon / 30)]}</span>
                </button>
              ))}
            {tab === "aspects" &&
              (chart.aspects.length ? (
                chart.aspects.map((a, i) => (
                  <button
                    key={i}
                    onClick={() => selectWheel({kind:"aspect",index:i}, false)}
                    className={i === aspect ? "is-active" : ""}
                  >
                    <span className="cel-glyph">
                      {planetSymbols[a.bodies[0]]}
                    </span>
                    <strong>
                      {planetName(a.bodies[0])} · {planetName(a.bodies[1])}
                    </strong>
                    <span>{c.aspectNames[a.type]}</span>
                    <small>{a.orb.toFixed(2)}°</small>
                  </button>
                ))
              ) : (
                <p>{c.noAspects}</p>
              ))}
          </div>
          <aside className="cel-detail-story">
            {tab === "planets" && (
              <>
                <span className="cel-story-symbol">
                  {planetSymbols[p.body]}
                </span>
                <p className="cel-kicker">
                  {c.planetNames[pi]} · {c.house} {p.house}
                </p>
                <h2>{c.signs[Math.floor(p.longitude / 30)]}</h2>
                <p>{c.planetRoles[pi]}</p>
                <p>{c.signStyles[Math.floor(p.longitude / 30)]}</p>
                <div className="cel-story-note">
                  {c.houseNames[p.house - 1]}
                  <br />
                  {p.retrograde ? c.retrograde : c.direct} ·{" "}
                  {p.degreeInSign.toFixed(2)}°
                </div>
              </>
            )}
            {tab === "houses" && (
              <>
                <span className="cel-story-symbol">
                  {signSymbols[Math.floor(chart.houses[house] / 30)]}
                </span>
                <p className="cel-kicker">
                  {c.house} {house + 1}
                </p>
                <h2>{c.houseNames[house]}</h2>
                <p>{c.signs[Math.floor(chart.houses[house] / 30)]} · 0°</p>
                <p>{c.houseHint}</p>
                <div className="cel-story-note">
                  {chart.placements
                    .filter((p) => p.house === house + 1)
                    .map((p) => planetName(p.body))
                    .join(" · ") || "—"}
                </div>
              </>
            )}
            {tab === "aspects" && a && (
              <>
                <span className="cel-story-symbol">
                  {planetSymbols[a.bodies[0]]} {planetSymbols[a.bodies[1]]}
                </span>
                <p className="cel-kicker">
                  {c.orb} · {a.orb.toFixed(2)}°
                </p>
                <h2>{c.aspectNames[a.type]}</h2>
                <p>
                  {planetName(a.bodies[0])} · {planetName(a.bodies[1])}
                </p>
                <p>{c.aspectMeanings[a.type]}</p>
                <div className="cel-story-note">{c.aspectHint}</div>
              </>
            )}
          </aside>
        </div>
      </section>
      <section className="cel-elements">
        <div>
          <p className="cel-kicker">FIRE · EARTH · AIR · WATER</p>
          <h2>{c.elementTitle}</h2>
        </div>
        <div className="cel-element-bars">
          {chart.elements.map((v, i) => (
            <div key={i}>
              <span>{c.elements[i]}</span>
              <i
                style={
                  {
                    "--element-color": [
                      "#c77865",
                      "#769981",
                      "#8c84b6",
                      "#659fae",
                    ][i],
                  } as React.CSSProperties
                }
              >
                <b style={{ width: `${v * 10}%` }} />
              </i>
              <strong>{v}/10</strong>
            </div>
          ))}
        </div>
        <div className="cel-mc">
          <Sparkles size={20} />
          <span>
            {c.mc}
            <strong>{position(chart.midheaven)}</strong>
          </span>
        </div>
      </section>
      {!isDemo && <>
        <SaveCelestialRecord key={chart.utc + chart.latitude + chart.longitude} snapshot={{version:1,kind:"astrology",locale,chart,reading}} disabled={busy||aiBusy}/>
      </>}
      {!isDemo && (
        <NatalReadingPanel
          key={chart.utc + chart.latitude + chart.longitude}
          chart={chart}
          locale={locale}
          copy={c}
          reading={reading}
          busy={aiBusy}
          status={aiStatus}
          onRead={interpret}
          disabled={busy}
        />
      )}
    </>
  );
}
