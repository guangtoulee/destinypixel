import assert from "node:assert/strict";
import test from "node:test";
import attribution from "../public/tarot/attribution.json";
import { celestialCopy, celestialHref } from "./celestial/copy";
import { spreadSizes } from "./celestial/tarot";
import { getJournalArticle, journalArticleLocales, journalHref, journalLocales } from "./journal";
import { tarotLearningCatalog } from "./tarot-learning/metadata";
import { topicGuides } from "./topic-journeys";

test("the same five illustrations follow both real layouts in every language", () => {
  const article = getJournalArticle("five-card-tarot-spreads")!;
  assert.ok(topicGuides.tarot.includes(article.slug));
  assert.deepEqual(journalArticleLocales(article), journalLocales);
  const cards = article.exampleCards!;
  assert.equal(new Set(cards).size, 5);
  const numbers = ["I", "II", "III", "IV", "V"];
  for (const locale of journalLocales) {
    const copy = article.translations[locale];
    const table = celestialCopy(locale);
    const names = cards.map(id => tarotLearningCatalog(locale).find(card => card.cardId === id)!.nameLocalized);
    for (const [section, spread] of [["relationship", "relationship"], ["two-paths", "choice"]] as const) {
      const part = copy.sections.find(item => item.id === section)!;
      const rows = part.table!.rows;
      assert.ok(part.paragraphs.join(" ").includes(table.spreads[spread]), locale);
      assert.equal(cards.length, spreadSizes[spread]);
      assert.equal(rows.length, cards.length);
      rows.forEach(([label, reading], i) => {
        assert.equal(label, numbers[i] + " · " + table.positions[spread][i]);
        assert.ok(reading.startsWith(names[i]), locale + " " + label);
      });
    }
    assert.deepEqual(copy.sections.flatMap(section => section.sources ?? []), cards.map((id, i) => ({
      label: names[i], href: attribution.find(scan => scan.id === id)!.source,
    })));
    const practice = copy.sections.find(item => item.id === "practice")!;
    const link = practice.links![0];
    assert.equal(link.href, journalHref(locale, "how-to-read-three-card-tarot"));
    assert.ok(practice.paragraphs.some(p => p.includes(link.text)));
    assert.equal(copy.action.href, celestialHref("/tarot", locale) + "#tarot-spreads");
  }
});
