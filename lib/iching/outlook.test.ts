import assert from "node:assert/strict";
import { test } from "node:test";
import { castManualLines } from "./cast";
import { buildNajia } from "./najia";
import { readingOutlook } from "./outlook";

test("a changing top line, support from the other side and a monthly clash can coexist", () => {
  const chart = buildNajia(castManualLines([8, 8, 8, 7, 8, 6]), "2026-12-30T11:00:00");
  const zh = readingOutlook(chart, "zh");
  assert.match(zh, /收尾/);
  assert.match(zh, /对方的配合/);
  assert.match(zh, /阻力/);
  assert.notEqual(zh, readingOutlook(chart, "zh-TW"));
  const changedTime = buildNajia(castManualLines([8, 8, 8, 7, 8, 6]), "2027-01-01T11:00:00");
  assert.notEqual(zh, readingOutlook(changedTime, "zh"));
});

test("outlooks remain two or three plain sentences in the selected language", () => {
  for (let n = 0; n < 4096; n++) {
    const cast = castManualLines(Array.from({ length: 6 }, (_, i) => 6 + ((n >> (2 * i)) & 3)));
    const date = new Date(Date.UTC(2000, 0, 1 + n, 8)).toISOString().slice(0, 19);
    const chart = buildNajia(cast, date);
    for (const locale of ["en", "ru", "zh", "zh-TW"] as const) {
      const reading = readingOutlook(chart, locale);
      const sentences = reading.match(/[。.]/g)?.length;
      assert.ok(sentences === 2 || sentences === 3);
      assert.doesNotMatch(reading, /undefined|null|[{}]|世爻|应爻|旬空|月破|吉凶/);
      if (locale === "ru" || locale === "en") assert.doesNotMatch(reading, /\p{Script=Han}/u);
      if (locale === "ru") assert.doesNotMatch(reading, /[a-z]/i);
      if (locale === "en") assert.doesNotMatch(reading, /\p{Script=Cyrillic}/u);
    }
  }
});
