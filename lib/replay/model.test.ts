import { replayCopy } from "./copy";
import test from "node:test";
import assert from "node:assert/strict";
import { resolveCity } from "@/lib/geo/cities";
import { replay2026, focusMonths } from "./model";
import { memoryPrompts, monthlySignals, validatedSignals, type Marks } from "./signals";
import { readLetters, letterCues, interpretYear } from "./letters";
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
  const keys = Object.keys(letterCues(cues));
  const rows = Object.fromEntries(
    keys.map((key, i) => [key, "When you look back, what do you remember about month " + i + "?"]),
  );
  assert.deepEqual(readLetters(Object.fromEntries(Object.entries(rows).reverse()), cues), Object.values(rows));
  assert.throws(() => readLetters(Object.fromEntries(keys.map((k) => [k, rows[keys[0]]])), cues));
  assert.throws(() => readLetters({}, cues));
  assert.equal(readLetters({ ...rows, [keys[0]]: "Is the result guaranteed?" }, cues)[0], "");
  assert.equal(readLetters({ ...rows, [keys[0]]: undefined }, cues)[0], "");
});

test("notes cannot jump months or reverse tight and easy money cues", () => {
  const cues = Array.from({ length: 12 }, (_, i) => [i % 2 ? "tight" : "open", "open", "even", "level"]);
  const notes = Object.fromEntries(
    Object.keys(letterCues(cues)).map((k, i) => [k, "What everyday detail would you remember, " + i + "?"]),
  );
  notes.m08_tight = "八月有没有哪件事让你觉得，手头松一点的时候，心里也跟着松一点？";
  notes.m04_tight = "你还记得手头宽松些的时候，都请谁吃饭了吗？";
  notes.m02_tight = "What did you do with the extra cash?";
  notes.m01_open = "那阵子手头是不是突然就变得特别紧了？";
  notes.m06_tight = "十月的晚上，你还记得那次花费吗？";
  notes.m12_tight = "那阵子几笔账是不是碰巧赶到了一起？";
  const lines = readLetters(notes, cues);
  assert.deepEqual(lines.map((v, i) => (v ? null : i + 1)).filter(Boolean), [1, 2, 4, 6, 8]);
  assert.equal(lines[11], notes.m12_tight);
  assert.equal(new Set(Object.values(letterCues(Array(12).fill(["tight", "even", "even", "level"])))).size, 12);
  assert.ok(readLetters({ ...notes, m08_tight: "手頭不寬裕的時候，有沒有哪個週末你乾脆待在家？" }, cues)[7]);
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

test("traditional monthly notes normalize returned Simplified Chinese and preserve the keyed order", async () => {
  const rows = Array.from({ length: 12 }, () => ["even", "even", "even", "level"]);
  const originalFetch = global.fetch,
    originalEnv = process.env;
  try {
    process.env = { ...originalEnv, DEEPSEEK_API_KEY: "test-local", DEEPSEEK_API_URL: "https://local.example.test" };
    global.fetch = async (_, init) => {
      const { messages } = JSON.parse(String(init?.body));
      const request = JSON.parse(messages[1].content);
      const months = Object.fromEntries(
        Object.keys(request.months).map((key, i) => [key, "回头看看那阵子，购物车里第" + (i + 1) + "件东西还在吗？"]),
      );
      return Response.json({ choices: [{ message: { content: JSON.stringify({ months }) } }] });
    };
    const output = await interpretYear(rows, "zh-TW");
    assert.ok(output.every((text, i) => text.includes("購物車裡第" + (i + 1) + "件東西")));
  } finally {
    global.fetch = originalFetch;
    process.env = originalEnv;
  }
});
