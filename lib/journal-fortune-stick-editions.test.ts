import assert from "node:assert/strict";
import test from "node:test";
import { getJournalArticle, journalArticleSchema } from "./journal";
import { toTraditional } from "./journal-locales";
import { guanyinLots, guanyinLookup, guanyinSign } from "./sticks/guanyin";
import { stickPanelCopy } from "./sticks/panel-copy";

const article = getJournalArticle("fortune-stick-number-and-edition")!;

test("the source comparison links to the displayed poems, their texts and the actual result labels", () => {
  for (const locale of ["en", "zh", "zh-TW"] as const) {
    const copy = article.translations[locale];
    const comparison = copy.sections.find(section => section.id === "step-5")!;
    const notes = copy.sections.find(section => section.id === "step-6")!;
    const { text } = stickPanelCopy(locale);
    const schema = journalArticleSchema(article, locale)[0];
    assert.equal(schema.datePublished, "2026-09-20");
    assert.equal(schema.dateModified, "2026-12-25");
    assert.equal(schema.headline, copy.title);
    for (const section of copy.sections) {
      for (const link of section.links ?? []) {
        assert.ok(section.paragraphs.some(p => p.includes(link.text)), locale + ": " + link.text);
        if (link.href.startsWith("#")) assert.ok(copy.sections.some(s => "#" + s.id === link.href));
      }
    }
    for (const number of [10, 33]) {
      const lot = guanyinLots[number - 1];
      assert.equal(lot.grade, "中籤");
      for (const line of [lot.verse[0], lot.verse[2]]) assert.ok(comparison.paragraphs.join("").includes(line), line);
      assert.ok(comparison.links?.some(link => link.href === guanyinLookup(number, locale)));
      assert.ok(comparison.sources?.some(source => source.href === lot.url));
      assert.ok(schema.citation?.includes(lot.url));
    }
    const advice = guanyinSign(33, locale).advice;
    const example = [...notes.paragraphs, ...notes.table!.rows.flat()].join(" ");
    for (const label of [text.sourceLabel, text.poemLabel, text.plainLabel, text.adviceLabel, text.aiTitle, text.aiAction,
      locale === "zh-TW" ? toTraditional(advice) : advice]) {
      assert.ok(example.includes(label), locale + ": " + label);
    }
    assert.ok(guanyinSign(33, locale).sourceNote.includes("10"));
  }
  assert.equal(journalArticleSchema(article, "ru")[0].dateModified, "2026-12-21");
});
