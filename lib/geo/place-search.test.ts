import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { calculateNatalChart, parseNatalInput } from "../celestial/astrology";
import { buildOrbitData } from "../celestial/orbit-data";
import { civilDateWindow } from "../compatibility/date-window";
import { calculateCompatibility, parseCompatibilityInput } from "../compatibility/model";
import { calculateDestiny } from "../destinyCalculator";
import type { ReportLocale } from "../report-i18n";
import { cities } from "./cities";
import { matchPlaces, placePath } from "./place-search";
import { serverCityById } from "./server-city";

function lookup(query: string, locale: ReportLocale = "zh") {
  const path = placePath(query);
  assert.match(path, /^\/places\/[0-9a-f]{12}\/\d+\.json$/);
  return matchPlaces(JSON.parse(readFileSync("public" + path, "utf8")), query, locale);
}

test("full names, alternative scripts, Chinese county and district names resolve to the same reference points", () => {
  assert.equal(placePath("  /?# "), "");
  for (const query of ["馆陶", "館陶縣", "Guǎn Táo", "邯郸馆陶县", "河北省邯郸市馆陶县"]) {
    assert.equal(lookup(query).unique?.city.id, "gn-1800047", query);
  }
  assert.equal(lookup("深圳市南山区").unique?.text, "南山区");
  assert.equal(lookup("上海市浦东新区").items.length, 1);
  assert.equal(lookup("桃園市", "zh-TW").unique?.city.timezone, "Asia/Taipei");
  assert.equal(lookup("新北市", "zh-TW").unique?.text, "新北市");
  assert.equal(lookup("石家庄市长安区").unique?.area.includes("石家庄"), true);
  assert.equal(lookup("朝阳区").ambiguous, true);
  assert.equal(lookup("shijia").unique, undefined);
  assert.deepEqual(lookup("xNoSuchPlace723986").items, []);
});

test("prefecture names, administrative suffixes and alternate scripts retain the intended districts", () => {
  for (const [query, district] of [
    ["青岛市市北区", "市北区"], ["山东省青岛市市南区", "市南区"],
    ["重庆市渝中区", "渝中区"], ["重庆市万州区", "万州区"], ["上海闵行区", "闵行区"],
    ["保定市徐水县", "徐水区"], ["保定市徐水区", "徐水区"], ["广东省深圳市南山区", "南山区"],
    ["新北市板橋區", "板桥区"], ["臺北市信義區", "信义区"], ["台湾台北市信义区", "信义区"],
    ["臺中市西屯區", "西屯区"], ["香港油尖旺區", "油尖旺区"], ["澳門花地瑪堂區", "花地玛堂区"],
    ["大阪府大阪市", "大阪市"], ["埼玉県さいたま市", "Saitama"],
  ]) {
    const selected = lookup(query).unique;
    assert.equal(selected?.text, district, query);
    assert.deepEqual(serverCityById(selected!.city.id), selected!.city, query);
  }
  assert.equal(lookup("信義區").ambiguous, true);
  assert.equal(lookup("長安區").ambiguous, true);
});

test("the browser and the trusted city pack agree on coordinates and IANA zones across continents", () => {
  for (const [query, zone] of [
    ["深圳市", "Asia/Shanghai"], ["杭州市", "Asia/Shanghai"], ["日本东京", "Asia/Tokyo"],
    ["मुंबई", "Asia/Kolkata"], ["さいたま市", "Asia/Tokyo"], ["서울특별시", "Asia/Seoul"],
    ["دبي", "Asia/Dubai"], ["Kathmandu", "Asia/Kathmandu"], ["Уфа", "Asia/Yekaterinburg"],
    ["Nairobi", "Africa/Nairobi"], ["São Paulo, Brazil", "America/Sao_Paulo"],
    ["Berlin, Germany", "Europe/Berlin"], ["Portland, Oregon", "America/Los_Angeles"],
    ["Sydney, Australia", "Australia/Sydney"], ["Seattle WA", "America/Los_Angeles"],
  ]) {
    for (const locale of ["en", "zh", "zh-TW", "ru"] as const) {
      const place = lookup(query, locale).unique;
      assert.ok(place, query);
      assert.equal(place.city.timezone, zone, query);
      assert.deepEqual(serverCityById(place.city.id), place.city, query);
    }
  }
  for (const city of cities) {
    assert.equal(serverCityById(city.id), city);
    assert.deepEqual(lookup(city.label, "en").items.find(v => v.city.id === city.id)?.city, city);
  }
});

