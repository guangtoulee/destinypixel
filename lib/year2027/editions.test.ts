import test from "node:test";
import assert from "node:assert/strict";
import { journalLocales } from "../locale-links";
import { birthdayMeta } from "../day-pillar-card-copy";
import { yearMeta } from "./copy";
import { annualEdition } from "./editions";
import { zodiacRankingCategories, zodiacRankingEntries } from "./zodiac-ranking";
import { tenGodCopy, year2027Calendar } from "./model";
import { canonicalPagePath, languageAlternates } from "../seo";

test("annual guide and birthday card have four real editions and clean canonical paths", () => {
  for (const [path, translations] of [["/2027", yearMeta], ["/day-pillar", birthdayMeta]] as const) {
    assert.equal(new Set(Object.values(translations).map(([title]) => title)).size, 4);
    const languages = languageAlternates(path)!;
    assert.equal(Object.keys(languages).length, 5);
    assert.equal(languages["x-default"], path);
    for (const locale of journalLocales) {
      assert.ok(translations[locale][1].length <= 155);
      assert.equal(canonicalPagePath(path, locale), locale === "en" ? path : path + "?locale=" + locale);
    }
  }
  assert.match(birthdayMeta.en[0], /Birthday Character Card/);
  assert.doesNotMatch(birthdayMeta.en[0], /Calculator/);
});

test("all annual rankings, seasonal boundaries and personal labels are localized", () => {
  for (const locale of journalLocales) {
    const edition = annualEdition(locale);
    assert.equal(edition.months.length, 12);
    assert.equal(edition.c.methodRows.length, 5);
    assert.equal(Object.keys(edition.signs).length, 12);
    assert.equal(new Set(edition.months.map(month => month.title)).size, 12);
    for (const segment of year2027Calendar().flatMap(month => month.baziSegments)) {
      if (segment.jie) assert.ok(edition.terms[segment.jie]);
    }
    for (const { id } of zodiacRankingEntries) {
      for (const category of zodiacRankingCategories) assert.ok(edition.animals[id].notes[category]);
    }
    for (const key of Object.keys(tenGodCopy)) assert.ok(edition.gods[key].question);
    if (locale === "ru") {
      assert.match(edition.c.title, /Ба-цзы/);
      for (const month of edition.months) assert.match(month.practice, /[а-я]/);
      for (const entry of Object.values(edition.animals)) assert.match(entry.basis, /[а-я]/);
    }
    if (locale === "zh-TW") {
      assert.match(edition.animals.ox.relation, /丑未沖/);
      assert.match(edition.c.title, /與八字流年手冊/);
    }
  }
});
