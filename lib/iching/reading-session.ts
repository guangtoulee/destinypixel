import { castBeijingTime, castCoinTosses, castManualLines, castNumbers, type CastResult, type CoinToss } from "./cast";
import { parseReadingInput, type ReadingRequest } from "./reading-request";
import type { ReportLocale } from "@/lib/report-i18n";

export type ReadingCast = {
  cast: CastResult;
  method: CastResult["method"];
  beijingTime: string;
  counts?: { a: string; b: string; hour: number };
  shared?: boolean;
  corrected?: boolean;
};

export function nowBeijing(ms = Date.now()) {
  return new Date(ms + 8 * 60 * 60 * 1000).toISOString().slice(0, 19);
}

// Number casts have an explicit hour branch but no civil date.
// Keep the current instant if it matches, otherwise use the branch midpoint today.
export function countClock(hour: number, at = nowBeijing()) {
  if (Math.floor((Number(at.slice(11, 13)) + 1) / 2) % 12 + 1 === hour) return at;
  return at.slice(0, 11) + String((hour - 1) * 2).padStart(2, "0") + ":00:00";
}

export function readingInput(saved: ReadingCast, question: string, locale: ReportLocale): ReadingRequest {
  return { question, locale, beijingTime: saved.beijingTime, method: saved.method,
    lines: saved.cast.lines.map(line => line.value) };
}

export const PENDING_READING = "dp:iching:signin:v1";

export function rememberReading(saved: ReadingCast, question: string, locale: ReportLocale) {
  try {
    sessionStorage.setItem(PENDING_READING, JSON.stringify({
      at: Date.now(), input: readingInput(saved, question, locale), counts: saved.counts,
      tosses: saved.cast.lines[0].coins ? saved.cast.lines.map(line => line.coins) : undefined,
      shared: saved.shared, corrected: saved.corrected,
    }));
  } catch {
    // Quota errors may leave the previous draft readable. Inline sign-in
    // can still use the current in-memory cast without restoring that draft.
    forgetReading();
  }
}

export function forgetReading() {
  try { sessionStorage.removeItem(PENDING_READING); } catch { /* Private mode. */ }
}

export function restoreReading(initial: readonly number[] | undefined, locale: ReportLocale) {
  try {
    const raw = sessionStorage.getItem(PENDING_READING);
    if (!raw) return;
    forgetReading();
    const entry = JSON.parse(raw);
    const input = parseReadingInput(entry.input);
    if (!Number.isSafeInteger(entry.at)) return;
    const age = Date.now() - entry.at;
    if (!input || input.locale !== locale || age < 0 || age > 1800000 ||
      (initial && initial.join() !== input.lines.join())) return;

    // Rebuild from primary values. Never trust chart fields from storage or shared URLs.
    const { beijingTime, method, lines } = input;
    const timed = castBeijingTime(beijingTime);
    let cast = castManualLines(lines);
    let counts: ReadingCast["counts"];
    if (method === "time") {
      cast = timed;
    } else if (method === "numbers") {
      const { a, b, hour } = entry.counts;
      if (typeof a !== "string" || typeof b !== "string" || !/^[1-9]\d*$/.test(a) ||
          !/^[1-9]\d*$/.test(b) || timed.calendar.hourBranch !== hour) return;
      cast = castNumbers({ upperNumber: Number(a), lowerNumber: Number(b), hourBranch: hour });
      counts = { a, b, hour };
    } else if (method === "coins" || entry.tosses) {
      cast = castCoinTosses(entry.tosses as CoinToss[]);
    }
    if (cast.lines.map(l => l.value).join() !== lines.join()) return;
    const saved: ReadingCast = { cast, method, beijingTime, counts, shared: entry.shared === true, corrected: method === "manual" && entry.corrected === true };
    return { saved, question: entry.input.question as string };
  } catch { return; }
}
