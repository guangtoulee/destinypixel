import assert from "node:assert/strict";
import { test } from "node:test";
import { chineseReading } from "@/lib/hexagram-learning/annotations";
import { loadHexagramSource } from "@/lib/hexagram-learning/content";
import { hexagramCatalog } from "@/lib/hexagram-learning/metadata";
import { extractPassages } from "@/scripts/iching-focus";
import { castManualLines } from "./cast";
import { resolveFocus } from "./focus";
import { focusLibrary } from "./focus-library";
import passages from "./focus-data/passages.json";

const locales = ["zh", "zh-TW", "en", "ru"] as const;
const focus = (values: string) => resolveFocus(castManualLines([...values].map(Number)), focusLibrary("zh"));

test("Yu to Jin reads the top six of Yu first, with the judgment of Jin for context", () => {
  const { rule, passages: [principal, direction] } = focus("888786");
  assert.match(rule, /最上面的第六爻/);
  assert.deepEqual(principal, {
    number: 16,
    source: "base",
    name: "雷地豫",
    kind: "line",
    position: 6,
    label: "上六",
    classical: "冥豫，成有渝，无咎。",
    plain: "沉迷于享乐，已经糊涂到极点。即使积习已成，肯改过来，仍可免于过失。",
  });
  assert.equal(direction.source, "changed");
  assert.equal(direction.name, "火地晋");
  assert.equal(direction.label, "卦辞");
  assert.match(direction.classical, /^晉：康侯/);
});

test("all six moving lines use the two special texts only for primary Qian and Kun", () => {
  const qian = focus("999999").passages[0];
  const kun = focus("666666").passages[0];
  assert.deepEqual([qian.label, qian.classical], ["用九", "見羣龍无首，吉。"]);
  assert.deepEqual([kun.label, kun.classical], ["用六", "利永貞。"]);
  assert.deepEqual(focus("666966").passages.map(p => [p.source, p.kind]), [["changed", "judgment"]]);
  for (const value of ["777777", "888888"]) assert.equal(focus(value).passages[0].kind, "judgment");
});

test("all 4,096 casts select the correct passage order in each locale, including both four-change static lines", () => {
  for (let mask = 0; mask < 4096; mask++) {
    const values = Array.from({ length: 6 }, (_, i) => 6 + ((mask >> (2 * i)) & 3));
    const cast = castManualLines(values);
    const moving = values.flatMap((value, i) => value === 6 || value === 9 ? [i + 1] : []);
    const fixed = values.flatMap((value, i) => value === 7 || value === 8 ? [i + 1] : []);
    const base = cast.base.number;
    const changed = cast.changed.number;
    const expected = [
      [[base, "judgment"]],
      [[base, moving[0]], [changed, "judgment"]],
      [[base, moving[1]], [base, moving[0]]],
      [[base, "judgment"], [changed, "judgment"]],
      [[changed, fixed[0]], [changed, fixed[1]]],
      [[changed, fixed[0]]],
      base <= 2 ? [[base, "special"]] : [[changed, "judgment"]],
    ][moving.length];
    for (const locale of locales) {
      const result = resolveFocus(cast, focusLibrary(locale));
      assert.ok(result.rule);
      assert.doesNotMatch(result.rule, /[{}]/);
      assert.deepEqual(result.passages.map(p => [p.number, p.position ?? p.kind]), expected);
      for (const p of result.passages) {
        assert.ok(p.name && p.label && p.classical && p.plain);
        assert.equal(p.number, cast[p.source].number);
        if (p.position && locale.startsWith("zh")) {
          const yang = cast[p.source].bitsBottomUp[p.position - 1];
          const labels = yang ? ["初九", "九二", "九三", "九四", "九五", "上九"] : ["初六", "六二", "六三", "六四", "六五", "上六"];
          assert.equal(p.label, labels[p.position - 1]);
        }
      }
    }
  }
});

test("each locale exposes only 450 short texts tied to their actual editorial sources", async () => {
  assert.deepEqual(passages, await extractPassages(), "Regenerate with node --conditions=react-server --import tsx scripts/iching-focus.ts");
  for (const locale of locales) {
    const library = focusLibrary(locale);
    assert.equal(library.entries.length, 64);
    assert.equal(library.entries.flatMap(e => e.originals).length, 450);
    assert.doesNotMatch(JSON.stringify(library), /Legge|Легг|articleMarkdown|\{[a-z_]+\}/iu);
    for (const { id, kingWenNumber } of hexagramCatalog(locale)) {
      const article = await loadHexagramSource(id, locale);
      assert.ok(article);
      const { originals, plain } = library.entries[kingWenNumber - 1];
      const expected = [article.guaci.classical, ...article.lineNotes.map(line => line.classical)];
      if (article.specialStatement) expected.push(article.specialStatement.classical);
      assert.deepEqual(originals, expected);
      assert.equal(plain.length, originals.length);
      if (locale === "zh" || locale === "zh-TW") {
        const source = chineseReading(article, locale);
        const readings = [source.judgment, ...source.lines.map(line => line.plain)];
        if (source.special) readings.push(source.special.plain);
        assert.deepEqual(plain, readings);
      } else {
        for (const text of plain) assert.doesNotMatch(text, /[\u4e00-\u9fff]/u);
      }
    }
  }
});
