import { replayCopy } from "./copy";
import test from "node:test";
import assert from "node:assert/strict";
import { resolveCity } from "@/lib/geo/cities";
import { replay2026, focusMonths } from "./model";
import { memoryPrompts, monthlySignals, validatedSignals, type Marks } from "./signals";
import { readLetters } from "./letters";
import { annualCalendar } from "@/lib/year2027/model";

const example = {
  locale: "en",
  name: "",
  gender: "female",
  city: resolveCity("Shanghai")!,
  birthDate: "1990-05-15",
  birthTime: "12:15",
} as const;
test("2026 solar boundaries, independent axes and bounded monthly comparisons", () => {
  const { months } = replay2026(example);
  assert.equal(months.length, 12);
  assert.equal(months[0].segments[0].year, "乙巳");
  const spring = months[1].segments.find((s) => s.year === "丙午");
  assert.ok(spring);
  assert.equal(new Date(Date.parse(spring.from) + 28800000).toISOString().slice(0, 10), "2026-02-04");
  assert.equal(months[11].segments.at(-1)?.year, "丙午");
  assert.equal(annualCalendar(2027)[0].month, 1);
  assert.ok(
    months.every(
      (m) =>
        m.values.length === 3 &&
        m.values.every((n) => Number.isFinite(n) && Math.abs(n) <= 3) &&
        m.signs.length === 2,
    ),
  );
  assert.notDeepEqual(
    months.map((m) => m.values),
    replay2026({ ...example, birthDate: "1987-03-07" }).months.map((m) => m.values),
  );
  assert.throws(() => replay2026({ ...example, birthDate: "2027-01-02" }));
});
test("unknown birth time ignores supplied hour and contributes no precise aspects", () => {
  const a = replay2026({ ...example, unknownTime: true, birthTime: "" });
  assert.deepEqual(a, replay2026({ ...example, unknownTime: true, birthTime: "15:42" }));
  assert.equal(a.birth.pillars.hour, undefined);
  assert.equal(a.birth.utc, undefined);
  assert.ok(a.months.every((m) => !m.aspects.length));
});
test("do not invent peaks in a flat year, distinguish the change from the level", () => {
  const points = (v: number[]) =>
    v.map((n, i) => ({ month: i + 1, values: [n, n, 0] as Marks, aspects: [], signs: [], segments: [] }));
  assert.equal(focusMonths(points([0, 0.5, -0.1]), 0).flat, true);
  assert.deepEqual(focusMonths(points([-2, -1, 2, 2.5]), 0), {
    easier: 3,
    tighter: 0,
    pivot: 2,
    turn: 1,
    flat: false,
  });
});
test("DeepSeek payload constrained to 12 sets of labels, missing and duplicated notes rejected", () => {
  const cues = monthlySignals(replay2026(example).months.map((m) => m.values));
  assert.deepEqual(validatedSignals(cues), cues);
  assert.equal(validatedSignals([...cues.slice(0, 11), ["birthDate", "even", "even", "up"]]), null);
  assert.equal(validatedSignals(cues.slice(0, 11)), null);
  assert.ok(!JSON.stringify(cues).includes(example.birthDate));
  const rows = cues.map((_, i) => "When you look back, what do you remember about month " + i + "?");
  assert.deepEqual(readLetters(rows), rows);
  assert.throws(() => readLetters(rows.map(() => rows[0])));
  assert.throws(() => readLetters(rows.slice(1)));
  assert.throws(() => readLetters(["the result is guaranteed?", ...rows.slice(1)]));
});

test("even a flat chart has 12 different memories for every theme and language", () => {
  for (const locale of ["zh", "zh-TW", "en"] as const) {
    const c = replayCopy(locale);
    c.prompts.forEach((lines, k) => {
      for (const values of [
        Array(12).fill(0),
        Array(12).fill(1),
        Array(12).fill(-1),
        [0, 1, 0, 1, 0, 1, 0, 1, -1, -1, 1, 0],
      ]) {
        const prompts = memoryPrompts(values, lines, c.further[k]);
        assert.equal(new Set(prompts).size, 12);
        assert.ok(prompts.every(Boolean));
      }
    });
  }
});
