import { tarotLearningIds } from "@/lib/tarot-learning/paths";
import { trigramIds } from "@/lib/trigram-learning/identity";
import assert from "node:assert/strict";
import test from "node:test";
import sitemap from "@/app/sitemap";
import { absoluteUrl } from "@/lib/seo";
import { journalArticles, journalArticleLocales, journalAlternates, journalHref, journalMetadata, journalArticleSchema, normalizeJournalLocale, journalLocales, journalLanguageTags, type JournalTranslation } from "@/lib/journal";
import { birthFormFeedback } from "@/lib/birth-form-feedback";
import { toTraditional } from "@/lib/journal-locales";
import { editorialModifiedAt } from "@/lib/editorial-updates";
import { calculateDateDayPillar } from "@/lib/day-pillar";
import previousQuestionScopeEditions from "@/content/three-card-question-scope-20261030/previous-editions.json";
import { beforeInterpretationFit } from "@/lib/tarot-interpretation-fit.test-helpers";

// Source-linked people are additive in zh/en; older editions retain their sections.
const originalSectionShapes = (copy: JournalTranslation) => copy.sections
  .filter(section => !(section.id === "famous-birthdays" && section.people && section.paragraphs.length === 0 && !section.table))
  .map(section => [section.id, section.paragraphs.length, section.steps?.length, section.table?.rows.length]);

test("published famous birthdays reproduce the featured day pillar in every edition", () => {
  const article = journalArticles.find((item) => item.slug === "jia-zi-day-pillar")!;
  for (const locale of journalLocales) {
    const section = article.translations[locale].sections.find((item) => item.id === "famous-birthdays")!;
    assert.equal(section.table?.rows.length, 2);
    assert.equal(section.sources?.length, 2);
    for (const [, date, result] of section.table!.rows) {
      assert.deepEqual(calculateDateDayPillar(date), { ok: true, pillar: "甲子" });
      assert.match(result, locale === "en" ? /Azure Rat/ : /甲子/);
    }
  }
});

test("Traditional Chinese preserves prose meaning instead of applying software terminology", () => {
  assert.equal(toTraditional("真实例子支持这个观点。香港天文台的资料与读者反馈。"), "真實例子支持這個觀點。香港天文台的資料與讀者回饋。");
});

test("Traditional Chinese preserves every calendar stem and branch without changing aesthetic Chou", () => {
  const stems = "甲乙丙丁戊己庚辛壬癸", branches = "子丑寅卯辰巳午未申酉戌亥";
  for (const character of stems + branches) assert.equal(toTraditional(character), character);
  assert.equal(toTraditional(branches), branches);
  for (let index = 0; index < 60; index++) {
    const pillar = stems[index % 10] + branches[index % 12];
    assert.equal(toTraditional(pillar), pillar);
    const copy = journalArticles.find((article) => article.pillar === pillar)!.translations["zh-TW"];
    assert.ok(copy.title.includes(pillar), pillar);
    const branchRows = copy.sections.flatMap((section) => section.table?.rows ?? []).filter(([label]) => /日支/.test(label) && !/本氣/.test(label));
    // The original Jia Zi essay predates the shared fact-table layout.
    if (pillar !== "甲子") assert.ok(branchRows.length > 0, pillar);
    for (const row of branchRows) assert.ok(row.slice(1).some((value) => value.includes(pillar[1])), `${pillar}: ${row}`);
  }
  assert.equal(toTraditional("地支丑组成，丑的本气属土。但丑还有内部天干。丑 · 牛，丑支、丑土、丑为牛。"), "地支丑組成，丑的本氣屬土。但丑還有內部天干。丑 · 牛，丑支、丑土、丑為牛。");
  assert.equal(toTraditional("不以美丑评人，也不嘲笑丑陋。"), "不以美醜評人，也不嘲笑醜陋。");
});

