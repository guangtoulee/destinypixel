import assert from "node:assert/strict";
import test from "node:test";
import { cities, cityDisplayName, resolveCity, suggestCities } from "./cities";
import { calculateBaziEngine } from "../engines/bazi";
test("report city entry recognizes curated names and aliases, not arbitrary typed cities",()=>{
 assert.equal(cities.length,12);
 for(const text of ["深圳","杭州","乌鲁木齐","Unknown city","","  "]) assert.equal(resolveCity(text),undefined,text);
 for(const text of ["石家庄","Shijiazhuang","shijiazhuang-cn","Shijiazhuang, Hebei, China"]) assert.equal(resolveCity(text)?.id,"shijiazhuang-cn");
 assert.equal(resolveCity("上海")?.timezone,"Asia/Shanghai");
});
test("a recognized typed alias provides the actual city's coordinates to the local calculator",()=>{
 const city=resolveCity("上海")!;
 const result=calculateBaziEngine({name:"Fixture",gender:"female",locale:"en",birthDate:"1990-05-12",birthTime:"09:30",city});
 assert.ok(result.pillars.day);assert.ok(result.trueSolarTime.isoLike);
});

test("every displayed report city round trips, partial names never choose a birthplace", () => {
  for (const city of cities) {
    for (const locale of ["en", "zh", "zh-TW", "ru"] as const) {
      const label = cityDisplayName(city, locale);
      assert.equal(resolveCity(`  ${label.toUpperCase()} `)?.id, city.id);
    }
  }
  for (const text of ["s", "New", "China", "市", "北", "United", "Shang", "Shangh"]) {
    assert.equal(resolveCity(text), undefined, text);
  }
  for (const text of ["台北市", "臺北市", "台北", "臺北", "Taipei City"]) assert.equal(resolveCity(text)?.id, "taipei-tw");
  assert.equal(resolveCity("廣州市")?.id, "guangzhou-cn");
  assert.equal(resolveCity("石家莊市")?.id, "shijiazhuang-cn");
});

test("birthplace suggestions use local names across scripts and never confirm fragments", () => {
  for (const [query, id] of [
    ["石家", "shijiazhuang-cn"], ["shí jiā", "shijiazhuang-cn"], ["廣", "guangzhou-cn"],
    ["  NEW y", "new-york-us"], ["Лос Ан", "los-angeles-us"], ["pei", "taipei-tw"],
  ]) {
    assert.equal(suggestCities(query)[0]?.id, id, query);
    assert.equal(resolveCity(query), undefined, query);
  }
  assert.deepEqual(suggestCities(""), cities);
  assert.deepEqual(suggestCities("unknown location"), []);
  assert.equal(suggestCities("北")[0].id, "beijing-cn");
  assert.ok(suggestCities("北").some(city => city.id === "taipei-tw"));
  for (const city of cities) {
    for (const query of [city.id, city.label, ...city.aliases, cityDisplayName(city, "zh-TW"), cityDisplayName(city, "ru")]) {
      assert.equal(suggestCities(query).filter(match => city === match).length, 1);
    }
  }
});
