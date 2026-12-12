import assert from "node:assert/strict";
import { test } from "node:test";
import {
  calculateCompatibility,
  type CompatibilityInput,
} from "@/lib/compatibility/model";
import { orbitFacts } from "./compatibility-orbits-art";

function makePair(a: boolean, b: boolean) {
  const people: CompatibilityInput["people"] = [
    {
      birthDate: "1991-03-21",
      birthTime: a ? "10:35" : "",
      timeKnown: a,
      cityId: "new-york-us",
    },
    {
      birthDate: "1993-10-04",
      birthTime: b ? "17:20" : "",
      timeKnown: b,
      cityId: "shanghai-cn",
    },
  ];
  return calculateCompatibility({
    people,
    locale: "en",
    consent: true,
    mode: "calculate",
  });
}
test("each selected theme lights its own planets and preserves both partners' longitudes", () => {
  const pair = makePair(true, true);
  const expected = [["Sun"], ["Mercury"], ["Venus", "Moon"], ["Moon", "Mars"]];
  pair.dimensions.forEach(({ id }, index) => {
    const facts = orbitFacts(pair, id);
    for (const [i, person] of facts.entries()) {
      assert.equal(person.pillar, pair.people[i].pillars.day);
      assert.deepEqual(
        person.lights.map((x) => x.body),
        expected[index],
      );
      for (const { body, placement } of person.lights)
        assert.deepEqual(
          placement,
          pair.people[i].planets.find((p) => p.body === body),
        );
    }
  });
});
test("missing either time suppresses both partners' orbital markers and uses only known element counts", () => {
  for (const [a, b] of [
    [true, false],
    [false, true],
    [false, false],
  ]) {
    const pair = makePair(a, b);
    for (const { id } of pair.dimensions) {
      for (const [i, p] of orbitFacts(pair, id).entries()) {
        assert.deepEqual(p.lights, []);
        const elements = pair.people[i].elements;
        const total = Object.values(elements).reduce((sum, n) => sum + n, 0);
        for (const { element, portion } of p.distribution)
          assert.equal(portion, elements[element] / total);
      }
    }
  }
});
