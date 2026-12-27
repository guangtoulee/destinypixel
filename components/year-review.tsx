"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, ArrowUp, LockKeyhole, BookOpen, RotateCcw } from "lucide-react";
import { SiteHeaderV2 } from "@/components/v2/site-chrome";
import { BirthCityInput } from "@/components/birth-city-input";
import { sectionHref } from "@/lib/locale-links";
import type { PlaceValue } from "@/lib/geo/place-search";
import type { ReplayCopy } from "@/lib/replay/copy";
import type { Replay } from "@/lib/replay/model";
import { ReviewSignin } from "./review-signin";
import { annualReading, localReadings } from "@/lib/replay/reading";
import { band, monthlySignals } from "@/lib/replay/signals";
import { replayLocales, type ReplayLocale } from "@/lib/replay/paths";
import s from "./year-review.module.css";

type Props = { c: ReplayCopy; locale: ReplayLocale };
type Result = { chart: Replay; focus: ReturnType<typeof import("@/lib/replay/model").focusMonths>[] };

function Orbits() {
  return (
    <svg viewBox="0 0 480 360" className={s.orbits} aria-hidden="true" fill="none">
      <defs>
        <radialGradient id="warm">
          <stop stopColor="#ffdd9a" stopOpacity=".27" />
          <stop offset="1" stopColor="#ffc579" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="moon" x1="0" y1="0" x2=".7" y2="1">
          <stop stopColor="#fff8da" />
          <stop offset="1" stopColor="#d8a369" />
        </linearGradient>
      </defs>
      <circle cx="240" cy="180" r="165" fill="url(#warm)" />
      <g stroke="#f1c385" strokeWidth=".7">
        {[102, 136, 144, 164].map((r) => (
          <circle key={r} cx="240" cy="180" r={r} opacity={r === 144 ? 0.55 : 0.25} />
        ))}
        {Array.from({ length: 72 }, (_, i) => (
          <path
            key={i}
            d={i % 6 ? "M240 44v4" : "M240 36v20"}
            transform={"rotate(" + i * 5 + " 240 180)"}
            opacity={i % 6 ? 0.45 : 1}
          />
        ))}
        <ellipse cx="240" cy="180" rx="224" ry="65" transform="rotate(-28 240 180)" opacity=".7" />
        <circle cx="240" cy="180" r="71" strokeDasharray="1 4" />
      </g>
      <path d="M264 125a60 60 0 1 0 31 79a54 54 0 0 1-31-79" fill="url(#moon)" />
      <g fill="#fff1bd">
        <path d="M267 145q0 24 18 24q-18 0-18 24q0-24-18-24q18 0 18-24" />
        <circle cx="392" cy="57" r="4" />
        <circle cx="132" cy="275" r="3" />
        <circle cx="112" cy="116" r="1.8" />
      </g>
    </svg>
  );
}

