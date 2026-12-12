import assert from "node:assert/strict";
import test from "node:test";
import { heavenlyStemPlanetMap, type HeavenlyStem } from "@/lib/core/mappings";
import { calculateNatalChart, parseNatalInput } from "./astrology";
import { buildOrbitData, demoOrbitData } from "./orbit-data";

const { input } = parseNatalInput({
  birthDate: "2002-04-15",
  birthTime: "18:30",
  cityId: "shanghai-cn",
  locale: "zh",
});
const chart = calculateNatalChart(input);

test("orbit demo matches the London chart and counts each visible stem and branch", () => {
  const data = demoOrbitData();
  assert.deepEqual(data.pillars, ["庚午", "辛巳", "庚辰", "壬午"]);
  assert.deepEqual(data.balance, [0, 3, 1, 3, 1]);
  assert.equal(data.planets.length, 10);
  assert.equal(data.planets[0].body, "Sun");
  assert.equal(data.planets[0].longitude.toFixed(2), "54.36");
  assert.equal(data.planets[0].house, 10);
  assert.equal(data.ascendant.toFixed(2), "143.36");
});

test("a new chart preserves planet order, whole-sign houses and all four stem associations", () => {
  const data = buildOrbitData(chart, input);
  assert.deepEqual(data.pillars, ["壬午", "甲辰", "癸丑", "辛酉"]);
  assert.deepEqual(data.balance, [1, 1, 2, 2, 2]);
  assert.equal(data.ascendant, chart.ascendant);
  assert.deepEqual(
    data.planets,
    chart.placements.map((p) => ({ body: p.body, longitude: p.longitude, house: p.house })),
  );
  assert.deepEqual(
    data.pillars.map((p) => {
      const body = heavenlyStemPlanetMap[p[0] as HeavenlyStem];
      return data.planets.find((planet) => planet.body === body)?.body;
    }),
    ["Neptune", "Jupiter", "Pluto", "Mercury"],
  );
});

test("the visual payload omits raw dates, places, identity, and ancillary chart fields", () => {
  const data = buildOrbitData(chart, { ...input, name: "Private example" });
  assert.deepEqual(Object.keys(data).sort(), ["ascendant", "balance", "pillars", "planets"]);
  for (const planet of data.planets) {
    assert.deepEqual(Object.keys(planet).sort(), ["body", "house", "longitude"]);
  }
  const json = JSON.stringify(data);
  for (const field of ["Private example", input.birthDate, input.birthTime, input.city.id, chart.utc, chart.timezone]) {
    assert.ok(!json.includes(field));
  }
});

test("a stale chart cannot be combined with another time or place", () => {
  assert.throws(() => buildOrbitData(chart, { ...input, birthTime: "18:45" }), /ORBIT_CHART_MISMATCH/);
  const { input: beijing } = parseNatalInput({ ...input, cityId: "beijing-cn" });
  assert.throws(() => buildOrbitData(chart, beijing), /ORBIT_CHART_MISMATCH/);
});
