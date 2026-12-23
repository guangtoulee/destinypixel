import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { tarotCards } from "@/lib/celestial/tarot-meanings";
import { tarotDeck } from "@/lib/oracle/cast";
import type { TarotLearningArticle } from "@/lib/tarot-learning/content";
import { getStudioGuide } from "./guide";
import keywords from "./readings/keywords.json";

for (const locale of ["en", "zh", "zh-TW"] as const) {
  test(`studio guide matches every deck face and published article in ${locale}`, async () => {
    const cards = await getStudioGuide(locale);
    const deck = tarotCards(locale);
    const studioKeywords = new Map(Object.entries(keywords));
    assert.equal(studioKeywords.size, deck.length);
    assert.equal(cards.length, 78);
    assert.equal(new Set(cards.map((card) => card.image)).size, 78);
    assert.deepEqual(
      cards.map((card) => card.id),
      tarotDeck.map((card) => card.id),
    );
    for (const [i, card] of cards.entries()) {
      const article = JSON.parse(
        readFileSync(`content/tarot/${locale}/${card.id}.json`, "utf8"),
      ) as TarotLearningArticle;
      assert.equal(card.number, deck[i].number);
      assert.equal(card.image, deck[i].image);
      assert.equal(readFileSync(`public${card.image}`).toString("ascii", 8, 12), "WEBP");
      assert.equal(card.id, article.cardId);
      assert.equal(card.name, article.nameLocalized);
      assert.notEqual(card.upright, card.reversed);
      // The Studio has its own search terms, independent of the public articles.
      assert.deepEqual(card.symbols, studioKeywords.get(article.cardId)?.[locale], card.id);
      assert.equal(card.symbols.length, 3, card.id);
      assert.equal(new Set(card.symbols).size, 3, card.id);
    }
  });

  test(`studio guide includes complete, card-specific contexts in ${locale}`, async () => {
    const cards = await getStudioGuide(locale);
    for (const field of [
      "imageNote",
      "upright",
      "reversed",
      "love",
      "loveRev",
      "work",
      "workRev",
      "reflection",
      "reflectionRev",
    ] as const) {
      assert.equal(new Set(cards.map((card) => card[field])).size, 78);
    }
    for (const card of cards) {
      for (const text of [
        card.name,
        card.imageNote,
        card.upright,
        card.reversed,
        ...card.symbols,
        card.love,
        card.work,
        card.reflection,
        card.loveRev,
        card.workRev,
        card.reflectionRev,
      ]) {
        assert.ok(text.trim(), card.id);
        assert.equal(/\p{Script=Han}/u.test(text), locale !== "en", card.id);
      }
      assert.notEqual(card.love, card.loveRev, card.id);
      assert.notEqual(card.work, card.workRev, card.id);
      assert.notEqual(card.reflection, card.reflectionRev, card.id);
      for (const prompt of [card.reflection, card.reflectionRev]) {
        assert.match(prompt, locale === "en" ? /[?]$/ : /？$/, card.id);
      }
      for (const interpretation of [
        card.upright,
        card.reversed,
        card.love,
        card.loveRev,
        card.work,
        card.workRev,
      ]) {
        assert.doesNotMatch(interpretation, /[?？]$/, card.id);
      }
    }
  });
}

test("the Studio preserves the separately edited Traditional Chinese text", async () => {
  const cards = await getStudioGuide("zh-TW");
  assert.match(cards.find((card) => card.id === "fool")!.imageNote, /白玫瑰輕拈指尖/);
  assert.deepEqual(cards.find((card) => card.id === "star")!.symbols, ["希望", "澄澈", "療癒"]);
});

test("Studio uses three server languages without narrowing the original Tarot route", async () => {
  const { queryDocumentLanguage } = await import("../document-locale");
  for (const [locale, lang] of Object.entries({
    en: "en",
    zh: "zh-CN",
    "zh-TW": "zh-TW",
    ru: "en",
    "zh-Hant": "zh-TW",
    tw: "zh-TW",
    cn: "zh-CN",
  })) {
    assert.equal(queryDocumentLanguage("/tarot-studio", locale), lang);
  }
  assert.equal(queryDocumentLanguage("/tarot", "ru"), "ru");
});
