import { beforePillarNameReview } from "./pillar-name-review";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { journalArticles, journalArticleSchema, journalLocales } from "../journal";
import { beforeTarotDraw } from "../tarot-spread-choice.test-helpers";
import fortuneLookupBeforeIndex from "./fortune-lookup-20261110.json";

// The October receipts describe 75 releases. Six guides were added later.
// Eight non-pillar guides in the receipts were independently revised. Preserve
// the original snapshot files, and check those revisions against the published
// pre-redesign tree instead of pretending that they still have October bodies.
const revisedGuides = new Set([
  "how-to-read-three-card-tarot", "five-elements-relationship-compatibility",
  "compatibility-without-birth-time", "how-to-ask-fortune-sticks",
  "bazi-vs-chinese-zodiac-compatibility", "fortune-stick-number-and-edition",
  "prepare-birth-date-time-place", "five-element-bracelet-design",
]);
const hash = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");

// The Dec 17 city-search instructions replace one section in the birth-input
// guide. Replay its previous edition from 1face7b6 in the original receipt below,
// retaining live citation checks. Also pin the complete, current set of guides.
const previousBirthInputs = {
  en: "cabc394e97385d869eb16485586910625f17e11c248c8d5630fedd289152ac87",
  zh: "1cc69514f85b01b01b85d2e7d19bcb594209759859a77096ca5f8cb23c514545",
  "zh-TW": "dc466053875e0724cbb703b82de9df99ed2f9a409abb3db9400311743e3e6c63",
  ru: "76777d626cbd31cb634389219e202d6df5620018deb71458824ae7263cd3943e",
};

export function checkJournalSnapshot(editions: Record<string, unknown>, count: number) {
  const historical = journalArticles.filter(article => Object.hasOwn(editions, article.slug));
  assert.equal(historical.length, count);
  assert.deepEqual(historical.map(a => a.slug).sort(), Object.keys(editions).sort());
  const unchanged = historical.filter(article => !revisedGuides.has(article.slug));
  assert.equal(unchanged.filter(a => a.pillar).length, 60);
  const revisions = historical.filter(article => revisedGuides.has(article.slug));
  assert.equal(revisions.length, revisedGuides.size);

  for (const article of journalArticles) {
    if (Object.hasOwn(editions, article.slug) && !revisedGuides.has(article.slug)) continue;
    assert.ok(!article.pillar, article.slug);
    for (const copy of Object.values(article.translations)) {
      assert.ok(!copy.sections.some(section => section.people?.length), article.slug);
    }
    if (!revisedGuides.has(article.slug)) assert.ok(article.publishedAt > "2026-10-12", article.slug);
  }
  // Computed independently from 352fc9769e2bd4e311029ff114da99bc7e400372.
  // Sort by slug, retaining locale order, exact translation and citation order.
  // The fixture is the two changed strings per locale from 347ff9585.
  // Remove only the added index link. Both receipts still use live citations.
  const guideReceipts = (beforeGuanyinIndex: boolean) => revisions.map(article => [
    article.slug,
    Object.fromEntries(journalLocales.map(locale => {
      const schema = journalArticleSchema(article, locale)[0];
      const copy = article.translations[locale];
      if (article.slug === "how-to-read-three-card-tarot") {
        assert.equal(schema.dateModified, "2026-12-22");
        return [locale, ["2026-12-04", hash(beforeTarotDraw(copy, locale)), hash(schema.citation)]];
      }
      if (beforeGuanyinIndex && article.slug === "fortune-stick-number-and-edition") {
        assert.equal(schema.dateModified, "2026-12-21");
        const prior = fortuneLookupBeforeIndex[locale];
        const sections = copy.sections.map(section => {
          if (section.id !== "step-7") return section;
          assert.ok(section.steps && section.links);
          assert.equal(section.links[1].href, "/sticks/guanyin" + (locale === "en" ? "" : "?locale=" + locale));
          assert.notEqual(section.paragraphs[0], prior.intro);
          assert.notEqual(section.steps[1], prior.lookup);
          return {
            ...section,
            paragraphs: [prior.intro, ...section.paragraphs.slice(1)],
            steps: section.steps.map((step, index) => index === 1 ? prior.lookup : step),
            links: section.links.filter((_, index) => index !== 1),
          };
        });
        return [locale, ["2026-11-10", hash({ ...copy, sections }), hash(schema.citation)]];
      }
      return [locale, [schema.dateModified, hash(copy), hash(schema.citation)]];
    })),
  ] as const).sort(([a], [b]) => a.localeCompare(b));
  assert.equal(hash(guideReceipts(false)), "d5ce7cc0f14d7628f4569b2b0cd25004eb7b8ff0551b0d8ab30bfaa84ec879a2",
    "A reviewed guide changed after the Guanyin index revision");
  const receipts = guideReceipts(true);
  assert.equal(hash(receipts), "c9cdac2b51379b0746e373d8b7b9f50ee6f2edfb0f8f468c2128f9664a81970d",
    "A reviewed guide changed after the global birthplace revision");
  const previous = receipts.map(([slug, editions]) => slug !== "prepare-birth-date-time-place"
    ? [slug, editions]
    : [slug, Object.fromEntries(journalLocales.map(locale =>
        [locale, ["2026-11-06", previousBirthInputs[locale], editions[locale][2]]]))]);
  assert.equal(hash(previous), "0f8df622956d6b05c5e97b3a898633abb56ccf1eebf4dc48cf3610db0d931a1d",
    "A reviewed guide, its date or its citations changed after the pre-redesign receipt");
  return unchanged.map(beforePillarNameReview);
}
