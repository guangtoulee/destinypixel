"use client";
import { useEffect, useRef, useState, useCallback, type FormEvent } from "react";
import { ArrowUpRight, ChevronDown, LoaderCircle, MoonStar, Sparkles } from "lucide-react";
import { trackToolEvent } from "@/lib/analytics";
import type { DreamCopy } from "@/lib/dreams/copy";
import type { DreamLocale, DreamSlug } from "@/lib/dreams/types";
import {
  dreamEmotions,
  dreamPeople,
  dreamColors,
  type DreamReading,
  type DreamQuota,
  type DreamRequest,
} from "@/lib/dreams/contract";
import { sectionHref } from "@/lib/locale-links";
import { dreamHref } from "@/lib/dreams/paths";
import styles from "./dreams.module.css";

type Props = {
  locale: DreamLocale;
  topic?: DreamSlug;
  c: DreamCopy["form"];
  tools: DreamCopy["tools"];
  disclaimer: string;
  traditional: string;
  modern: string;
  entries: { slug: DreamSlug; title: string }[];
};
const endpoint = "/api/dreams";
const groups = [
  ["emotions", "emotion", dreamEmotions],
  ["people", "who", dreamPeople],
  ["colors", "color", dreamColors],
] as const;

function reveal(element: HTMLElement | null) {
  element?.focus({ preventScroll: true });
  element?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    block: "center",
  });
}

