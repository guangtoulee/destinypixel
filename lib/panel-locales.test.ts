import assert from "node:assert/strict";
import test from "node:test";
import { atelierPanelCopy } from "./atelier-panel-copy";
import { celestialCopy } from "./celestial/copy";
import { compatibilityPanelCopy } from "./compatibility/panel-copy";
import { gemstoneLibrary } from "./energy-style";
import { insightPanelCopy } from "./insight-panel-copy";
import { toTraditional } from "./journal-locales";
import { tarotDeck } from "./oracle/cast";

const languages = ["en", "zh", "zh-TW", "ru"] as const;

test("the birth comparison and the chart use the same 12 sign names in each language", () => {
  for (const locale of languages) {
    const { signLabels } = compatibilityPanelCopy(locale);
    assert.equal(Object.keys(signLabels).length, 12);
    assert.deepEqual(Object.keys(signLabels), [...celestialCopy("en").signs]);
    assert.deepEqual(Object.values(signLabels), [...celestialCopy(locale).signs]);
    assert.ok(Object.values(signLabels).every(sign => sign.trim()));
  }
});

test("switching the bracelet language preserves the full palette and bead identifiers", () => {
  for (const locale of languages) {
    const panel = atelierPanelCopy(locale);
    assert.deepEqual(Object.keys(panel.stones), gemstoneLibrary.map(s => s.id));
    assert.equal(Object.keys(panel.elements).length, 5);
    for (const stone of gemstoneLibrary) {
      const label = panel.stones[stone.id];
      const name = locale === "zh-TW" ? toTraditional(stone.name.zh) : stone.name[locale];
      assert.equal(label.name, name);
      assert.ok(label.aura.trim());
    }
  }
});

test("traditional Chinese translates observation labels while retaining original option values", () => {
  for (const mode of ["palm", "face", "oracle"] as const) {
    const simplified = insightPanelCopy("zh", mode);
    const traditional = insightPanelCopy("zh-TW", mode);
    assert.equal(traditional.copy.guide, toTraditional(simplified.copy.guide));
    assert.ok(Object.keys(simplified.options).length > 0);
    for (const [key, options] of Object.entries(simplified.options)) {
      assert.deepEqual(traditional.options[key], options.map(({ value, label }) => (
        { value, label: toTraditional(label) }
      )));
    }
    if (mode === "oracle") {
      for (const card of tarotDeck) {
        assert.equal(traditional.traditional[card.zh], toTraditional(card.zh));
      }
    } else {
      assert.deepEqual(traditional.traditional, {});
    }
    for (const locale of ["en", "ru", "zh"] as const) {
      const panel = insightPanelCopy(locale, mode);
      assert.deepEqual(panel.traditional, {});
      assert.ok(panel.copy.guide.trim());
    }
  }
});
