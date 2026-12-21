import assert from "node:assert/strict";
import test from "node:test";
import { getStickSign } from "./catalog";
import { guanyinLots, validLot, guanyinLookup } from "./guanyin";
import { indexableGuanyin, publishedGuanyin, eligible, guideWords, overlap, phrases } from "./guanyin-publication";
import { guanyinGuides } from "./guanyin-guides";
import sitemap from "@/app/sitemap";

test("the Guanyin edition has 100 independent poems, with matching localized readings", () => {
  assert.equal(guanyinLots.length, 100);
  const digits = "零一二三四五六七八九";
  for (const [i, row] of guanyinLots.entries()) {
    const n = i + 1;
    assert.equal(row.n, n);
    const numeral = n === 100 ? "一百" : (n >= 20 ? digits[Math.floor(n/10)] : "") + (n >= 10 ? "十" : "") + (n%10 ? digits[n%10] : "");
    assert.equal(row.url, "https://www.ctc.org.hk/chim/觀音籤-第" + numeral + "籤/");
    assert.equal(row.verse.length,4);
    assert.ok(row.verse.every(v => v.length >= 5));
    assert.equal(getStickSign("guanyin", n,"zh").poem.replace(/[，。]/g,""),row.verse.join(""));
    assert.equal(getStickSign("guanyin", n,"zh-TW").level,row.grade);
    assert.equal(getStickSign("guanyin", n,"en").poem,row.en);
    assert.equal(validLot(String(n)),n);
    assert.ok(guanyinLookup(n).endsWith("number="+n+"#oracle-reading"));
  }
  for (const locale of ["en","zh","zh-TW","ru"] as const) {
    const entries = guanyinLots.map(({n}) => getStickSign("guanyin",n,locale));
    for (const field of ["poem","plain","advice"] as const) {
      assert.equal(new Set(entries.map(e=>e[field])).size,100,locale + " " + field);
    }
  }
  assert.match(getStickSign("guanyin",10,"en").poem,/lamp/);
  assert.match(getStickSign("guanyin",33,"en").sourceNote,/10/);
  for (const invalid of ["-1","3.0","00","01","0","101","1a","3?","2027",undefined]) assert.equal(validLot(invalid),undefined);
});

test("only verified long English readings qualify for the first sitemap cohort", () => {
  assert.deepEqual(publishedGuanyin, guanyinLots.map(row => row.n));
  assert.equal(new Set(Object.values(guanyinGuides).map(g => g.faq[0])).size, 100);
  const paragraphs = Object.values(guanyinGuides).flatMap(g => g.reading);
  assert.equal(new Set(paragraphs).size, paragraphs.length);
  assert.deepEqual(indexableGuanyin,guanyinLots.filter(row=>row.grade==="上籤").slice(0,20).map(row=>row.n));
  const urls = new Set(sitemap().map(entry=>new URL(entry.url).pathname));
  for (const {n} of guanyinLots) {
    assert.equal(urls.has("/sticks/guanyin/"+n),indexableGuanyin.includes(n));
    assert.ok(eligible(n), "Check length, source or text similarity for Guanyin " + n);
    assert.ok(guanyinGuides[n].reading.length >= 3);
    assert.ok(guanyinGuides[n].questions.every(q => q.trim().endsWith("?")));
    const wc = guideWords(n).length;
    assert.ok(wc>=400 && wc<=700);
    assert.equal(guanyinGuides[n].questions.length,4);
    assert.equal(guanyinGuides[n].faq.length,2);
  }
  assert.equal(overlap(phrases(guideWords(1)),phrases(guideWords(1))),1);
  assert.equal(overlap(new Set(["a","b"]),new Set(["a","c"])),0.5);
  assert.equal(eligible(0),false);
  assert.equal(eligible(101),false);
});
