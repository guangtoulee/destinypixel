"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { castBeijingTime } from "@/lib/iching/cast";
import { resolveFocus, type FocusLibrary } from "@/lib/iching/focus";
import { buildNajia } from "@/lib/iching/najia";
import { mayConcernSafety, readingCopy } from "@/lib/iching/reading-copy";
import { QUESTION_MAX, readData } from "@/lib/iching/reading-request";
import { forgetReading, readingInput, rememberReading, type ReadingCast } from "@/lib/iching/reading-session";
import { RecordAuthDialog } from "./celestial/record-auth-dialog";
import { NajiaDetails, readingOutlook } from "./iching-najia";
import styles from "./iching-reading.module.css";

type Props = {
  library: FocusLibrary;
  question: string;
  setQuestion: (value: string) => void;
  saved: ReadingCast;
  hasSession: boolean;
  dailyLimit: number;
};
type Quota = { limit: number; remaining: number };
const endpoint = "/api/liuyao/interpret";

async function checkSession(signal: AbortSignal): Promise<Quota | null> {
  const res = await fetch(endpoint, { cache: "no-store", signal, referrerPolicy: "no-referrer" });
  if (!res.ok) throw new Error("Session unavailable");
  const data = await res.json();
  return data.signedIn ? { limit: data.limit, remaining: data.remaining } : null;
}

function DeepReading({ saved, question, library, dailyLimit, quota, onQuota, askQuestion, editing }:
  Pick<Props,"saved" | "question" | "library" | "dailyLimit"> & {
    quota: Quota | null;
    onQuota: (q: Quota | null) => void;
    askQuestion: () => void;
    editing: boolean;
  }) {
  const { locale } = library;
  const c = readingCopy[locale];
  const [showLogin, setShowLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [cached, setCached] = useState(false);
  const request = useRef<AbortController | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      request.current?.abort();
    };
  }, []);

  function signIn() {
    onQuota(null);
    rememberReading(saved, question, locale);
    setShowLogin(true);
  }

  async function begin(authenticated = false) {
    if (!alive.current || request.current) return;
    if (!question.trim()) return askQuestion();
    const controller = new AbortController();
    request.current = controller;
    const signal = controller.signal;
    setError("");
    setLoading(true);
    setText("");
    setCached(false);
    try {
      if (!authenticated && !quota) {
        const session = await checkSession(signal);
        if (signal.aborted) return;
        if (!session) return signIn();
        onQuota(session);
      }
      const response = await fetch(endpoint, {
        method: "POST", cache: "no-store", signal, referrerPolicy: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
        body: JSON.stringify(readingInput(saved, question, locale)),
      });
      if (signal.aborted) return;
      if (response.status === 401) return signIn();
      if (!response.ok || !response.body) {
        const info = await response.json();
        if (signal.aborted) return;
        if (typeof info.remaining === "number") onQuota({ limit: info.limit, remaining: info.remaining });
        setError(info.code === "limited" ? c.limited : response.status === 409 ? c.busy : c.failed);
        return;
      }
      for await (const frame of readData(response.body)) {
        if (signal.aborted) return;
        const event = JSON.parse(frame);
        if (event.type === "delta" && typeof event.text === "string") {
          setText(old => old + event.text);
          continue;
        }
        if (typeof event.remaining === "number") onQuota({ limit: event.limit, remaining: event.remaining });
        if (event.type === "done") {
          setCached(event.cached === true);
          return;
        }
        break;
      }
      throw new Error("Incomplete response");
    } catch {
      if (!signal.aborted) {
        setText("");
        setError(c.failed);
      }
    } finally {
      request.current = null;
      if (!signal.aborted) setLoading(false);
    }
  }

  const status = loading ? (text ? c.writing : c.thinking) : cached ? c.hit : error;
  return (
    <div className={styles.deep} data-iching-deep="">
      <div className={styles.action}>
        {text ? <h3>{c.read}</h3> :
          <button type="button" disabled={loading || editing} onClick={() => void begin()}>
            {loading && <LoaderCircle size={17} className={styles.spin} aria-hidden />}
            {error ? c.again : c.action}
            {!loading && <ArrowRight size={17} aria-hidden />}
          </button>}
        <span>
          {quota ? c.balance.replace("{x}", String(quota.remaining)).replace("{n}", String(quota.limit))
            : c.login.replace("{n}", String(dailyLimit))}
          {quota && <small>{c.refresh}</small>}
        </span>
      </div>
      {status && <p role="status" className={styles.status}>{status}</p>}
      {text ? <div className={styles.answer} aria-busy={loading}>
        {text.split(/\r?\n/).map((line, i) => {
          const clean = line.trim().replace(/\*\*/g, "");
          if (!clean || /^#{1,3}$/.test(clean)) return null;
          return /^#{1,3}\s/.test(clean) ? <h4 key={i}>{clean.replace(/^#{1,3}\s+/, "")}</h4> : <p key={i}>{clean}</p>;
        })}
      </div> : <p className={styles.explain}>{c.explain}</p>}
      <p className={styles.note}>{c.privacy}</p>
      {showLogin && createPortal(
        <RecordAuthDialog open locale={locale} saving={false} intro={{title:c.sign, note:c.signNote}}
          onClose={() => { forgetReading(); setShowLogin(false); }} onAuthenticated={() => begin(true)} />,
        document.body)}
    </div>
  );
}

