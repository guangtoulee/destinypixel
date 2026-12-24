import test from "node:test";
import assert from "node:assert/strict";
import { pillarContext } from "./day-pillar-context";
import { dayPillarCycle, pillarArticleSlug } from "./day-pillar-library";
import { calculateDateDayPillar } from "./day-pillar";
import { journalLocales, getJournalArticle, journalArticleSchema } from "./journal";

test("all 240 editions match the visible FAQ, cited birthdays and full five-element palette links", () => {
  for (const locale of journalLocales) {
    const combinations = new Set<string>();
    const naYin = new Set<string>();
    for (const pillar of dayPillarCycle) {
      const article = getJournalArticle(pillarArticleSlug(pillar))!;
      const data = pillarContext(pillar, locale);
      const [schema, , faq] = journalArticleSchema(article, locale);
      assert.equal(schema.dateModified, (locale === "ru" ? "2026-12-21" : "2026-12-24"));
      assert.equal(faq?.["@type"], "FAQPage");
      assert.deepEqual(faq?.mainEntity.map(item => [item.name, item.acceptedAnswer.text]), data.questions.map(item => [item.title, item.body]));
      assert.ok(data.questions[2].body.includes("2027") && data.questions[2].body.includes("09:46"));
      assert.ok(data.hidden.length >= 1 && data.hidden.length <= 3);
      assert.ok(!JSON.stringify(data).includes("undefined"));
      assert.equal(data.sameBranch.length, 4);
      assert.ok(data.sameBranch.every(other => other[1] === pillar[1] && other !== pillar));
      assert.ok(/^\/atelier\?element=(Wood|Fire|Earth|Metal|Water)(&locale=.+)?$/.test(data.atelierHref));
      for (const link of [data.discoverHref, data.compatibilityHref, data.yearHref, data.atelierHref]) {
        assert.equal(new URL(link, "https://example.org").searchParams.get("locale") ?? "en", locale);
      }
      const section = article.translations[locale].sections.find(item => item.id === "famous-birthdays");
      assert.ok(section && (section.table?.rows.length || section.people?.length));
      for (const person of section.people ?? []) {
        assert.deepEqual(calculateDateDayPillar(person.birthDate), { ok: true, pillar });
        assert.ok(person.sources.every(source => schema.citation.includes(source.url)));
      }
      combinations.add(data.love + "|" + data.work);
      naYin.add(data.naYin);
    }
    assert.equal(combinations.size, 60);
    assert.equal(naYin.size, 30);
  }
});

test("principal qi and Na Yin use distinct lookup keys", () => {
  const rat = pillarContext("甲子", "zh");
  assert.deepEqual(rat.hidden, ["癸"]);
  assert.equal(rat.naYin, "海中金");
  assert.match(rat.questions[1].body, /金生水/);
  const ox = pillarContext("乙丑", "zh-TW");
  assert.deepEqual(ox.hidden, ["己", "癸", "辛"]);
  assert.match(ox.questions[1].body, /土生金/);
  assert.doesNotMatch(JSON.stringify(ox), /醜|藏幹/);
});
