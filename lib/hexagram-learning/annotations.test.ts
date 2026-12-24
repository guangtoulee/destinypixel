import test from "node:test";
import assert from "node:assert/strict";
import { hexagramCatalog, hexagramMetadata } from "./metadata";
import { loadHexagramArticle } from "./content";
import { chineseReading, folkReading } from "./annotations";
import { articleHeading } from "./names";
import folk from "@/content/hexagrams/jin-qian-ke.json";
import notes from "@/content/hexagrams/zhouyi-notes.json";

test("names and cast order include the manuscript corrections and the opposite pair Tai/Pi", async () => {
  const cn = hexagramCatalog("zh");
  const tw = hexagramCatalog("zh-TW");
  for (const [n, name] of [
    [1, "乾为天"],
    [2, "坤为地"],
    [3, "水雷屯"],
    [4, "山水蒙"],
    [11, "地天泰"],
    [12, "天地否"],
    [36, "地火明夷"],
    [40, "雷水解"],
    [53, "风山渐"],
    [57, "巽为风"],
    [63, "水火既济"],
    [64, "火水未济"],
  ] as const) {
    assert.equal(cn[n - 1].displayName, name);
    assert.equal(articleHeading(cn[n - 1], "zh"), "第" + n + "卦 " + name);
  }
  assert.equal(tw[30].displayName, "澤山咸");
  assert.equal(tw[31].displayName, "雷風恆");
  assert.equal(tw[52].displayName, "風山漸");
  for (const e of cn) {
    const a = await loadHexagramArticle(e.id, "zh");
    assert.ok(a);
    const expected =
      a.upperTrigram.id === a.lowerTrigram.id
        ? a.upperTrigram.name + "为" + a.upperTrigram.image
        : a.upperTrigram.image + a.lowerTrigram.image + a.name;
    assert.equal(e.displayName, expected);
    assert.equal(hexagramMetadata("zh", e.kingWenNumber).openGraph?.title, articleHeading(e, "zh"));
  }
});

test("Chinese editions align every line with the original and cite the Chinese texts", async () => {
  assert.equal(Object.keys(notes).length, 64);
  for (const locale of ["zh", "zh-TW"] as const) {
    const readings = new Set<string>();
    for (const { id, kingWenNumber: n } of hexagramCatalog(locale)) {
      const a = await loadHexagramArticle(id, locale);
      assert.ok(a);
      const result = chineseReading(a, locale);
      assert.match(result.benyiUrl, /原本周易本義.+卷0[1-6]#葉/);
      assert.match(result.classicUrl, /周易\/.+&oldid=/);
      assert.doesNotMatch(JSON.stringify(result), /legge|理雅各|鹹卦|undefined/i);
      for (const part of [result.image, result.commentary, result.plainImage, result.judgment])
        assert.ok(part.trim());
      assert.equal(result.lines.length, 6);
      assert.equal(Boolean(result.special), n === 1 || n === 2);
      if (result.special) assert.ok(result.special.xiang);
      result.lines.forEach((line, i) => {
        assert.equal(line.position, i + 1);
        assert.equal(line.classical, a.lineNotes[i].classical);
        assert.ok(line.xiang.trim() && line.plain.trim());
        readings.add(line.plain);
      });
    }
    assert.equal(readings.size, 384);
  }
});

test("64 Jin Qian Ke poems have four intact lines and separate folk retellings", () => {
  assert.deepEqual(
    Object.keys(folk),
    hexagramCatalog("zh").map((x) => x.id),
  );
  const verses = new Set<string>();
  for (const { id } of hexagramCatalog("zh")) {
    for (const locale of ["zh", "zh-TW", "en"] as const) {
      const item = folkReading(id, locale);
      assert.ok(item.image.length && item.meaning.length && item.scene.length);
      assert.equal(item.verse.length, 4);
      assert.equal(item.verse.join(""), folk[id as keyof typeof folk].verse);
      verses.add(item.verse.join(""));
    }
  }
  assert.equal(verses.size, 64);
  assert.equal(folkReading("hexagram-53", "zh").image, "俊鸟出笼");
  assert.equal(folkReading("hexagram-63", "zh").image, "金榜题名");
});
