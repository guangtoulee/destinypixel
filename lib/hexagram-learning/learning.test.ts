import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { castOracle } from "@/lib/oracle/cast";
import { kingWenFromBits,kingWenFromCast,hexagramNumber,hexagramSymbol } from "./identity";
import { hexagramHref } from "./paths";
import { hexagramCatalog,hexagramMetadata,hexagramSitemap } from "./metadata";
import { loadHexagramArticle, loadHexagramSource } from "./content";
import identities from "@/content/hexagrams/identities.verified.json";
import manifest from "@/content/hexagrams/provenance.json";
import sampleRevisions from "@/content/encyclopedia-samples-20261011/revisions.json";
import { readFileSync } from "node:fs";
import { journalLocales } from "@/lib/journal-locales";
test("all 64 verified bottom-up patterns uniquely resolve to their actual King Wen identity",()=>{
 const patterns=new Set<string>(),numbers=new Set<number>();
 for(const h of identities.hexagrams){const n=kingWenFromBits(h.linesBottomUp);assert.equal(n,h.kingWenNumber);assert.equal(kingWenFromCast(h.linesBottomUp.map(bit=>({yang:bit===1}))),n);assert.equal(hexagramNumber(h.id),n);assert.equal(hexagramSymbol(n!),h.unicode);patterns.add(h.linesBottomUp.join(""));numbers.add(n!);}
 assert.equal(patterns.size,64);assert.equal(numbers.size,64);
 for(const [bits,n] of [["111000",11],["000111",12],["101010",63],["010101",64]] as const)assert.equal(kingWenFromBits([...bits].map(Number)),n);
 for(const bits of [[],[1,1,1],[-1,0,1,0,1,0],[1,1,1,1,1,2]])assert.equal(kingWenFromBits(bits),undefined);
 for(const slug of ["hexagram-00","hexagram-65","hexagram-1","hexagram-11-extra","constructor"])assert.equal(hexagramNumber(slug),undefined);
});
test("all 256 source manuscripts retain approved hashes except the two explicitly receipted Tai samples",async()=>{
 const samplePaths=new Set(["content/hexagrams/en/hexagram-11.json","content/hexagrams/zh/hexagram-11.json"]);
 const records:Record<string,{fileSha256:string;articleMarkdownSha256:string;previousFileSha256:string}>=sampleRevisions.records;
 const digest=(raw:string|Buffer)=>createHash('sha256').update(raw).digest('hex');
 for(const locale of journalLocales)for(const h of identities.hexagrams){
  const a=await loadHexagramSource(h.id,locale);assert.ok(a);assert.equal(a.locale,locale);assert.equal(a.id,h.id);assert.deepEqual(a.linesBottomUp,h.linesBottomUp);assert.equal(a.lineNotes.length,6);
  const key=`${locale}/${h.id}` as keyof typeof manifest.articleMarkdownSha256,path=`content/hexagrams/${locale}/${h.id}.json`;
  let approved=manifest.articleMarkdownSha256[key];
  if(samplePaths.has(path)){
   assert.ok(Object.hasOwn(records,path),`Missing explicit sample receipt: ${path}`);
   const record=records[path],previous=readFileSync(`content/encyclopedia-samples-20261011/previous/${path}`);
   assert.equal(digest(previous),record.previousFileSha256);
   assert.equal(digest(JSON.parse(previous.toString()).articleMarkdown),approved,`Historical approval changed: ${path}`);
   assert.equal(digest(readFileSync(path)),record.fileSha256);
   approved=record.articleMarkdownSha256;
  }
  assert.equal(digest(a.articleMarkdown),approved,path);
 }
 for(const id of ["constructor","__proto__","../hexagram-01","hexagram-65"])assert.equal(await loadHexagramArticle(id,"en"),undefined);
});
test("directory and 256 editions have reciprocal canonical URLs and one brand suffix",()=>{
 const routes=hexagramSitemap();assert.equal(routes.length,260);assert.equal(new Set(routes.map(x=>x.url)).size,260);
 for(const n of [undefined,...identities.hexagrams.map(h=>h.kingWenNumber)])for(const locale of journalLocales){const m=hexagramMetadata(locale,n);assert.equal(m.alternates?.canonical,hexagramHref(n,locale));assert.equal(Object.keys(m.alternates?.languages??{}).length,5);assert.match(JSON.stringify(m.title),/ \| DestinyPixel/);}
 for(const n of [0,65,1.5,NaN])assert.equal(hexagramHref(n,"en"),undefined);
});
test("learning lookup preserves released cast seeds, six-line values and Tarot draws",()=>{
 const fixtures=[{question:"How can I approach this?",seed:1596815601,lines:[7,8,7,8,6,7],tarot:["tower","four-of-cups","star"]},{question:"我该如何准备？",seed:3515122148,lines:[8,7,7,8,7,7],tarot:["two-of-swords","wheel","two-of-cups"]},{question:"Как подготовиться?",seed:822001832,lines:[7,8,7,8,7,7],tarot:["wheel","star","knight-of-pentacles"]}];
 for(const f of fixtures){const a=castOracle({question:f.question,questionTime:"2026-10-07T12:00:00Z",birthDate:"1990-01-15",domain:"work"});assert.equal(a.seed,f.seed);assert.deepEqual(a.lines.map(l=>l.value),f.lines);assert.deepEqual(a.tarot.map(t=>t.id),f.tarot);assert.ok(kingWenFromCast(a.lines));}
});

test("published readings preserve the source text outside the edited passages", async () => {
  for (const locale of journalLocales) {
    const examples = new Set<string>();
    for (const item of hexagramCatalog(locale)) {
      const raw = await loadHexagramSource(item.id, locale);
      const live = await loadHexagramArticle(item.id, locale);
      assert.ok(raw && live);
      assert.equal(live.title, item.title);
      assert.equal(live.plainSummary, item.plainSummary);
      if (locale === "ru") {
        assert.deepEqual(live, raw);
        continue;
      }
      const passages = (a: typeof live) => [
        a.plainSummary, ...a.introduction, a.modernExample.title, ...a.modernExample.paragraphs, a.closing, a.subtitle ?? a.title,
      ];
      const original = passages(raw).reverse();
      let restored = live.articleMarkdown;
      passages(live).reverse().forEach((text, index) => {
        assert.notEqual(text, original[index]);
        assert.ok(restored.includes(text), item.id + "/" + locale);
        restored = restored.replace(text, () => original[index]);
      });
      assert.equal(restored, raw.articleMarkdown);
      assert.deepEqual(live.lineNotes, raw.lineNotes);
      assert.deepEqual(live.guaci, raw.guaci);
      assert.deepEqual(live.sourceIds, raw.sourceIds);
      examples.add(live.modernExample.title);
    }
    if (locale !== "ru") assert.equal(examples.size, 64);
  }
});