test("a name or clock shared by multiple places is never silently accepted", () => {
  for (const q of ["London", "Springfield", "Paris", "乌鲁木齐市", "深圳"]) {
    const list = lookup(q);
    assert.equal(list.ambiguous, true, q);
    assert.equal(list.unique, undefined, q);
  }
  assert.equal(lookup("London, UK").unique?.city.timezone, "Europe/London");
  assert.equal(lookup("London, Ontario").unique?.city.timezone, "America/Toronto");
  assert.equal(lookup("加拿大伦敦").unique?.city.id, "gn-6058560");
  const choices = lookup("新疆维吾尔自治区乌鲁木齐市").items;
  assert.deepEqual(choices.map(x => x.city.timezone), ["Asia/Shanghai", "Asia/Urumqi"]);
  for (const c of choices) assert.deepEqual(serverCityById(c.city.id), c.city);
  for (const id of [null, "gn-1795565-xj", "gn-1529102", "gn-1529102-xx", "gn-1816670", "gn-099", "__proto__", "../places.bin", "gn-999999999", 1795565]) {
    assert.equal(serverCityById(id), undefined);
  }
});

test("new city identifiers work in natal, orbit and Ultra calculations without trusting client coordinates", () => {
  const place = lookup("Kathmandu").unique!;
  const raw = { cityId: place.city.id, latitude: 0, longitude: 0, timezone: "UTC", birthDate: "2001-01-15", birthTime: "12:00" };
  const input = parseNatalInput(raw, serverCityById(raw.cityId)).input;
  assert.throws(() => parseNatalInput(raw, serverCityById("gn-1795565")));
  const chart = calculateNatalChart(input);
  assert.equal(chart.timezone, "Asia/Kathmandu");
  assert.equal(chart.latitude, place.city.latitude);
  assert.equal(chart.longitude, place.city.longitude);
  assert.equal(Date.parse(chart.utc), Date.parse("2001-01-15T06:15:00Z"));
  const orbit = buildOrbitData(chart, parseNatalInput(raw, place.city).input);
  assert.equal(orbit.pillars.length, 4);
  assert.equal(orbit.planets.length, 10);
  const ultra = calculateDestiny({ birthDate: raw.birthDate, birthTime: raw.birthTime, birthplace: raw.cityId, gender: "female" });
  assert.equal(ultra.chart.city.timezone, "Asia/Kathmandu");
  assert.equal(ultra.chart.city.longitude, place.city.longitude);
});

test("unknown-time comparisons keep the real local day, including 23- and 25-hour DST days", () => {
  const cityId = lookup("Seattle").unique!.city.id;
  for (const [date, hours] of [["2024-03-10", 23], ["2024-11-03", 25]] as const) {
    const window = civilDateWindow(date, cityId, "en");
    assert.equal(window.end - window.start, hours * 3600000);
  }
  for (const timeKnown of [true, false]) {
    const pair = parseCompatibilityInput({ consent: true, locale: "zh", mode: "calculate", people: [
      { birthDate: "1995-01-03", birthTime: "10:15", cityId, timeKnown },
      { birthDate: "1997-05-15", birthTime: "13:45", cityId: "gn-1800047" },
    ] });
    const result = calculateCompatibility(pair);
    assert.equal(result.mode, timeKnown ? "full" : "date-only");
    if (!timeKnown) {
      assert.equal(pair.people[0].birthTime, "");
      assert.equal(result.people[0].pillars.hour, null);
      assert.equal(result.people[0].planets.length, 0);
    }
  }
});
