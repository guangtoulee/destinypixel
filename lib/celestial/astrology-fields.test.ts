import test from "node:test";
import assert from "node:assert/strict";
import { readBirthFields } from "./astrology-fields";
import { parseNatalInput } from "./astrology";
import { BirthTimeValidationError, resolveBirthInstant } from "../engines/time";

function form(date: string, clock: string | [string, string]) {
  const data = new FormData();
  data.set("date", date);
  if (typeof clock === "string") data.set("time", clock);
  else {
    data.set("hour", clock[0]);
    data.set("minute", clock[1]);
  }
  return readBirthFields(data);
}

test("clock and calendar spellings from text-mode controls normalize to the same local minute", () => {
  for (const [date, time, expected, kind] of [
    ["2024-3-2", "08:30", "08:30", "local_date"],
    ["2024-03-02", " 8:30 ", "08:30", "short_hour"],
    ["2024/3/2", "08：30", "08:30", "fullwidth"],
    ["２０２４年３月２日", "０８：３０", "08:30", "fullwidth"],
    ["2024.03.02", "8.30", "08:30", "dot"],
    ["2024-03-02", "下午 8：30", "20:30", "meridiem"],
    ["2024-03-02", "8:30 pm", "20:30", "meridiem"],
    ["2024-03-02", "上午12:00", "00:00", "meridiem"],
    ["2024-03-02", "12:00 PM", "12:00", "meridiem"],
    ["2024-03-02", "23:59:00.000", "23:59", undefined],
  ] as const) {
    assert.deepEqual(form(date, time), { ok: true, birthDate: "2024-03-02", birthTime: expected, kind });
  }
});

test("split clock preserves midnight and rejects missing selections", () => {
  for (const [h,m] of [["00", "00"], ["12","00"], ["23","59"]]) {
    assert.deepEqual(form("2000-02-29", [h, m]), { ok: true, birthDate: "2000-02-29", birthTime: h + ":" + m, kind: undefined });
  }
  for (const pair of [["00",""],["","00"],["24","00"],["02","60"]] as [string, string][]) {
    assert.deepEqual(form("2024-03-02", pair), { ok: false, field: "time", reason: "invalid-date-time" });
  }
});

test("never guess ambiguous dates, change the day, round seconds or infer a time zone", () => {
  for (const date of ["", "3/2/2024", "2023-02-29", "1900-02-29", "0000-01-01", "2024-2/3", "2024-13-01", "2024-06-31"]) {
    assert.deepEqual(form(date, "08:30"), { ok: false, field: "date", reason: "invalid-date-time" });
  }
  for (const date of ["1799-12-31", "2101-01-01"]) {
    assert.deepEqual(form(date, "08:30"), { ok: false, field: "date", reason: "unsupported-year" });
  }
  for (const clock of ["", "8.3", "8:3", "24:00", "08:60", "08:30:01", "08:30:00.001", "08:30Z", "8:30 UTC+8", "下午 13:00", "00:00 am", "am 8:30 PM"]) {
    assert.deepEqual(form("2024-03-02", clock), { ok: false, field: "time", reason: "invalid-date-time" });
  }
});

test("the normalized form still goes through the engine's local clock change checks", () => {
  for (const [date, time, code] of [
    ["2024-3-10","2:30","nonexistent-local-time"], ["2024-11-3","1.30","ambiguous-local-time"],
  ]) {
    const fields = form(date, time);
    assert.ok(fields.ok);
    const { input } = parseNatalInput({
      birthDate: fields.birthDate, birthTime: fields.birthTime,
      cityId: "custom", latitude: 40.7, longitude: -74, timezone: "America/New_York",
    });
    assert.throws(() => resolveBirthInstant(input), (e) => e instanceof BirthTimeValidationError && e.code === code);
  }
});
