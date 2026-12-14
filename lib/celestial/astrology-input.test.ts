import assert from "node:assert/strict";
import test from "node:test";
import {
  BirthTimeValidationError,
  type BirthTimeErrorCode,
} from "@/lib/engines/time";
import { calculateNatalChart, parseNatalInput } from "./astrology";

const fixture = {
  birthDate: "2024-03-20",
  birthTime: "03:06",
  cityId: "custom",
  latitude: 0,
  longitude: 0,
  timezone: "UTC",
};

function rejects(patch: Record<string, unknown>, code: BirthTimeErrorCode) {
  assert.throws(
    () => calculateNatalChart(parseNatalInput({ ...fixture, ...patch }).input),
    (error: unknown) =>
      error instanceof BirthTimeValidationError && error.code === code,
  );
}

test("zero seconds and copied zone whitespace preserve the exact chart", () => {
  const reference = parseNatalInput({ ...fixture, timezone: "Asia/Shanghai" });
  const expected = calculateNatalChart(reference.input);
  for (const suffix of [":00", ":00.0", ":00.00", ":00.000"]) {
    const { input, mode } = parseNatalInput({
      ...fixture,
      birthTime: fixture.birthTime + suffix,
      timezone: " Asia/Shanghai\u00a0",
      mode: "interpret",
    });
    assert.equal(mode, "interpret");
    assert.deepEqual(input, reference.input);
    assert.deepEqual(calculateNatalChart(input), expected);
  }
  const { input } = parseNatalInput({
    birthDate: fixture.birthDate,
    birthTime: "23:59:00",
    cityId: "beijing-cn",
  });
  assert.equal(input.birthTime, "23:59");
  assert.equal(input.city.timezone, "Asia/Shanghai");
});

test("nonzero precision and invalid dates or times stay invalid", () => {
  for (const birthTime of [
    null, "", "3:06", "03:06:01", "03:06:00.001", "03:06:00Z", "24:00", "00:60:00",
  ]) {
    rejects({ birthTime }, "invalid-date-time");
  }
  rejects({ birthDate: "2024-3-20" }, "invalid-date-time");
  rejects({ birthDate: "2024-02-30" }, "invalid-date-time");
  rejects({ birthDate: "2101-01-01" }, "unsupported-year");
  assert.throws(
    () => parseNatalInput({ ...fixture, mode: "unknown" }),
    /INVALID_INPUT/,
  );
});

test("location, zone format and unknown IANA zone have specific error codes", () => {
  for (const patch of [
    { cityId: "unknown" },
    { latitude: 90 },
    { latitude: NaN },
    { longitude: -181 },
    { longitude: null },
  ]) {
    rejects(patch, "invalid-location");
  }
  for (const timezone of [
    null, " ", "UTC+8", "+08:00", "Asia/Bad Zone", "Unverified/City", "UTC".padEnd(81),
  ]) {
    rejects({ timezone }, "invalid-timezone");
  }
  const { input } = parseNatalInput({
    ...fixture,
    latitude: -89.9,
    longitude: 180,
    birthTime: "00:00:00",
    timezone: " UTC ",
  });
  assert.equal(input.birthTime, "00:00");
  assert.equal(input.city.timezone, "UTC");
});

test("normalization never resolves a skipped or repeated clock hour", () => {
  const timezone = " America/New_York ";
  rejects(
    { timezone, birthDate: "2024-03-10", birthTime: "02:30:00" },
    "nonexistent-local-time",
  );
  rejects(
    { timezone, birthDate: "2024-11-03", birthTime: "01:30:00.000" },
    "ambiguous-local-time",
  );
});

test("astrology POST preserves origin checks, private caching and precise validation codes", async () => {
  const { POST } = await import("@/app/api/astrology/route");
  const request = (patch: Record<string, unknown>, origin = "https://example.test") =>
    POST(new Request("https://example.test/api/astrology", {
      method: "POST", headers: { origin, "Content-Type": "application/json" },
      body: JSON.stringify({ ...fixture, ...patch }),
    }));

  const valid = await request({ birthTime: "03:06:00", timezone: " UTC " });
  assert.equal(valid.status, 200);
  assert.equal(valid.headers.get("cache-control"), "private, no-store");
  assert.deepEqual((await valid.json()).chart, calculateNatalChart(parseNatalInput(fixture).input));
  for (const [patch, code] of [
    [{ birthTime: "03:06:01" }, "invalid-date-time"],
    [{ latitude: 90 }, "invalid-location"],
    [{ timezone: "UTC+8" }, "invalid-timezone"],
    [{ mode: "interpret", birthDate: "2024-03-10", birthTime: "02:30", timezone: "America/New_York" }, "nonexistent-local-time"],
  ] as const) {
    const res = await request(patch);
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { code });
  }
  assert.equal((await request({}, "https://other.test")).status, 403);
});
