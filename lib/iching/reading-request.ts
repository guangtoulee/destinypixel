import { castManualLines, type CastResult } from "./cast";
import type { ReportLocale } from "@/lib/report-i18n";

export const QUESTION_MAX = 200;
export type ReadingRequest = {
  lines: number[];
  method: CastResult["method"];
  beijingTime: string;
  question: string;
  locale: ReportLocale;
};
export function normalizeQuestion(question: string) {
  return question.normalize("NFC").trim().replace(/\s+/gu, " ");
}

export function parseReadingInput(value: unknown): ReadingRequest | null {
  if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).length !== 5) return null;
  const { lines, method, beijingTime, question, locale } = value as Partial<ReadingRequest>;
  if (!Array.isArray(lines) || !["coins","manual","numbers","time"].includes(method ?? "") ||
      !method || !locale || !["zh","zh-TW","en","ru"].includes(locale) ||
      typeof question !== "string" || question.length > QUESTION_MAX || !normalizeQuestion(question) ||
      /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(question) ||
      typeof beijingTime !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(beijingTime)) return null;
  try { castManualLines(lines); } catch { return null; }
  return { lines, method, beijingTime, question: normalizeQuestion(question), locale };
}

// The two SSE hops use one JSON data line per event. Never forward raw provider frames.
export async function* readData(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let tail = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      tail += decoder.decode(value, { stream: !done });
      const rows = tail.split("\n");
      tail = done ? "" : rows.pop()!;
      if (tail.length > 65536) throw new Error("Invalid stream");
      for (const row of rows) {
        if (row.startsWith("data:")) yield row.slice(5).trim();
      }
      if (done) return;
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
