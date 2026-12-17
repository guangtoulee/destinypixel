"use client";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { ArrowRight, Heart, Loader2, Sparkles } from "lucide-react";
import type { PlaceValue } from "@/lib/geo/place-search";
import { BirthCityInput } from "./birth-city-input";
import { getPillarImagePath } from "@/lib/archetype-assets";
import type { ReportLocale } from "@/lib/report-i18n";
import type { CompatibilityPanelCopy } from "@/lib/compatibility/panel-copy";
import type { CompatibilityResult, PersonInput } from "@/lib/compatibility/model";
import type { PairReading } from "@/lib/compatibility/ai";
import { destinySupportHref } from "@/lib/support-contact";
import { takeBirthDate } from "@/lib/birth-date-handoff";
import { takeCompatibilityHandoff } from "@/lib/compatibility/handoff";
import CompatibilityBazi from "./compatibility-bazi";
import CompatibilityOrbits from "./compatibility-orbits";
import CompatibilityKeepsake from "./compatibility-keepsake";
import { CompatibilityRequestError, requestCompatibilityCalculation } from "@/lib/compatibility/request";
import { readingDeadline } from "@/lib/reading-request";
import { trackToolEvent } from "@/lib/analytics";
import styles from "./compatibility.module.css";

export default function CompatibilityExperience({ locale, copy: c }: { locale: ReportLocale; copy: CompatibilityPanelCopy }) {
  const t = c.timing;
  const prefix = useId();
  const [places, setPlaces] = useState<PlaceValue[]>([{ text: "" }, { text: "" }]);
  const [unknown, setUnknown] = useState([false, false]);
  const [result, setResult] = useState<CompatibilityResult | null>(null);
  const [reading, setReading] = useState<PairReading | null>(null);
  const [busy, setBusy] = useState(false);
  const [aiState, setAiState] = useState<"idle" | "loading" | "ready" | "unavailable">("idle");
  const [error, setError] = useState("");
  const requestRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const latest = useRef(0);
  const submitting = useRef(false);
  const [today, setToday] = useState("2100-12-31");
  useEffect(() => {
    // Read a one-use handoff only after the form has mounted, including in Strict Mode.
    const hydrate = requestAnimationFrame(() => {
      setToday(new Date().toISOString().slice(0, 10));
      let storage: Storage;
      try { storage = window.sessionStorage; } catch { return; }
      const pairHandoff = takeCompatibilityHandoff(storage);
      if (pairHandoff) {
        setUnknown([pairHandoff.unknown0, pairHandoff.unknown1]);
        if (formRef.current) {
          const d0 = formRef.current.elements.namedItem("date0") as HTMLInputElement | null;
          const d1 = formRef.current.elements.namedItem("date1") as HTMLInputElement | null;
          if (d0 && pairHandoff.date0) d0.value = pairHandoff.date0;
          if (d1 && pairHandoff.date1) d1.value = pairHandoff.date1;
        }
      } else {
        const singleBirth = takeBirthDate(storage);
        if (singleBirth && formRef.current) {
          const d0 = formRef.current.elements.namedItem("date0") as HTMLInputElement | null;
          if (d0) d0.value = singleBirth;
        }
      }
    });
    return () => {
      cancelAnimationFrame(hydrate);
      requestRef.current?.abort();
    };
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    trackToolEvent("form_submit", "compatibility");
    requestRef.current?.abort();
    const controller = new AbortController(); requestRef.current = controller;
    const revision = ++latest.current;
    const data = new FormData(event.currentTarget);
    const people = [0, 1].map(i => ({ birthDate: String(data.get(`date${i}`) || ""), birthTime: unknown[i] ? "" : String(data.get(`time${i}`) || ""), timeKnown: !unknown[i], cityId: places[i].city?.id ?? "" })) as [PersonInput, PersonInput];
    const payload = { people, locale, consent: data.get("consent") === "on" };
    setBusy(true); setError(""); setResult(null); setReading(null); setAiState("idle");
    trackToolEvent("tool_start", "compatibility");
    try {
      const calculated = await requestCompatibilityCalculation(payload, controller.signal);
      if (latest.current !== revision || controller.signal.aborted) return;
      setResult(calculated); submitting.current = false; setBusy(false); setAiState("loading");
      trackToolEvent("tool_success", "compatibility");
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      const request = readingDeadline(controller.signal, 55_000);
      try {
        const aiResponse = await fetch("/api/compatibility", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, mode: "interpret" }), signal: request.signal });
        const ai = await aiResponse.json();
        if (latest.current !== revision || controller.signal.aborted) return;
        if (aiResponse.ok && ai.status === "ready" && ai.reading) { setReading(ai.reading); setAiState("ready"); }
        else { setAiState("unavailable"); trackToolEvent("tool_fallback", "compatibility"); }
      } catch {
        if (latest.current === revision && !controller.signal.aborted) {
          setAiState("unavailable"); trackToolEvent("tool_fallback", "compatibility");
        }
      } finally {
        request.dispose();
      }
    } catch (e) {
      if (latest.current === revision && !controller.signal.aborted) {
        trackToolEvent("tool_error", "compatibility");
        setError(e instanceof CompatibilityRequestError && e.code === "limited" ? c.limit
          : e instanceof CompatibilityRequestError && e.code === "invalid" ? e.detail || c.invalid : c.failed);
      }
    } finally { if (latest.current === revision) { submitting.current = false; setBusy(false); } }
  }
  function reset() { ++latest.current; requestRef.current?.abort(); submitting.current = false; setResult(null); setReading(null); setAiState("idle"); setBusy(false); formRef.current?.scrollIntoView({ behavior: "smooth" }); }
  const b = c.elementsCopy;
  const sign = (p: { sign: string; signCn: string }) => c.signLabels[p.sign] ?? p.sign;
  const element = (name: string) => c.elements[name as keyof typeof c.elements] || name;
  return <>
    <form id="compare" method="post" ref={formRef} onSubmit={submit} className={styles.form} aria-busy={busy}>
      <div className={styles.formTitle}><span className={styles.eyebrow}>{c.badge}</span><h2>{c.cta}</h2></div>
      <div className={styles.peopleFields}>
        {c.people.map((name, i) => {
          const timeId = `${prefix}-time-${i}`;
          return (
            <fieldset key={i} disabled={busy}>
              <legend><span>{i === 0 ? "01" : "02"}</span>{name}</legend>
              <label>
                {c.date}
                <input name={`date${i}`} type="date" required min="1800-01-01" max={today} />
              </label>
              <label>
                {c.city}
                <BirthCityInput
                  name={`city${i}`}
                  locale={locale}
                  label={`${name} · ${c.city}`}
                  value={places[i]}
                  onChange={value => setPlaces(old => old.map((place, n) => n === i ? value : place))}
                />
              </label>
              <div className={styles.timeHeading}>
                <label htmlFor={timeId}>{c.time}</label>
                <label className={styles.timeChoice}>
                  <input
                    type="checkbox" checked={unknown[i]} aria-controls={timeId}
                    onChange={event => {
                      const checked = event.currentTarget.checked;
                      setUnknown(previous => previous.map((value, n) => n === i ? checked : value));
                    }}
                  />
                  {t.unknown}
                </label>
              </div>
              <input
                id={timeId} name={`time${i}`} type="time" required={!unknown[i]}
                hidden={unknown[i]} disabled={unknown[i]} aria-label={`${name} · ${c.time}`}
              />
            </fieldset>
          );
        })}
      </div>
      <p className={styles.timeNote}>{c.timeNote} <a href={destinySupportHref}>{c.contact}</a></p>
      <label className={styles.consent}><input name="consent" type="checkbox" required disabled={busy} /><span>{c.consent}</span></label>
      <button className={styles.button} disabled={busy} type="submit">{busy ? <Loader2 className={styles.spin} size={18} /> : <Heart size={18} />}{busy ? c.loading : c.submit}<ArrowRight size={18} /></button>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <p className={styles.privacy}>{c.privacy} <a href={`/privacy?locale=${locale.startsWith("zh") ? "zh" : "en"}`}>{c.privacyLink}</a></p>
    </form>
    {result && <section ref={resultRef} className={styles.results} aria-labelledby="connection-result">
      <CompatibilityOrbits result={result} locale={locale} copy={c}>
        <CompatibilityKeepsake result={result} reading={reading} locale={locale} copy={c} />
      </CompatibilityOrbits>
      <aside className={styles.dataNotice}><strong>{result.mode === "date-only" ? t.dateOnly : t.full}</strong>{result.mode === "date-only" && <p>{t.basis}</p>}</aside><div className={styles.animalHeading}><span className={styles.eyebrow}>{b.character}</span><h2>{b.heading}</h2><p>{b.intro}</p></div>
      <div className={styles.animalPair}>{result.people.map((p, i) => <article key={i}>
        <header><span className={styles.personTag}>{c.people[i]}</span><span>{p.pillars.day} · {element(p.dayElement)}</span></header>
        <div className={styles.animalIdentity}><Image src={getPillarImagePath(p.pillars.day)} alt={p.animal.name} width={180} height={240} sizes="(max-width:760px) 125px, 155px" /><div><span className={styles.animalNo}>0{i + 1}</span><h3>{p.animal.name}</h3><p>{p.animal.headline}</p><span className={styles.animalSky}>{p.timeKnown === false ? t.datePortrait : <>{c.bodies.Sun} · {sign(p.planets.find(x => x.body === "Sun")!)}</>}</span></div></div>
        <div className={styles.animalStory}><h4>{b.personality}</h4><p>{p.animal.personality}</p><h4><Heart size={14} />{b.love}</h4><p>{p.animal.love}</p></div>
        <details className={styles.animalPillars}><summary>{c.bazi}</summary><dl className={styles.pillars}>{Object.values(p.pillars).map((v, n) => <div key={n}><dt>{c.pillars[n]}</dt><dd>{v ?? (n === 3 ? t.omitted : t.boundary)}</dd></div>)}</dl></details>
      </article>)}</div>
      <CompatibilityBazi result={result} copy={c} />
      <section className={styles.aiPanel} aria-labelledby="pair-ai-title"><span className={styles.eyebrow}><Sparkles size={15} />{c.aiReady}</span><h2 id="pair-ai-title">{c.aiTitle}</h2><p role="status" className={styles.aiStatus}>{aiState === "loading" ? c.aiLoading : aiState === "unavailable" ? c.aiFallback : c.notDiagnosis}</p>{reading && <div className={styles.aiGrid}>{(["animalStory", "elementStory", "attraction", "friction", "practice", "question"] as const).map((key, i) => <article key={key}><span>0{i + 1}</span><h3>{[b.animalAI, b.elementAI, ...c.aiSections][i]}</h3><p>{reading[key]}</p></article>)}</div>}</section>
      {result.mode === "date-only" ? <section className={styles.skyWindow}><h2>{t.skyTitle}</h2><p>{t.skyNote}</p><div className={styles.skyPeople}>{result.people.map((p, i) => <article key={i}><h3>{c.people[i]}</h3><p>{p.timeKnown === false ? t.sampled : t.exact}</p><dl>{(p.dateSky || p.planets.map(x => ({ body: x.body, signs: [x] }))).map(row => <div key={row.body}><dt>{c.bodies[row.body as keyof typeof c.bodies]}</dt><dd>{row.signs.map(sign).join(" / ")}</dd></div>)}</dl></article>)}</div></section> : <><h2 className={styles.compareTitle}>{b.sky}</h2><div className={styles.comparisons}>{result.dimensions.map((d, i) => { const body = ["Sun", "Mercury", "Venus", "Moon"][i]; return <article key={d.id}><header><h3>{c.dimensions[i]}</h3><span>{c.tones[d.tone]}</span></header><div className={styles.compareColumns}>{result.people.map((p, n) => { const placement = p.planets.find(x => x.body === body)!; return <div key={n}><span className={styles.personTag}>{c.people[n]}</span><h4>{c.bodies[body as keyof typeof c.bodies]} · {sign(placement)}</h4><p>{c.traits[placement.element][i]}</p></div>; })}</div><p className={styles.action}><Heart size={16} />{c.actions[i]}</p></article>; })}</div>
      </>}<div className={styles.resultActions}><button type="button" onClick={reset}>{c.reset}</button><a href={`/?locale=${locale}#report`}>{c.more}<ArrowRight size={16} /></a></div>
    </section>}
  </>;
}