test("journal advertises exactly its authored language editions with reciprocal URLs", () => {
  const entries = sitemap().filter((entry) => new URL(entry.url).pathname.startsWith("/journal"));
  assert.equal(entries.length, journalArticles.reduce((sum, article) => sum + journalArticleLocales(article).length, 0) + (2 + 65 + tarotLearningIds.length + 1 + trigramIds.length + 1) * journalLocales.length);
  const urls = new Set(entries.map((entry) => entry.url));
  for (const article of [undefined, ...journalArticles]) {
    for (const locale of journalArticleLocales(article)) {
      const metadata = journalMetadata(locale, article);
      assert.equal(metadata.alternates?.canonical, journalHref(locale, article?.slug));
      assert.ok(urls.has(absoluteUrl(String(metadata.alternates?.canonical))));
      for (const href of Object.values(metadata.alternates?.languages ?? {})) assert.ok(urls.has(absoluteUrl(String(href))));
    }
  }
  assert.equal(normalizeJournalLocale("ru"), "ru");
  assert.equal(normalizeJournalLocale("zh-TW"), "zh-TW");
  assert.equal(normalizeJournalLocale("zh-Hant"), "zh-TW");
  assert.equal(normalizeJournalLocale("zh-Hans"), "zh");
  assert.equal(normalizeJournalLocale("unknown"), "en");
});

test("articles have translated sections, truthful free Article schema and useful original length", () => {
  assert.equal(new Set(journalArticles.map((article) => article.slug)).size, journalArticles.length);
  for (const article of journalArticles) {
    assert.deepEqual(article.translations.en.sections.map((section) => section.id), article.translations.zh.sections.map((section) => section.id));
    for (const locale of journalArticleLocales(article)) {
      const translation = article.translations[locale];
      if (article.slug === "how-to-read-three-card-tarot") {
        // Strictly undo the later EN/ZH section first, then retain the original
        // question-scope projection and four-language structural checks.
        const previous = previousQuestionScopeEditions[locale];
        assert.deepEqual(originalSectionShapes(previous), originalSectionShapes(previousQuestionScopeEditions.en));
        const beforeLaterAddition = beforeInterpretationFit(translation, locale);
        const projected = { ...beforeLaterAddition, sections: beforeLaterAddition.sections.map((section, index) =>
          (locale === "en" || locale === "zh") && ["one-question", "positions"].includes(section.id)
            ? { ...section, paragraphs: section.paragraphs.slice(0, previous.sections[index].paragraphs.length), table: previous.sections[index].table }
            : section) };
        assert.deepEqual(originalSectionShapes(projected), originalSectionShapes(previousQuestionScopeEditions.en));
      } else if (article.slug !== "ding-you-day-pillar" || locale === "en" || locale === "zh") {
        assert.deepEqual(originalSectionShapes(translation), originalSectionShapes(article.translations.en));
      }
      assert.equal(new Set(translation.sections.map(section => section.id)).size, translation.sections.length);
      if (locale === "ru") assert.match(translation.title, /[А-Яа-яЁё]/);
      if (locale === "zh-TW") assert.notEqual(translation.introduction, article.translations.zh.introduction);
      const schema = journalArticleSchema(article, locale)[0];
      assert.equal(schema.inLanguage, journalLanguageTags[locale]);
      assert.equal(schema["@type"], "Article");
      assert.equal(schema.isAccessibleForFree, true);
      assert.equal(schema.author?.["@type"], "Organization");
      assert.equal(schema.datePublished, article.publishedAt);
      assert.equal(schema.dateModified, editorialModifiedAt(article.slug, locale, article.updatedAt));
      assert.ok(article.translations[locale].sections.some((section) => section.sources?.length));
      assert.ok(!/\/(prompt|juben|daoyan|image|english|danci)(?:\?|\/|$)/.test(article.translations[locale].action.href));
    }
    const english = journalArticleLocales(article).includes("en");
    const copy = english ? article.translations.en : article.translations.zh;
    const body = [copy.introduction, ...(copy.openingParagraphs ?? []), copy.takeaway, ...copy.sections.flatMap((section) => [section.title, section.bodyMarkdown ?? "", ...section.paragraphs, ...(section.steps ?? []), ...(section.table ? [...section.table.headings, ...section.table.rows.flat()] : [])])].join(" ");
    if (!english) {
      assert.ok((body.match(/\p{Script=Han}/gu)?.length ?? 0) >= 900, article.slug);
      continue;
    }
    const words = body.trim().split(/\s+/).length;
    assert.ok(words >= (article.kind === "portrait" ? 280 : 600), `${article.slug}: ${words} words`);
  }
});

