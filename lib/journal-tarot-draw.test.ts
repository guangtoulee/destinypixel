import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { celestialCopy, celestialHref } from "./celestial/copy";
import { initialTable, returnCard, takeCard } from "./celestial/tarot";
import { getJournalArticle, journalArticleSchema, journalLocales } from "./journal";
import { beforeTarotDraw } from "./tarot-spread-choice.test-helpers";

test("all four drawing lessons use the live middle position, local screenshot and spread picker", () => {
  const article = getJournalArticle("how-to-read-three-card-tarot")!;
  for (const locale of journalLocales) {
    const copy = article.translations[locale];
    const section = copy.sections.find(s => s.id === "try-it")!;
    const intro = copy.sections[0];
    assert.equal(intro.links![0].href, "#try-it");
    assert.ok(intro.paragraphs[0].includes(intro.links![0].text));
    assert.equal(section.links![0].href, celestialHref("/tarot", locale) + "#tarot-spreads");
    assert.ok(section.paragraphs[0].includes(section.links![0].text));

    const table = celestialCopy(locale);
    const body = section.paragraphs.join(" ");
    for (const text of [table.positions.three[1], table.shuffleShort, table.returnCard, "78", "75", "76"]) {
      assert.ok(body.includes(text), locale + " " + text);
    }
    const [figure] = section.figures!;
    assert.equal(figure.src, "/journal/three-card-tarot/position-ii-" + locale + ".jpg");
    assert.ok(existsSync("public" + figure.src));
    assert.ok(figure.alt.includes(table.positions.three[1]));
    assert.ok(figure.caption.includes("II"));
    assert.equal(figure.afterParagraph, 2);
    const schema = journalArticleSchema(article, locale)[0];
    assert.equal(schema.datePublished, "2026-10-02");
    assert.equal(schema.dateModified, "2026-12-22");
    assert.equal(schema.description, copy.description);
    assert.equal(schema.headline, copy.title);
    assert.notEqual(copy.description, beforeTarotDraw(copy, locale).description);
  }
});

test("the illustrated direct replacement and the two-step return have different counts", () => {
  const full = [0, 1, 2].reduce((table, slot) => takeCard(table, 0, slot), initialTable("spread", "three"));
  assert.equal(full.deck.length, 75);
  const swap = takeCard(full, 5, 1);
  assert.equal(swap.deck.length, 75);
  assert.deepEqual(swap.cards[0], full.cards[0]);
  assert.deepEqual(swap.cards[2], full.cards[2]);
  assert.equal(swap.cards[1].id, full.deck[5].id);
  assert.equal(swap.cards[1].revealed, false);
  assert.equal(swap.deck.at(-1)?.id, full.cards[1].id);
  const returned = returnCard(full, 1);
  assert.equal(returned.deck.length, 76);
  assert.deepEqual(takeCard(returned, 5, 1), swap);
});
