import { test } from "node:test";
import assert from "node:assert/strict";
import { Solar } from "lunar-javascript";
import { celestialCopy } from "./celestial/copy";
import { compatibilityCopy } from "./compatibility/copy";
import { compatibilityConventions } from "./compatibility/conventions";
import { calculateCompatibility, parseCompatibilityInput } from "./compatibility/model";
import { ichingCopy, ichingFaqs } from "./iching/copy";
import { journalLanguageTags, journalLocales, sectionHref } from "./locale-links";
import { absoluteUrl, makePageMetadata, routeSeo } from "./seo";
import { stickPanelCopy } from "./sticks/panel-copy";
import { tarotWorkspaceCopy } from "./tarot-workspace-copy";
import { toolPageSchema } from "./tool-page-schema";

test("core tools name the actual activity in the English heading", () => {
  assert.equal(stickPanelCopy("en").text.heroTitle, "Draw Chinese Fortune Sticks Online (Guanyin & Kau Cim)");
  assert.equal(compatibilityCopy("en").heading, "BaZi & Astrology Relationship Compatibility Calculator");
  assert.equal(tarotWorkspaceCopy("en").title, "Free Online Tarot Reading (78-Card Spreads)");
  assert.equal(ichingCopy("en").heading, "I Ching Six-Line Casting");
});

test("tool descriptions are concise and the I Ching graph matches the localized answers", () => {
  for (const locale of journalLocales) {
    const c = ichingCopy(locale);
    const descriptions = [
      makePageMetadata({ ...routeSeo.sticks, locale }).description,
      compatibilityCopy(locale).description,
      celestialCopy(locale).tarotDescription,
      c.description,
    ];
    for (const d of descriptions) assert.ok(d && d.length <= 155, `${locale} — ${d}`);
    const url = absoluteUrl(sectionHref("/iching", locale));
    const faqs = ichingFaqs(locale);
    const graph = toolPageSchema({ locale, url, title: c.title, description: c.description, heading: c.heading, faqs })["@graph"];
    assert.deepEqual(graph.map(node => node["@type"]), ["WebPage", "WebApplication", "FAQPage", "BreadcrumbList"]);
    assert.equal(graph[0].inLanguage, journalLanguageTags[locale]);
    assert.deepEqual(graph[3].itemListElement?.map(crumb => crumb.item), [absoluteUrl(sectionHref("/", locale)), url]);
    const questions = graph[2].mainEntity;
    assert.ok(Array.isArray(questions));
    assert.deepEqual(questions.map(item => item.acceptedAnswer.text), [c.manualIntro, c.lineRule, c.noChange]);
  }
});

test("the Shanghai example reproduces the midnight and 23:00 day boundaries", () => {
  const known = { birthDate: "1990-01-01", birthTime: "23:30", cityId: "shanghai-cn", timeKnown: true };
  const unknown = { ...known, timeKnown: false, birthTime: "" };
  const compare = (other: typeof known) => calculateCompatibility(parseCompatibilityInput({
    locale: "en", people: [known, other], mode: "calculate", consent: true,
  }));
  const timed = compare(known).people[0];
  const dateOnly = compare(unknown).people[1];
  assert.equal(timed.pillars.day, "丙寅");
  assert.equal(timed.pillars.hour, "庚子");
  assert.equal(timed.dayElement, "Fire");
  assert.equal(dateOnly.pillars.day, "丙寅");
  assert.equal(dateOnly.pillars.hour, null);
  const lateZi = Solar.fromYmdHms(1990, 1, 1, 23, 30, 0).getLunar().getEightChar();
  lateZi.setSect(1);
  assert.equal(lateZi.getDay(), "丁卯");
  for (const { result } of Object.values(compatibilityConventions)) {
    for (const token of [known.birthDate, known.birthTime, timed.pillars.day, lateZi.getDay()]) assert.ok(result.includes(token));
  }
});