test("the Tai Sui guide exposes only English and Simplified Chinese without changing older editions", () => {
  const article = journalArticles.find(item => item.slug === "ben-ming-nian-tai-sui")!;
  assert.deepEqual(journalArticleLocales(article), ["en", "zh"]);
  assert.deepEqual(Object.keys(journalAlternates(article.slug)), ["en", "zh-Hans", "x-default"]);
  assert.equal(journalMetadata("ru", article).alternates?.canonical, journalHref("en", article.slug));
  const bilingual = new Set([article.slug, "how-to-read-celtic-cross", "how-to-keep-tarot-journal", "when-one-tarot-suit-dominates"]);
  assert.ok(journalArticles.filter(item => !bilingual.has(item.slug) && item.slug !== "emperor-reversed-yu-to-jin").every(item => journalArticleLocales(item).length === 4));
});

test("birth form feedback renders only known localized errors", () => {
  assert.match(birthFormFeedback("ambiguous-local-time", "en") ?? "", /twice/);
  assert.match(birthFormFeedback("unsupported-year", "zh") ?? "", /1800.*2100/);
  assert.match(birthFormFeedback("report-storage-unavailable", "zh") ?? "", /无法安全保存/);
  assert.match(birthFormFeedback("rate-limited", "en") ?? "", /wait/);
  assert.equal(birthFormFeedback("unknown-query-string", "en"), undefined);
  assert.equal(birthFormFeedback("__proto__", "en"), undefined);
});


test("English identifies the searchable calendar pair and current animal card", () => {
  const copy = journalArticles.find(item => item.slug === "jia-zi-day-pillar")!.translations.en;
  assert.match(copy.title, /^Jia Zi Day Pillar \(甲子\): The Azure Rat/);

  const names = copy.sections.find(s => s.id === "famous-birthdays")!.table!.rows.map(row => row[0]);
  assert.deepEqual(names, ["Olivia Rodrigo", "Henry Dunant · Red Cross founder"]);
});

test("the Emperor and Yu case has a single Chinese edition and a question-free replay", () => {
  const slug = "emperor-reversed-yu-to-jin";
  const article = journalArticles.find(item => item.slug === slug)!;
  const href = journalHref("zh", slug);
  assert.deepEqual(journalArticleLocales(article), ["zh"]);
  assert.deepEqual(journalAlternates(slug), { "zh-Hans": href, "x-default": href });
  for (const locale of journalLocales) assert.equal(journalMetadata(locale, article).alternates?.canonical, href);
  assert.deepEqual(sitemap().filter(entry => entry.url.includes(slug)).map(entry => entry.url), [absoluteUrl(href)]);
  const { sections, action } = article.translations.zh;
  assert.equal(action.href, "/iching?locale=zh&cast=8,8,8,7,8,6");
  assert.match(sections[0].bodyMarkdown!, /塔罗牌\]\(\/tarot\?locale=zh\).*皇帝，逆位/);
  assert.match(sections[1].bodyMarkdown!, /11:49[\s\S]*群里[\s\S]*11:50[\s\S]*后来跟朋友一对时间[\s\S]*11:48/);
  assert.match(sections[2].bodyMarkdown!, /冥豫，成有渝，无咎/);
  assert.match(sections[3].bodyMarkdown!, /群消息到达时，解读还没出来/);
});