export function YearReview({ c, locale }: Props) {
  const [date, setDate] = useState(""),
    [time, setTime] = useState("");
  const [unknown, setUnknown] = useState(false),
    [place, setPlace] = useState<PlaceValue>({ text: "" });
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>();
  const top = useRef<HTMLDivElement>(null);
  function move() {
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true });
      top.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }
  async function calculate(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!place.city) {
      setError(c.select);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { replay2026, focusMonths } = await import("@/lib/replay/model");
      const chart = replay2026({
        name: "",
        gender: "female",
        locale,
        birthDate: date,
        birthTime: unknown ? "" : time,
        unknownTime: unknown,
        city: place.city,
      });
      setResult({ chart, focus: c.axes.map((_, i) => focusMonths(chart.months, i)) });
      move();
    } catch (e) {
      const { birthTimeErrorMessage, BirthTimeValidationError } = await import("@/lib/engines/time");
      setError((e instanceof BirthTimeValidationError && birthTimeErrorMessage(e.code, locale)) || c.invalid);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className={s.page} lang={locale === "zh" ? "zh-CN" : locale} data-server-localized>
      <div className={s.sky}>
        <SiteHeaderV2 locale={locale} locales={replayLocales} basePath="/2026" tone="night" />
        {!result && (
          <section className={s.hero}>
            <div>
              <div className={s.kicker}>DESTINYPIXEL &nbsp; / &nbsp; 01 — 12</div>
              <div className={s.year}>2026</div>
              <h1>{c.heading}</h1>
              <p>{c.intro}</p>
              <p>{c.lead}</p>
            </div>
            <Orbits />
          </section>
        )}
      </div>
      <div ref={top} tabIndex={-1} className={s.content}>
        {result ? (
          <Review
            c={c}
            locale={locale}
            result={result}
            reset={() => {
              setResult(undefined);
              setDate("");
              setTime("");
              setPlace({ text: "" });
              setUnknown(false);
              window.scrollTo(0, 0);
            }}
          />
        ) : (
          <form className={s.form} onSubmit={calculate} autoComplete="off">
            <h2>{c.form}</h2>
            <fieldset disabled={busy}>
              <label>
                {c.date}
                <input
                  required
                  type="date"
                  value={date}
                  min="1900-01-01"
                  max="2025-12-31"
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              <label>
                {c.time}
                <input
                  type="time"
                  disabled={unknown}
                  value={unknown ? "" : time}
                  required={!unknown}
                  onChange={(e) => setTime(e.target.value)}
                />
              </label>
              <label className={s.checkbox}>
                <input type="checkbox" checked={unknown} onChange={(e) => setUnknown(e.target.checked)} />
                {c.unknown}
              </label>
              <div className={s.city}>
                <span>{c.city}</span>
                <BirthCityInput locale={locale} value={place} onChange={setPlace} label={c.city} />
              </div>
            </fieldset>
            <p className={s.muted}>
              {unknown ? c.limited : c.full} {c.privacy}
            </p>
            {error && (
              <p role="alert" className={s.error}>
                {error}
              </p>
            )}
            <button type="submit" className={s.primary} disabled={busy}>
              {busy ? c.loading : c.go}
              <ArrowRight size={18} />
            </button>
          </form>
        )}
        <div className={s.bottom}>
          <a href={sectionHref("/2027", locale)}>
            {c.beyond} <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </main>
  );
}

const colors = ["#a56524", "#35756d", "#a04f65"];
const level = (n: number) => ({ tight: 0, even: 1, open: 2 })[band(n)];

