import { replayCopy } from "./copy";
import test from "node:test";
import assert from "node:assert/strict";
import { resolveCity } from "@/lib/geo/cities";
import { replay2026, focusMonths } from "./model";
import { annualReading, localReadings } from "./reading";
import { monthlySignals, validatedSignals, type Marks } from "./signals";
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
    keys.map((key, i) => [
      key,
      "The work needed another round of discussion before the people involved could reach an agreement on project " +
        i +
        ".",
    ]),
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
    Object.keys(letterCues(cues)).map((k, i) => [
      k,
      "This might have been a chance to finish a piece of work which had been waiting for approval since day " +
        i +
        ".",
    ]),
  );
  notes.m08_tight = "八月事情进展得不太顺利，和人约好的几件事容易碰在一块，这时谁先过问就显得格外重要。";
  notes.m04_tight = "手头宽松些的时候，手头的钱足够应付日常开支，闲时也容易有些精力陪家人出门。";
  notes.m02_tight = "There was likely some extra cash for the smaller pleasures in life.";
  notes.m01_open = "手头吃紧，以前买东西用不着盘算那么久，现在却要等好几天，才能安心把手里的钱花出去。";
  notes.m06_tight = "十月的晚上，你还记得那次花费吗？";
  notes.m12_tight = "周转最怕几笔账赶到了一起。哪怕只是账期错开几天，原本不用发愁的小事也容易变得棘手。";
  const lines = readLetters(notes, cues);
  assert.deepEqual(lines.map((v, i) => (v ? null : i + 1)).filter(Boolean), [1, 2, 4, 6, 8]);
  assert.equal(lines[11], notes.m12_tight);
  assert.ok(
    readLetters(
      {
        ...notes,
        m08_tight: "手頭不寬裕的時候，難免想把錢留在手裡。這段日子忙於工作的時間多了，和家人相處也更倉促。",
      },
      cues,
    )[7],
  );
});

test("free retrospective is a complete reading, not a questionnaire", () => {
  for (const locale of ["zh", "zh-TW", "en"] as const) {
    const c = replayCopy(locale);
    const { months } = replay2026(example);
    const chapters = localReadings(c.text, months);
    assert.equal(new Set(chapters).size, 12);
    assert.equal(months[1].segments.at(-1)?.term, "立春");
    assert.equal(months[0].segments.at(-1)?.term, "小寒");
    const summary = annualReading(
      c.text,
      c.months,
      [0, 1, 2].map((k) => focusMonths(months, k)),
      months,
    );
    for (const passage of [...chapters, ...summary]) {
      assert.ok(passage.length > 20);
      assert.doesNotMatch(passage, /[?？{}]|undefined|月笺/);
    }
    const flat = months.map((m) => ({ ...m, values: [0, 0, 0] as Marks }));
    assert.deepEqual(
      annualReading(
        c.text,
        c.months,
        [0, 1, 2].map((k) => focusMonths(flat, k)),
        flat,
      ),
      c.text.overview.map((options) => options[2]),
    );
    const unknown = months.map((m) => ({ ...m, segments: [] }));
    assert.equal(new Set(localReadings(c.text, unknown)).size, 12);
    const noTime = replay2026({ ...example, birthDate: "1987-04-18", unknownTime: true, birthTime: "" }).months;
    const reduced = localReadings(c.text, noTime);
    assert.equal(new Set(reduced).size, 12);
    assert.ok(reduced.every((v) => !v.includes("°") && !v.includes("undefined")));
  }
});
test("month tags do not invite fictional memories, questions or guaranteed outcomes", () => {
  const cues = monthlySignals(replay2026(example).months.map((m) => m.values));
  const mapping = letterCues(cues);
  Object.values(mapping).forEach((info, i) => assert.deepEqual(Object.values(info), cues[i]));
  const entries = Object.keys(mapping).map((key, i) => [
    key,
    "Work could have taken a little longer this time, especially with a group as big as " + i + ".",
  ]);
  const rows = Object.fromEntries(entries);
  for (const bad of [
    "You definitely earned a huge bonus by the end of the year.",
    "Do you remember the afternoon when you got a call from a friend?",
    "用心感受自己的能量场，在宇宙的帮助下你的一切愿望都会实现，日子也会说不出的美好。",
  ]) {
    rows[entries[0][0]] = bad;
    assert.equal(readLetters(rows, cues)[0], "");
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
        Object.keys(request.months).map((key, i) => [
          key,
          "这段时间手上的事情多了，日常花费也要多想一层。留在购物车里第" + (i + 1) + "件东西也许可以等一等。",
        ]),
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
