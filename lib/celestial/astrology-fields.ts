import { Temporal } from "@js-temporal/polyfill";
import type { AstrologyInputKind } from "./astrology-errors";

// Only the form accepts browser-specific spellings. The API and the engine
// still require an unambiguous local date and a whole minute.
function ascii(value: string) {
  return value.trim().replace(/[０-９：．－／]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
}

function calendarDate(value: string) {
  const text = ascii(value);
  const parts = /^(\d{4})([-/.])(\d{1,2})\2(\d{1,2})$/.exec(text)
    ?? /^(\d{4})(年)(\d{1,2})月(\d{1,2})日$/.exec(text);
  if (!parts || parts[1] === "0000") return null;
  try {
    return Temporal.PlainDate.from({
      year: Number(parts[1]), month: Number(parts[3]), day: Number(parts[4]),
    }, { overflow: "reject" }).toString();
  } catch {
    return null;
  }
}

function clockTime(value: string) {
  // A decimal-looking dot is only a separator in H.mm, never a fraction
  // of an hour. Reject conflicting periods, offsets and nonzero seconds.
  const match = /^(?:(上午|下午|am|pm)\s*)?(\d{1,2})\s*([:.])\s*(\d{2})(:00(?:\.0{1,3})?)?(?:\s*(am|pm))?$/i.exec(ascii(value));
  if (!match) return null;
  const [, prefix, hh, separator, mm, seconds, suffix] = match;
  if ((prefix && suffix) || (separator === "." && seconds) || Number(mm) > 59) return null;
  let hour = Number(hh);
  const period = (prefix || suffix)?.toLowerCase();
  if (period) {
    if (hour === 0 || hour > 12) return null;
    hour = (hour % 12) + (period === "下午" || period === "pm" ? 12 : 0);
  } else if (hour > 23) return null;
  const time = String(hour).padStart(2, "0") + ":" + mm;
  const kind: AstrologyInputKind | undefined =
    period ? "meridiem" : separator === "." ? "dot" :
    /[０-９：]/.test(value) ? "fullwidth" : hh.length === 1 ? "short_hour" : undefined;
  return { time, kind };
}

type BirthFields =
  | { ok: false; field: "date" | "time"; reason: "invalid-date-time" | "unsupported-year" }
  | { ok: true; birthDate: string; birthTime: string; kind?: AstrologyInputKind };

export function readBirthFields(form: FormData): BirthFields {
  const date = form.get("date");
  const birthDate = typeof date === "string" && calendarDate(date);
  if (!birthDate) return { ok: false, field: "date", reason: "invalid-date-time" };
  if (birthDate < "1800-01-01" || birthDate > "2100-12-31") {
    return { ok: false, field: "date", reason: "unsupported-year" };
  }

  const time = form.has("hour") ? `${form.get("hour")}:${form.get("minute")}` : form.get("time");
  const clock = typeof time === "string" && clockTime(time);
  if (!clock) return { ok: false, field: "time", reason: "invalid-date-time" };
  return {
    ok: true, birthDate, birthTime: clock.time,
    kind: clock.kind ?? (date !== birthDate ? "local_date" : undefined),
  };
}