function Review({ c, locale, result, reset }: Props & { result: Result; reset: () => void }) {
  const { months, birth, unknown } = result.chart;
  const [active, setActive] = useState(0),
    [index, pick] = useState(result.focus[0].flat ? 0 : result.focus[0].tighter);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [notes, setNotes] = useState<string[]>([]),
    [status, setStatus] = useState<"idle" | "loading" | "error" | "ready">("idle");
  const english = locale === "en";
  const [signedIn, setSignedIn] = useState<boolean>();
  const [showSignin, setShowSignin] = useState(false);
  const overview = annualReading(c.text, c.months, result.focus, months);
  const readings = localReadings(c.text, months);
  const summary = useRef<HTMLElement>(null);
  const cards = useRef<Array<HTMLElement | null>>([]);
  function jump(i: number) {
    pick(i);
    const target = cards.current[i];
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  }
  useEffect(() => {
    let current = true;
    const check = async () => {
      try {
        const response = await fetch("/api/2026", { cache: "no-store", signal: AbortSignal.timeout(7500) });
        const data = response.ok ? await response.json() : null;
        if (current) setSignedIn(data?.signedIn === true);
      } catch {
        if (current) setSignedIn(false);
      }
    };
    void check();
    window.addEventListener("focus", check);
    return () => {
      current = false;
      window.removeEventListener("focus", check);
    };
  }, []);
  const name = (n: string) => c.terms[n] || n;
  const x = (i: number) => 12 + i * 52,
    y = (v: number) => 88 - v * 23;
  const score = (i: number, k: number) => months[i].values[k];
  const label = (i: number, k: number) => c.ends[k][level(score(i, k))];
  function choose(k: number) {
    setActive(k);
    if (!result.focus[k].flat) pick(result.focus[k].tighter);
  }
  async function generate(authenticated = false) {
    if (status === "loading" || status === "ready") return;
    if (!authenticated && !signedIn) {
      setShowSignin(true);
      return;
    }
    setStatus("loading");
    try {
      const response = await fetch("/api/2026", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, months: monthlySignals(months.map((m) => m.values)) }),
        signal: AbortSignal.timeout(50000),
      });
      if (response.status === 401) {
        setSignedIn(false);
        setStatus("idle");
        setShowSignin(true);
        return;
      }
      if (!response.ok) throw Error();
      const data = await response.json();
      if (!Array.isArray(data.months) || data.months.length !== 12) throw Error();
      setNotes(data.months);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }
  return (
    <>
      <div className={s.top}>
        <h1>2026 · {c.plot}</h1>
        <button onClick={reset}>
          <RotateCcw size={14} />
          {c.new}
        </button>
      </div>
      <section ref={summary} tabIndex={-1} className={"transit-overview-card " + s.overview} aria-label={c.overview}>
        <div className={s.summary}>
          <div className="transit-overview-card__head">
            <span>{c.context}</span>
            <h2>{c.overview}</h2>
          </div>
          {overview.map((line, k) => (
            <p key={k}>{line}</p>
          ))}
        </div>
        <div className={s.graph}>
          <div className={s.tabs}>
            {c.axes.map((axis, k) => (
              <button key={axis} aria-pressed={active === k} onClick={() => choose(k)}>
                <i style={{ background: colors[k] }} />
                {axis}
              </button>
            ))}
          </div>
          <svg className={s.plot} viewBox="0 0 596 176" preserveAspectRatio="none" aria-hidden="true">
            {[19, 53.5, 88, 122.5, 157].map((v) => (
              <path
                key={v}
                d={"M12 " + v + "h572"}
                stroke="#6b6458"
                opacity={v === 88 ? 0.24 : 0.1}
                strokeDasharray={v === 88 ? "4 4" : ""}
              />
            ))}
            <path d={"M" + x(index) + " 6V170"} stroke={colors[active]} opacity=".6" />
            {[0, 1, 2]
              .filter((k) => k !== active)
              .concat(active)
              .map((k) => (
                <g key={k} opacity={active === k ? 1 : 0.35}>
                  <polyline
                    points={months.map((m, i) => x(i) + "," + y(m.values[k])).join(" ")}
                    strokeWidth={active === k ? 3 : 1.5}
                    vectorEffect="non-scaling-stroke"
                    stroke={colors[k]}
                    fill="none"
                    strokeLinejoin="round"
                  />
                  {months.map((m, i) => (
                    <circle
                      key={i}
                      cx={x(i)}
                      cy={y(m.values[k])}
                      r={index === i ? 7 : 3.8}
                      fill={colors[k]}
                      stroke="#fffdf9"
                      strokeWidth="1.5"
                    />
                  ))}
                </g>
              ))}
            {months.map((_, i) => (
              <rect key={i} x={x(i) - 26} y="0" width="52" height="176" fill="transparent" onClick={() => jump(i)} />
            ))}
          </svg>
          <div className={s.months}>
            {months.map((m, i) => (
              <button
                key={i}
                aria-label={c.names[i] + " · " + c.axes[active] + " · " + label(i, active)}
                aria-pressed={index === i}
                onClick={() => jump(i)}
              >
                {m.month}
              </button>
            ))}
          </div>
          <p>{c.help}</p>
        </div>
      </section>
      <div className={s.ai} aria-live="polite">
        {status === "ready" ? (
          <strong>{notes.every(Boolean) ? c.aiDone : c.aiPartial}</strong>
        ) : (
          <>
            <div>
              <h3>{c.aiTitle}</h3>
              <p>{c.aiHelp}</p>
              {status === "error" && <p role="alert">{c.aiFailed}</p>}
            </div>
            <button
              className={s.primary}
              onClick={() => void generate()}
              disabled={status === "loading" || signedIn === undefined}
            >
              {signedIn ? <BookOpen size={16} /> : <LockKeyhole size={16} />}
              {status === "loading" ? c.aiWait : signedIn ? c.ai : c.signIn}
            </button>
          </>
        )}
      </div>
      {showSignin && (
        <ReviewSignin
          locale={locale}
          onClose={() => setShowSignin(false)}
          onAuthenticated={() => {
            setSignedIn(true);
            void generate(true);
          }}
        />
      )}
      <div className={s.byMonth}>
        <h2>{c.timeline}</h2>
        <details className={s.details}>
          <summary>{c.why}</summary>
          <p>{c.method}</p>
          <p>{c.sky}</p>
        </details>
      </div>
      <div className={"monthly-timing-grid " + s.timeline}>
        {months.map((month, i) => {
          const last = month.segments.at(-1)!;
          const beginning = new Date(Date.parse(last.from) + 8 * 3600000);
          const termDate = english
            ? beginning.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
            : beginning.getUTCDate() + "日";
          return (
            <article
              key={i}
              className={"season-card monthly-timing-card " + s.chapter}
              ref={(el) => {
                cards.current[i] = el;
              }}
              tabIndex={-1}
              data-month={i + 1}
              aria-label={c.names[i]}
            >
              <span className="monthly-index" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <header>
                <div className="monthly-card-head">
                  <h3>
                    {c.months[i]}
                    {last.term && (
                      <span>
                        {english ? last.termEn : last.term + " · " + last.month}{" "}
                        {english ? " · " + termDate : "（" + termDate + c.after + "）"}
                      </span>
                    )}
                  </h3>
                </div>
                <button
                  aria-label={c.jump}
                  onClick={() => {
                    summary.current?.focus({ preventScroll: true });
                    summary.current?.scrollIntoView();
                  }}
                >
                  <ArrowUp size={16} />
                  {c.jump}
                </button>
              </header>
              <div className={s.levels}>
                {c.axes.map((axis, k) => (
                  <span key={axis}>
                    <i style={{ background: colors[k] }} />
                    {axis} {label(i, k)}
                  </span>
                ))}
              </div>
              <p className={s.story}>{readings[i]}</p>
              {notes[i] && (
                <p className={s.interpretation}>
                  <small>DeepSeek</small>
                  {notes[i]}
                </p>
              )}
              <div className={s.tools}>
                <details className={s.details}>
                  <summary>{c.basis}</summary>
                  <p>{unknown ? c.limited : c.full}</p>
                  <h3>{c.season}</h3>
                  {month.segments.map((seg) => (
                    <p key={seg.from}>
                      {new Date(Date.parse(seg.from) + 8 * 3600000).toISOString().slice(5, 10)} · {seg.year} /{" "}
                      {seg.month} {english ? seg.godEn : name(seg.god || "")}
                    </p>
                  ))}
                  <h3>{c.natal}</h3>
                  <p>{birth.sun ? (english ? birth.sun.sign : name(birth.sun.signCn)) : c.none}</p>
                  <h3>{c.transit}</h3>
                  {month.signs.map((p) => (
                    <p key={p.body}>{english ? p.body + " · " + p.sign : p.bodyCn + " · " + name(p.signCn)}</p>
                  ))}
                  {!unknown && (
                    <>
                      <h3>{c.angles}</h3>
                      <p>
                        {month.aspects.length
                          ? month.aspects
                              .map((a) =>
                                english ? a : a.replace(/Sun|Venus|Mars|Jupiter|Saturn/g, (k) => c.terms[k]),
                              )
                              .join(" · ")
                          : c.empty}
                      </p>
                    </>
                  )}
                </details>

                <details className={s.details}>
                  <summary>{answers[i] === undefined ? c.compare : c.answers[answers[i]]}</summary>
                  <div className={s.judge}>
                    {c.answers.map((answer, v) => (
                      <button
                        key={answer}
                        aria-pressed={answers[i] === v}
                        onClick={() =>
                          setAnswers((prev) => {
                            const next = { ...prev };
                            if (next[i] === v) delete next[i];
                            else next[i] = v;
                            return next;
                          })
                        }
                      >
                        {answer}
                      </button>
                    ))}
                  </div>
                  <p>
                    {c.read} {Object.keys(answers).length}/12 · {c.memory}
                  </p>
                </details>
              </div>
            </article>
          );
        })}
      </div>
      <p className={s.muted}>{c.limits}</p>
    </>
  );
}
