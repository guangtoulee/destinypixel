"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Feather, RotateCcw } from "lucide-react";
import { SiteHeaderV2 } from "@/components/v2/site-chrome";
import { BirthCityInput } from "@/components/birth-city-input";
import { sectionHref } from "@/lib/locale-links";
import type { PlaceValue } from "@/lib/geo/place-search";
import type { ReplayCopy } from "@/lib/replay/copy";
import type { Replay } from "@/lib/replay/model";
import { band, memoryPrompts, monthlySignals } from "@/lib/replay/signals";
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
      top.current?.scrollIntoView({ block: "start" });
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

const colors = ["#ffce89", "#97cadd", "#dfa0ad"];
const level = (n: number) => ({ tight: 0, even: 1, open: 2 })[band(n)];

function Review({ c, locale, result, reset }: Props & { result: Result; reset: () => void }) {
  const { months, birth, unknown } = result.chart;
  const [active, setActive] = useState(0),
    [index, pick] = useState(result.focus[0].flat ? 0 : result.focus[0].tighter);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [notes, setNotes] = useState<string[]>([]),
    [status, setStatus] = useState<"idle" | "loading" | "error" | "ready">("idle");
  const focus = result.focus[active],
    month = months[index],
    english = locale === "en";
  const name = (n: string) => c.terms[n] || n;
  const x = (i: number) => 12 + i * 52,
    y = (v: number) => 88 - v * 23;
  const score = (i: number, k: number) => months[i].values[k];
  const label = (i: number, k: number) => c.ends[k][level(score(i, k))];
  function choose(k: number) {
    setActive(k);
    if (!result.focus[k].flat) pick(result.focus[k].tighter);
  }
  async function generate() {
    if (status === "loading" || status === "ready") return;
    setStatus("loading");
    try {
      const response = await fetch("/api/2026", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, months: monthlySignals(months.map((m) => m.values)) }),
        signal: AbortSignal.timeout(50000),
      });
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
      <section className={s.graph} aria-label={c.plot}>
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
              stroke="#ffffff"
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
                    stroke="#172b3a"
                    strokeWidth="1.5"
                  />
                ))}
              </g>
            ))}
          {months.map((_, i) => (
            <rect key={i} x={x(i) - 26} y="0" width="52" height="176" fill="transparent" onClick={() => pick(i)} />
          ))}
        </svg>
        <div className={s.months}>
          {months.map((m, i) => (
            <button
              key={i}
              aria-label={c.names[i] + " · " + c.axes[active] + " · " + label(i, active)}
              aria-pressed={index === i}
              onClick={() => pick(i)}
            >
              {m.month}
            </button>
          ))}
        </div>
        {focus.flat ? (
          <p>{c.flat}</p>
        ) : (
          <div className={s.stats}>
            {(
              [
                [focus.tighter, c.dip],
                [focus.easier, c.peak],
                ...(focus.turn ? [[focus.pivot, focus.turn > 0 ? c.up : c.down] as const] : []),
              ] as const
            ).map(([i, title]) => (
              <button key={title} onClick={() => pick(i)}>
                <span>{title}</span>
                <strong>
                  {i === focus.pivot && title !== c.dip && title !== c.peak ? c.months[i - 1] + " → " : ""}
                  {c.months[i]}
                </strong>
              </button>
            ))}
          </div>
        )}
        <p>{c.help}</p>
      </section>
      <div className={s.columns}>
        <article className={s.letter}>
          <header>
            <button disabled={index === 0} onClick={() => pick(index - 1)} aria-label={c.back}>
              <ChevronLeft />
            </button>
            <h2 aria-live="polite">{c.names[index]}</h2>
            <button disabled={index === 11} onClick={() => pick(index + 1)} aria-label={c.next}>
              <ChevronRight />
            </button>
          </header>
          {notes[index] && (
            <div className={s.prose}>
              <span>
                <Feather size={16} /> {c.notes} · DeepSeek
              </span>
              <p>{notes[index]}</p>
            </div>
          )}
          {c.axes.map((axis, k) => (
            <section key={axis}>
              <h3>
                {axis} <small>{label(index, k)}</small>
              </h3>
              <p>
                {
                  memoryPrompts(
                    months.map((m) => m.values[k]),
                    c.prompts[k],
                    c.further[k],
                  )[index]
                }
              </p>
            </section>
          ))}
          <div className={s.judge}>
            <h3>
              {c.ask}{" "}
              <small>
                {c.read} {Object.keys(answers).length}/12
              </small>
            </h3>
            <div>
              {c.answers.map((answer, i) => (
                <button
                  key={answer}
                  aria-pressed={answers[index] === i}
                  onClick={() =>
                    setAnswers((prev) => {
                      const values = { ...prev };
                      if (values[index] === i) delete values[index];
                      else values[index] = i;
                      return values;
                    })
                  }
                >
                  {answer}
                </button>
              ))}
            </div>
            <p className={s.muted}>{c.memory}</p>
          </div>
        </article>
        <div className={s.ai} aria-live="polite">
          {status === "ready" ? (
            <strong>{notes.every(Boolean) ? c.aiDone : c.aiPartial}</strong>
          ) : (
            <button onClick={generate} className={s.primary} disabled={status === "loading"}>
              <Feather size={17} />
              {status === "loading" ? c.aiWait : c.ai}
            </button>
          )}
          {status === "error" && (
            <p role="alert" className={s.error}>
              {c.aiFailed}
            </p>
          )}
          <p className={s.muted}>{c.aiHelp}</p>
        </div>
        <aside>
          <details className={s.details}>
            <summary>
              {c.basis} · {c.months[index]}
            </summary>
            <p>{unknown ? c.limited : c.full}</p>
            <h3>{c.season}</h3>
            {month.segments.map((seg) => (
              <p key={seg.from}>
                {new Date(Date.parse(seg.from) + 8 * 3600000).toISOString().slice(5, 10)} · {seg.year} / {seg.month}{" "}
                {english ? seg.godEn : name(seg.god || "")}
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
                        .map((a) => (english ? a : a.replace(/Sun|Venus|Mars|Jupiter|Saturn/g, (k) => c.terms[k])))
                        .join(" · ")
                    : c.empty}
                </p>
              </>
            )}
          </details>
          <details className={s.details}>
            <summary>{c.why}</summary>
            <p>{c.method}</p>
            <p>{c.sky}</p>
          </details>
          <p className={s.muted}>{c.limits}</p>
        </aside>
      </div>
    </>
  );
}