export function IChingReading({ library, question, setQuestion, saved, dailyLimit, hasSession }: Props) {
  const { locale } = library;
  const { cast } = saved;
  const c = readingCopy[locale];
  const input = useRef<HTMLTextAreaElement>(null);
  const [missing, setMissing] = useState(false);
  const [corrected, setCorrected] = useState(saved.corrected ? saved.beijingTime : "");
  const [edit, setEdit] = useState<string | null>(null);
  const [badTime, setBadTime] = useState(false);
  const [quota, setQuota] = useState<Quota | null>(null);
  const hydration = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!hasSession) return;
    const controller = new AbortController();
    hydration.current = controller;
    checkSession(controller.signal).then(q => {
      if (!controller.signal.aborted) setQuota(q);
    }).catch(() => { /* The explicit action retries the session check. */ });
    return () => controller.abort();
  }, [hasSession]);

  const beijingTime = corrected || saved.beijingTime;
  const chart = useMemo(() => buildNajia(cast, beijingTime), [cast, beijingTime]);
  const focus = useMemo(() => resolveFocus(cast, library), [cast, library]);

  function updateClock() {
    try {
      const time = castBeijingTime(edit ?? "").calendar.solarDateTime;
      setCorrected(time);
      setEdit(null);
    } catch {
      setBadTime(true);
    }
  }

  return (
    <section className={styles.paper} data-iching-reading="" aria-label={c.overview}>
      <div className={styles.top}>
        <h3>{c.overview}</h3>
        <label htmlFor="iching-followup">{c.question}</label>
        <span>{question.length}/{QUESTION_MAX}</span>
      </div>
      <textarea id="iching-followup" ref={input} placeholder={c.input} rows={2}
        maxLength={QUESTION_MAX} value={question} aria-invalid={missing && !question.trim()}
        onChange={event => { setMissing(false); setQuestion(event.target.value); }} />
      {missing && !question.trim() && <p className={styles.warn} role="alert">{c.check}</p>}
      {mayConcernSafety(question) && <p className={styles.warn}>{c.caution}</p>}
      <p className={styles.rule}>{focus.rule}</p>
      <div className={styles.focus}>
        {focus.passages.map((passage,i) => (
          <div className={styles.passage} key={i}>
            <div className={styles.legend}>
              <span aria-hidden className={styles.seal}>
                {[...cast[passage.source].bitsBottomUp].reverse().map((bit, j) =>
                  <i key={j} data-lit={6 - j === passage.position} data-split={!bit} />)}
              </span>
              <h4><small>{i === 0 ? c.primary : c.secondary}</small>{passage.name} · {passage.label}</h4>
            </div>
            <blockquote lang="zh">{passage.classical}</blockquote>
            <p>{passage.plain}</p>
          </div>
        ))}
      </div>
      <div className={styles.outlook}>
        <strong>{c.outlook}</strong>
        <p>{readingOutlook(chart, locale)}</p>
      </div>
      <div className={styles.clock}>
        <span>{c.clock}</span>
        {edit === null ? <>
          <time dateTime={beijingTime + "+08:00"}>{beijingTime.slice(0,16).replace("T"," ")}</time>
          {saved.method === "manual" && <button type="button" onClick={() => {
            setEdit(beijingTime.slice(0,16)); setBadTime(false);
          }}>{c.edit}</button>}
        </> : <>
          <input type="datetime-local" aria-label={c.clock} value={edit} aria-invalid={badTime}
            min="1900-01-01T00:00" max="2100-12-31T23:59"
            onChange={event => { setEdit(event.target.value); setBadTime(false); }} />
          <button type="button" onClick={updateClock}>{c.apply}</button>
          <button type="button" onClick={() => setEdit(null)}>{c.cancel}</button>
          {badTime && <p role="alert">{c.badTime}</p>}
        </>}
      </div>
      {!corrected && saved.method === "manual" && <p className={styles.note}>{saved.shared ? c.shared : c.timeHint}</p>}
      {saved.method === "numbers" && <p className={styles.note}>{c.counts}</p>}
      <NajiaDetails chart={chart} locale={locale} />
      <DeepReading key={JSON.stringify([locale,beijingTime,question])} saved={{ ...saved, beijingTime, shared: saved.shared && !corrected, corrected: !!corrected }}
        library={library} question={question} dailyLimit={dailyLimit} editing={edit !== null}
        quota={quota} onQuota={q => { hydration.current?.abort(); setQuota(q); }}
        askQuestion={() => { setMissing(true); input.current?.focus(); }} />
    </section>
  );
}