export function ReadingForm({ locale, topic, c, entries, tools, disclaimer, traditional, modern }: Props) {
  const [quota, setQuota] = useState<DreamQuota>();
  const [reading, setReading] = useState<DreamReading>();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [length, setLength] = useState(0);
  const area = useRef<HTMLTextAreaElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const submitting = useRef(false);
  const requested = useRef(false);
  const sequence = useRef(0);
  const attempt = useRef<string | null>(null);
  const account = locale === "en" ? "/account" : "/account?locale=zh";

  const refresh = useCallback(async () => {
    if (submitting.current) return;
    requested.current = true;
    const serial = ++sequence.current;
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      if (!response.ok) throw new Error();
      const body: DreamQuota = await response.json();
      if (sequence.current === serial) {
        setQuota(body);
        setMessage("");
      }
    } catch {
      if (sequence.current === serial) {
        requested.current = false;
        setMessage(c.errors.UNAVAILABLE);
      }
    }
  }, [c.errors.UNAVAILABLE]);

  useEffect(() => {
    const input = area.current!;
    function fill(event: Event) {
      if (submitting.current) return;
      const text = (event as CustomEvent<string>).detail;
      const combined = [input.value.trim(), text.trim()].filter(Boolean).join("\n");
      if (combined.length <= 1500) {
        input.value = combined;
        setLength(combined.length);
        attempt.current = null;
      }
      reveal(input);
    }
    const preset = new URLSearchParams(window.location.search).get("prompt");
    if (preset && !input.value) {
      input.value = preset.slice(0, 1500);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    function onFocus() {
      if (requested.current) void refresh();
    }
    window.addEventListener("focus", onFocus);
    window.addEventListener("pageshow", onFocus);
    window.addEventListener("dream:prefill", fill);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("pageshow", onFocus);
      window.removeEventListener("dream:prefill", fill);
    };
  }, [refresh]);
  useEffect(() => {
    if (reading) reveal(result.current);
  }, [reading]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const data = new FormData(event.currentTarget);
    const dreamText = area.current!.value.trim();
    if (!dreamText) {
      setMessage(c.errors.INVALID_INPUT);
      area.current!.focus();
      return;
    }
    submitting.current = true;
    sequence.current++;
    requested.current = true;
    setPending(true);
    setMessage("");
    setReading(undefined);
    trackToolEvent("tool_start", "dreams");
    try {
      attempt.current ??= crypto.randomUUID();
      const body: DreamRequest = {
        locale,
        topic,
        dreamText,
        requestId: attempt.current,
        question: String(data.get("question") ?? "").trim(),
        emotions: data.getAll("emotions").map(String),
        people: data.getAll("people").map(String),
        colors: data.getAll("colors").map(String),
        isRecurring: data.has("recurring"),
      };
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
      });
      const json = await response.json();
      if (!response.ok) {
        trackToolEvent("tool_error", "dreams");
        if (json.code === "EXHAUSTED") {
          submitting.current = false;
          await refresh();
        } else {
          if (json.code === "DUPLICATE") attempt.current = null;
          setMessage(
            Object.hasOwn(c.errors, json.code)
              ? c.errors[json.code as keyof typeof c.errors]
              : c.errors.UNAVAILABLE,
          );
        }
        return;
      }
      setQuota({ member: json.member, remaining: json.remaining, limit: json.limit });
      setReading(json.reading);
      attempt.current = null;
      trackToolEvent("tool_success", "dreams");
    } catch {
      trackToolEvent("tool_error", "dreams");
      setMessage(c.errors.UNAVAILABLE);
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  const spent = quota?.remaining === 0;
  return (
    <section id="interpret" className={styles.formSection} aria-labelledby="ask-heading">
      <div className={styles.narrow}>
        <div className={styles.kicker}>
          <MoonStar size={17} />
          {c.label}
        </div>
        <h2 id="ask-heading">{c.title}</h2>
        <div className={styles.balance} aria-live="polite">
          <span>
            {spent
              ? quota.member
                ? c.exhaustedMember
                : c.exhaustedGuest
              : quota?.member
                ? c.member + " " + quota.remaining + " / " + quota.limit
                : c.guest}
          </span>
          {!quota?.member && (
            <>
              <a href={account} target="_blank" rel="noopener noreferrer">
                {c.signIn}
              </a>
              <a
                href={account + (locale === "en" ? "?" : "&") + "join=1"}
                target="_blank"
                rel="noopener noreferrer"
              >
                {c.join}
              </a>
            </>
          )}
          {(spent || message) && (
            <button type="button" disabled={pending} onClick={() => void refresh()}>
              {c.refresh}
            </button>
          )}
        </div>
        <form
          method="post"
          autoComplete="off"
          onSubmit={submit}
          onChange={() => {
            attempt.current = null;
          }}
          onReset={() => {
            setReading(undefined);
            setLength(0);
            setMessage("");
            attempt.current = null;
          }}
        >
          <fieldset disabled={pending} className={styles.fields}>
            <label htmlFor="dream-text">
              {c.text}
              <span>{length} / 1500</span>
            </label>
            <textarea
              spellCheck={false}
              id="dream-text"
              ref={area}
              required
              maxLength={1500}
              rows={4}
              placeholder={c.example}
              onInput={(e) => setLength(e.currentTarget.value.length)}
              onFocus={() => {
                if (!requested.current) void refresh();
              }}
            />
            <label htmlFor="dream-question">{c.question}</label>
            <textarea
              spellCheck={false}
              id="dream-question"
              name="question"
              rows={2}
              maxLength={300}
              placeholder={c.questionHint}
            />
            <details>
              <summary>
                {c.details}
                <ChevronDown size={18} />
              </summary>
              {groups.map(([name, key, values]) => (
                <fieldset key={key} className={styles.options}>
                  <legend>{c[key]}</legend>
                  {values.map((v) => (
                    <label key={v}>
                      <input type="checkbox" name={name} value={v} />
                      <span>{c.tags[v]}</span>
                    </label>
                  ))}
                </fieldset>
              ))}
              <label className={styles.recurring}>
                <input type="checkbox" name="recurring" />
                {c.recurring}
              </label>
            </details>
            <p className={styles.privacy}>{c.privacy}</p>
            {message && <p role="alert">{message}</p>}
            <div className={styles.buttons}>
              <button type="submit" disabled={spent || pending} className={styles.primary}>
                {pending ? (
                  <>
                    <LoaderCircle size={17} className={styles.spin} />
                    {c.busy}
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    {c.submit}
                  </>
                )}
              </button>
              {(length > 0 || reading) && <button type="reset">{c.reset}</button>}
            </div>
          </fieldset>
        </form>
        {reading && (
          <div ref={result} tabIndex={-1} className={styles.result} aria-live="polite">
            <h2>{c.result}</h2>
            <h3>{c.symbols}</h3>
            <ul>
              {reading.symbols.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <h3>{traditional}</h3>
            <p>{reading.traditional}</p>
            <h3>{modern}</h3>
            <p>{reading.reflection}</p>
            <h3>{c.questions}</h3>
            <ul>
              {reading.prompts.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <h3>{c.explore}</h3>
            {entries
              .filter((e) => e.slug !== topic && reading.related.includes(e.slug))
              .map((e) => (
                <a key={e.slug} href={dreamHref(locale, e.slug)}>
                  {e.title}
                  <ArrowUpRight size={15} />
                </a>
              ))}
            {reading.tools.map((tool) => (
              <a key={tool} href={sectionHref(tool, locale)}>
                {tools[tool]}
                <ArrowUpRight size={15} />
              </a>
            ))}
            <p className={styles.privacy}>{disclaimer}</p>
          </div>
        )}
      </div>
    </section>
  );
}
