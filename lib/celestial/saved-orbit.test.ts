import test from "node:test";
import assert from "node:assert/strict";
import { calculateNatalChart, parseNatalInput } from "./astrology";
import { buildOrbitData } from "./orbit-data";
import { buildSavedOrbit } from "./saved-orbit";

test("saved Star Loom restores the original local civil date across zones and DST", () => {
  for (const cityId of ["london-uk", "shanghai-cn", "custom"]) {
    const { input } = parseNatalInput({
      birthDate: "2001-07-15",
      birthTime: "00:08",
      cityId,
      latitude: 27.7,
      longitude: 85.32,
      timezone: "Asia/Kathmandu",
    });
    const chart = calculateNatalChart(input);
    assert.deepEqual(buildSavedOrbit(chart), buildOrbitData(chart, input));
  }
});
test("saved Star Loom does not guess at missing, rounded or ambiguous times", () => {
  const { input } = parseNatalInput({
    birthDate: "2001-07-15",
    birthTime: "00:08",
    cityId: "london-uk",
  });
  const chart = calculateNatalChart(input);
  assert.throws(() => buildSavedOrbit({ ...chart, timezone: "" }));
  assert.throws(() => buildSavedOrbit({ ...chart, utc: "" }));
  assert.throws(() =>
    buildSavedOrbit({ ...chart, utc: "2001-07-15T12:30:03Z" }),
  );
  assert.throws(() =>
    buildSavedOrbit({ ...chart, utc: "2024-10-27T00:30:00Z" }),
  );
});
