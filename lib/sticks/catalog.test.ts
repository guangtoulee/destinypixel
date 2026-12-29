import assert from "node:assert/strict";
import test from "node:test";
import { toTraditional } from "@/lib/journal-locales";
import { getStickSign, stickTypeOrder, stickTypeTotals } from "./catalog";
import { classicStickSeeds, wongRenderings } from "./classic-source";

test("English Yuelao and Wealth readings use a single punctuation mark at each join", () => {
  for (const type of ["yuelao", "wealth"] as const) {
    for (let n = 1; n <= stickTypeTotals[type]; n++) {
      const sign = getStickSign(type, n, "en");
      for (const field of ["poem", "plain", "advice"] as const) {
        assert.doesNotMatch(sign[field], /\.[.,]/, `${type} ${n} ${field}`);
      }
    }
  }
  const first = getStickSign("yuelao", 1, "en");
  assert.match(first.poem, /Connection can grow slowly\. Then guard against:/);
  assert.match(first.poem, /give the bond natural space, the matter/);
  assert.match(first.advice, /Give the bond natural space\. Also watch/);
});

test("every Russian sign uses Russian text, including generated and classic fallbacks", () => {
  for (const type of stickTypeOrder) {
    for (let number = 1; number <= stickTypeTotals[type]; number += 1) {
      const sign = getStickSign(type, number, "ru");
      for (const key of ["level", "title", "poem", "plain", "advice", "sourceNote"] as const) {
        const text = sign[key].replaceAll("DestinyPixel", "");
        assert.match(text, /\p{Script=Cyrillic}/u, `${type} ${number} ${key} has Russian text`);
        assert.doesNotMatch(text, /\p{Script=Latin}/u, `${type} ${number} ${key} has no English fragments`);
      }
    }
  }
});

test("Russian fallback localization preserves the corresponding Chinese classic verse", () => {
  const chinese = getStickSign("guandi", 1, "zh");
  assert.equal(chinese.poem, classicStickSeeds.guandi?.[1].poem);
  assert.equal(chinese.level, classicStickSeeds.guandi?.[1].level);
  const russian = getStickSign("guandi", 1, "ru");
  assert.equal(russian.number, chinese.number);
  assert.equal(russian.total, chinese.total);
  assert.equal(russian.isSeeded, chinese.isSeeded);
});

test("Wong Tai Sin has all 100 traditional four-line Chinese lots and 25 localized EN/RU renderings", () => {
  const allNumbers = Array.from({ length: 100 }, (_, i) => i + 1);
  const translatedNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 18, 25, 33, 35, 43, 50, 60, 64, 75, 76, 81, 87, 96, 100];
  assert.deepEqual(Object.keys(classicStickSeeds.huangdaxian ?? {}).map(Number), allNumbers);
  assert.deepEqual(Object.keys(wongRenderings).map(Number), translatedNumbers);

  for (const locale of ["zh", "zh-TW"] as const) {
    const signs = allNumbers.map((n) => getStickSign("huangdaxian", n, locale));
    for (const field of ["poem", "plain", "advice"] as const) {
      assert.equal(new Set(signs.map((s) => s[field])).size, 100, locale + " " + field);
    }
    for (const sign of signs) {
      assert.ok(sign.isSeeded);
      assert.ok(!sign.reflectionOnly);
      assert.equal(sign.poem.split("\n").length, 4, locale + " " + sign.number);
      assert.doesNotMatch(sign.sourceNote, /考据精修|啬色园|verified|official/i);
      assert.doesNotMatch(sign.plain + sign.advice, /\.\./);
    }
  }

  for (const locale of ["en", "ru"] as const) {
    const signs = translatedNumbers.map((n) => getStickSign("huangdaxian", n, locale));
    for (const field of ["poem", "plain", "advice"] as const) {
      assert.equal(new Set(signs.map((s) => s[field])).size, translatedNumbers.length, locale + " " + field);
    }
    for (const sign of signs) {
      assert.ok(sign.isSeeded);
      assert.ok(!sign.reflectionOnly);
      assert.equal(sign.poem.split("\n").length, 4, locale + " " + sign.number);
      assert.doesNotMatch(sign.sourceNote, /考据精修|啬色园|verified|official/i);
      if (locale === "en") assert.doesNotMatch(sign.plain + sign.advice, /[\p{Script=Han}\p{Script=Cyrillic}]/u);
    }
    const untranslated = getStickSign("huangdaxian", 11, locale);
    assert.equal(untranslated.isSeeded, true);
    assert.equal(untranslated.reflectionOnly, true);
    assert.match(untranslated.title, /Wong Tai Sin · Lot 11|Вонг Тай Син · Жребий 11/);
    assert.match(untranslated.sourceNote, /Chinese collection|китайского сборника/);
  }
  assert.match(getStickSign("huangdaxian", 33, "zh").poem, /^曹操虽有深谋计/);
  assert.match(toTraditional(getStickSign("huangdaxian", 33, "zh-TW").poem), /^曹操雖有深謀計/);
  assert.match(getStickSign("huangdaxian", 33, "en").plain, /Kongming.*east wind/);
  assert.match(getStickSign("huangdaxian", 8, "en").title, /Magpie/);
});

