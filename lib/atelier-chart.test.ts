import { test } from "node:test";
import assert from "node:assert/strict";
import { atelierFocus, crystalChartPath, crystalTrio } from "./atelier-chart";
import { atelierGuides } from "./atelier-guide";
import { atelierPanelCopy } from "./atelier-panel-copy";
import { braceletPalette, editBracelet, startingBoard, stoneById } from "./bracelet-board";
import { energyElements } from "./energy-style";
import { journalLocales } from "./locale-links";

test("incoming element presets select the same filter as older focus links", () => {
  for (const element of energyElements) {
    assert.equal(atelierFocus(" " + element.toLowerCase() + " "), element);
    assert.equal(atelierFocus(undefined, element), element);
    assert.equal(atelierFocus(element, "invalid"), element);
  }
  assert.equal(atelierFocus("metal", "Wood"), "Metal");
  assert.equal(atelierFocus("invalid", "Wood"), "Wood");
  assert.equal(atelierFocus("invalid"), "All");
  assert.equal(atelierFocus(undefined), "All");
});

test("all four public charts use actual stones in the matching filter and share only the language", () => {
  assert.deepEqual(new Set(crystalTrio.map(item => item.element)), new Set(energyElements));
  for (const locale of journalLocales) {
    const panel = atelierPanelCopy(locale);
    const guide = atelierGuides[locale];
    const path = crystalChartPath(locale);
    assert.equal(path, `/atelier${locale === "en" ? "" : "?locale=" + locale}#crystal-guide`);
    for (const { element, ids } of crystalTrio) {
      assert.ok(guide.chart.colors[element]);
      assert.ok(guide.chart.pairing[element]);
      for (const id of ids) {
        assert.equal(stoneById.get(id)?.element, element);
        assert.ok(panel.stones[id].name);
      }
    }
    assert.equal(guide.lessons.length, 4);
    assert.equal(guide.faqs.length, 4);
    assert.ok(guide.note);
  }
  assert.equal(atelierGuides.en.faqs[0].q, "Do I need a missing element crystal bracelet or a favorable element (Yong Shen)?");
});

test("the two examples in the bracelet guide reproduce the live board", () => {
  const sample = editBracelet(startingBoard, { type: "sample" }).board;
  assert.equal(sample.count, 18);
  assert.equal(sample.size, 10);
  assert.deepEqual(sample.ids, ["lapis", "lapis", "lapis", "clear-quartz", "lapis", "lapis", "lapis", "clear-quartz", "tiger-eye"]);
  const trial = braceletPalette(["jade", "jade", "jade", "jade", "garnet"]);
  assert.equal(trial.find(part => part.element === "Wood")?.percent, 80);
  assert.equal(trial.find(part => part.element === "Fire")?.percent, 20);
});
