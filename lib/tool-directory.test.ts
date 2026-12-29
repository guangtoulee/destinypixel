import assert from "node:assert/strict";
import test from "node:test";
import { browseDirectory } from "./tool-directory";
import type { HomeReportOffer } from "./home-offer";

const locales = ["en", "zh", "zh-TW", "ru"] as const;

test("the birthday card and year guide stay in the selected edition", () => {
  for (const locale of locales) {
    const cards = browseDirectory(locale);
    for (const [key, path] of [["day-pillar", "/day-pillar"], ["year_2027", "/2027"]]) {
      const card = cards.find(item => item.key === key)!;
      assert.equal(card.href, locale === "en" ? path : `${path}?locale=${locale}`);
      assert.equal(card.lang, locale);
      assert.doesNotMatch(card.name, /\(EN\)|簡體/);
    }
  }
  const studio = browseDirectory("ru").find(item => item.key === "tarot-studio")!;
  assert.equal(studio.href, "/tarot-studio");
  assert.equal(studio.lang, "en");
  assert.match(studio.name, /\(EN\)$/);
});

test("the full report card respects the public gift and price independently", () => {
  const gift = {
    en: /first full report is free, one per account/,
    zh: /每个账号首份完整报告免费/,
    "zh-TW": /每個帳號首份完整報告免費/,
    ru: /Первый полный отчёт бесплатный, один на аккаунт/,
  };
  for (const locale of locales) {
    const result = (offer?: HomeReportOffer) =>
      browseDirectory(locale, offer).find(item => item.key === "birth-map")!.result;
    const enabled = { firstFree: true, available: true, amount: "8.25", currency: "USD" };
    assert.match(result(enabled), gift[locale]);
    assert.match(result(enabled), /8\.25/);
    const giftOnly = result({ ...enabled, available: false });
    assert.match(giftOnly, gift[locale]);
    assert.doesNotMatch(giftOnly, /8\.25|\{price\}/);
    const paidOnly = result({ ...enabled, firstFree: false });
    assert.doesNotMatch(paidOnly, gift[locale]);
    assert.match(paidOnly, /8\.25/);
    assert.equal(result({ ...enabled, firstFree: false, available: false }), result());
    assert.doesNotMatch(result(), /6\.99|另付费|另付費|optional paid report|купить полный отчёт/);
  }
});