test("localized classic grades come from the underlying lot, including Guandi 33", () => {
  const grades: Record<string, [string, string]> = {
    上上: ["Supreme Blessing", "Высшая удача"],
    大吉: ["Great Blessing", "Большая удача"],
    上吉: ["Auspicious", "Благоприятно"],
    中吉: ["Favorable", "Добрый знак"],
    中平: ["Balanced", "Ровно"],
    中下: ["Challenging", "Препятствие"],
    下下: ["Adverse", "Испытание"],
  };
  for (const type of ["guandi", "huangdaxian"] as const) {
    for (const [key, source] of Object.entries(classicStickSeeds[type] ?? {})) {
      const n = Number(key);
      const [en, ru] = grades[source.level];
      assert.equal(getStickSign(type, n, "zh").level, source.level);
      assert.equal(getStickSign(type, n, "zh-TW").level, source.level);
      assert.equal(getStickSign(type, n, "en").level, en);
      assert.equal(getStickSign(type, n, "ru").level, ru);
    }
  }
  assert.equal(getStickSign("guandi", 33, "zh").level, "中吉");
  assert.equal(getStickSign("guandi", 33, "zh").poem, classicStickSeeds.guandi?.[33].poem);
  assert.match(getStickSign("guandi", 33, "en").poem, /Yellow Court Scripture/);
  assert.match(getStickSign("guandi", 1, "en").sourceNote, /general reflections/);
});

test("Yuelao and Wealth have 60 unique traditional Chinese lots each without synthetic mad-lib templates", () => {
  const numbers = Array.from({ length: 60 }, (_, i) => i + 1);
  for (const type of ["yuelao", "wealth"] as const) {
    assert.deepEqual(Object.keys(classicStickSeeds[type] ?? {}).map(Number), numbers, type);
    for (const locale of ["zh", "zh-TW"] as const) {
      const signs = numbers.map((n) => getStickSign(type, n, locale));
      for (const field of ["title", "poem", "plain", "advice"] as const) {
        assert.equal(new Set(signs.map((s) => s[field])).size, 60, `${type} ${locale} ${field}`);
      }
      for (const sign of signs) {
        assert.ok(sign.isSeeded, `${type} ${sign.number} seeded`);
        assert.ok(!sign.reflectionOnly, `${type} ${sign.number} not reflectionOnly`);
        assert.doesNotMatch(sign.plain, /第 \d+ 层象意/, `${type} ${sign.number} no generated template`);
        assert.doesNotMatch(sign.sourceNote, /考据精修|啬色园|verified|official/i);
      }
    }
    assert.equal(
      Array.from({ length: 60 }, (_, i) => getStickSign("wealth", i + 1, "zh").poem.split("\n").length).every((n) => n === 4),
      true,
    );
  }
  assert.match(getStickSign("yuelao", 1, "zh").poem, /^关关雎鸠/);
  assert.match(getStickSign("yuelao", 33, "zh").poem, /^可以托六尺之孤/);
  assert.match(getStickSign("wealth", 1, "zh").poem, /^日出便见风云散/);
  assert.match(getStickSign("wealth", 59, "zh").title, /管鲍/);
});

test("only general prompts in the Wong and Guandi collections use the reflection label", () => {
  for (const type of stickTypeOrder) {
    for (const locale of ["zh", "zh-TW", "en", "ru"] as const) {
      for (let n = 1; n <= stickTypeTotals[type]; n++) {
        const expected = (type === "guandi" && n !== 33 && (locale === "en" || locale === "ru"))
          || (type === "huangdaxian" && !wongRenderings[n] && (locale === "en" || locale === "ru"));
        assert.equal(Boolean(getStickSign(type, n, locale).reflectionOnly), expected, type + " " + locale + " " + n);
      }
    }
  }
});
