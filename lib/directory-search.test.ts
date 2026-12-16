import assert from "node:assert/strict";
import test from "node:test";
import { findItems, type SearchItem } from "./directory-search";

const item = (title: string, terms: string, href: string, tool?: string): SearchItem =>
  ({ title, terms, href, section: "Library", topics: tool ? undefined : ["learning"], tool });
const catalogue = [
  item("Jia Zi and the beginning", "jia-zi-day-pillar", "/journal/jia-zi"),
  item("Two of cups", "connection takes reaching out", "/journal/tarot-two-of-cups"),
  item("Rising signs", "上升星座", "/journal/sun-moon-rising"),
  item("Interactive birth chart", "rising sign 上升星座", "/astrology", "astrology"),
  item("月老靈籤", "月老签 月老籤 yue lao", "/sticks?locale=zh-TW&type=yuelao", "sticks"),
  item("I Ching", "易經", "/iching", "iching"),
  item("Карты Таро", "tarot 塔罗", "/tarot", "tarot"),
];
const get = (query: string) => findItems(catalogue, query, "all");

test("directory respects scripts, pinyin tones and punctuation", () => {
  for (const phrase of ["Jia-Zi", "JIAZI", "jiǎ zǐ", "Jia zi"]) assert.equal(get(phrase)[0]?.href, "/journal/jia-zi");
  for (const phrase of ["月老籤", "月老签", "月老靈籤", "yue lao"]) assert.equal(get(phrase)[0]?.tool, "sticks");
  assert.equal(get("ТАРО")[0]?.tool, "tarot");
  assert.deepEqual(get(" ...  "), []);
  assert.deepEqual(get("I Ching").map(row => row.href), ["/iching"]);
});

test("direct tool wins before explanatory material but journal and topic scope are respected", () => {
  for (const term of ["rising sign", "上升星座"]) {
    assert.equal(get(term)[0]?.href, "/astrology");
    assert.deepEqual(findItems(catalogue, term, "journal").map(item => item.href), ["/journal/sun-moon-rising"]);
    assert.equal(findItems(catalogue, term, "tools").length, 1);
    assert.deepEqual(findItems(catalogue, term, "all", "learning"), findItems(catalogue, term, "journal"));
    assert.deepEqual(findItems(catalogue, term, "journal", "other"), []);
  }
});

test("hexagram number is exact, including full-width digits, Chinese numbers and padded slugs", () => {
  const hexagrams = Array.from({length:64}, (_,i) =>
    item("Lesson", "hexagram", `/journal/hexagram-${String(i + 1).padStart(2,"0")}?locale=zh`)).reverse();
  for (let i = 1; i <= 64; i++) {
    for (const text of [`hexagram ${i}`,`第${i}卦`,`гексаграмма ${i}`]) {
      assert.deepEqual(findItems(hexagrams, text, "journal"), [hexagrams[64 - i]]);
      assert.deepEqual(findItems(hexagrams, text, "tools"), []);
    }
  }
  for (const [q,n] of [["第一卦",1],["十卦",10],["第十一卦",11],["易經第六十四卦",64],["Hexagram #１",1],["第０８卦",8]] as const) {
    assert.deepEqual(findItems(hexagrams,q,"journal"), [hexagrams[64 - n]]);
  }
  for (const q of ["hexagram 0","第六十五卦","第十十卦"]) assert.deepEqual(findItems(hexagrams,q,"journal"), []);
});
