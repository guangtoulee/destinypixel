import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { castBeijingTime, castCoinTosses, castManualLines, castNumbers, type CoinToss } from "./cast";
import {
  countClock, forgetReading, nowBeijing, PENDING_READING, readingInput,
  rememberReading, restoreReading, type ReadingCast,
} from "./reading-session";

const now = Date.parse("2026-12-30T02:07:13Z");
const beijingTime = "2026-12-30T10:07:13";
const question = "  印厂\n  几点能确认样稿？ ";
const lines = [8, 8, 8, 7, 8, 6];
const tosses: CoinToss[] = [[2,3,3],[3,2,3],[3,3,2],[2,2,3],[3,2,3],[2,2,2]];
const manual: ReadingCast = { method: "manual", cast: castManualLines(lines), beijingTime, shared: true };
const coins: ReadingCast = { method: "coins", cast: castCoinTosses(tosses), beijingTime };
const timed: ReadingCast = { method: "time", cast: castBeijingTime(beijingTime), beijingTime };
const numbers: ReadingCast = {
  method: "numbers", counts: { a: "20", b: "15", hour: 6 }, beijingTime,
  cast: castNumbers({ upperNumber: 20, lowerNumber: 15, hourBranch: 6 }),
};

function browser(t: TestContext) {
  const data = new Map<string,string>();
  const storage = {
    setItem(key: string, value: string) { data.set(key, value); },
    getItem(key: string) { return data.get(key) ?? null; },
    removeItem(key: string) { data.delete(key); },
  };
  const fetchMock = t.mock.method(globalThis, "fetch", () => { throw new Error("Unexpected network"); });
  t.mock.method(Date, "now", () => now);
  let persistentAccess = 0;
  for (const name of ["sessionStorage", "localStorage"]) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name);
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, name, previous);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
  Object.defineProperty(globalThis, "sessionStorage", { value: storage, configurable: true });
  Object.defineProperty(globalThis, "localStorage", {
    get() { persistentAccess++; throw new Error("No persistent storage"); }, configurable: true,
  });
  t.after(() => {
    assert.equal(persistentAccess, 0);
    assert.equal(fetchMock.mock.callCount(), 0);
  });
  return { data, storage };
}

test("Beijing date and branch midpoint do not depend on browser time zone", () => {
  assert.equal(nowBeijing(now), beijingTime);
  assert.equal(nowBeijing(Date.parse("2026-12-31T16:00:00Z")), "2027-01-01T00:00:00");
  assert.equal(countClock(6, beijingTime), beijingTime);
  assert.equal(countClock(1, "2026-12-30T23:25:59"), "2026-12-30T23:25:59");
  assert.equal(countClock(1, beijingTime), "2026-12-30T00:00:00");
  assert.equal(countClock(12, beijingTime), "2026-12-30T22:00:00");
});

test("a pending sign-in restores exactly once, including manual coin entry and shared links", t => {
  const { data } = browser(t);
  for (const saved of [manual, coins, { ...coins, method: "manual" as const }, numbers, timed]) {
    const values = saved.cast.lines.map(l => l.value);
    const payload = readingInput(saved, question, "zh-TW");
    assert.deepEqual(payload, { method: saved.method, lines: values, question, locale: "zh-TW", beijingTime });
    assert.equal(data.size, 0);
    rememberReading(saved, question, "zh-TW");
    assert.deepEqual([...data.keys()], [PENDING_READING]);
    const draft = JSON.parse(data.get(PENDING_READING)!);
    assert.deepEqual(draft.input, payload);
    assert.equal(draft.at, now);
    assert.deepEqual(draft.tosses, saved.cast.lines[0].coins ? tosses : undefined);
    assert.deepEqual(draft.counts, saved.counts);
    assert.ok(!("cast" in draft) && !("reading" in draft));
    const restored = restoreReading(values, "zh-TW");
    assert.equal(restored?.question, question);
    assert.deepEqual(restored?.saved.cast, saved.cast);
    assert.equal(restored?.saved.method, saved.method);
    assert.equal(restored?.saved.beijingTime, saved.beijingTime);
    assert.equal(restored?.saved.shared, !!saved.shared);
    assert.deepEqual(restored?.saved.counts, saved.counts);
    assert.equal(restoreReading(values, "zh-TW"), undefined);
    assert.equal(data.size, 0);
  }
});

test("expired, malformed, wrong-locale and different cast links invalidate the draft", t => {
  const { data } = browser(t);
  const input = readingInput(manual, question, "ru");
  for (const at of [now - 1800001, now + 1, String(now), [now], now - 0.5, null]) {
    data.set(PENDING_READING, JSON.stringify({ at, input }));
    assert.equal(restoreReading(undefined, "ru"), undefined);
    assert.equal(data.size, 0);
  }
  data.set(PENDING_READING, JSON.stringify({ at: now - 1800000, input }));
  assert.equal(restoreReading(undefined, "ru")?.question, question);
  data.set(PENDING_READING, "{bad JSON");
  assert.equal(restoreReading(lines, "ru"), undefined);
  assert.equal(data.size, 0);
  rememberReading(manual, question, "ru");
  assert.equal(restoreReading(lines, "en"), undefined);
  assert.equal(data.size, 0);
  rememberReading(manual, question, "ru");
  assert.equal(restoreReading([7,8,8,7,8,6], "ru"), undefined);
  assert.equal(data.size, 0);
});

test("rebuild from source, rejecting bad dates, questions and inconsistent evidence", t => {
  const { data } = browser(t);
  const invalid = [
    { ...manual, beijingTime: "2026-02-30T10:07:13" },
    { ...timed, cast: manual.cast },
    { ...coins, cast: manual.cast },
    { ...numbers, counts: undefined },
    { ...numbers, counts: { a: "20", b: "15", hour: 7 } },
    { ...numbers, counts: { a: "2e1", b: "15", hour: 6 } },
    { ...numbers, counts: { a: "20", b: "0xF", hour: 6 } },
    { ...numbers, counts: { a: "21", b: "15", hour: 6 } },
  ];
  for (const saved of invalid) {
    rememberReading(saved, question, "zh");
    assert.equal(restoreReading(undefined, "zh"), undefined);
    assert.equal(data.size, 0);
  }
  for (const q of ["  ", "字".repeat(201)]) {
    rememberReading(manual, q, "zh");
    assert.equal(restoreReading(lines, "zh"), undefined);
  }
  rememberReading(coins, question, "zh");
  const draft = JSON.parse(data.get(PENDING_READING)!);
  draft.tosses[0] = [2, 2, 2];
  data.set(PENDING_READING, JSON.stringify(draft));
  assert.equal(restoreReading(lines, "zh"), undefined);
  data.set(PENDING_READING, JSON.stringify({ input: readingInput(manual, question, "zh"), at: now, cast: timed.cast }));
  assert.deepEqual(restoreReading(lines, "zh")?.saved.cast, manual.cast);
});

test("blocked storage falls back to in-page state and write failure cannot expose a stale draft", t => {
  const { storage, data } = browser(t);
  data.set("keep", "unrelated");
  rememberReading(manual, question, "zh");
  storage.setItem = () => { throw new Error("Storage full"); };
  rememberReading(manual, "另一个问题", "zh");
  assert.equal(restoreReading(lines, "zh"), undefined);
  assert.deepEqual([...data.entries()], [["keep", "unrelated"]]);
  Object.defineProperty(globalThis, "sessionStorage", { get() { throw new Error("Denied"); }, configurable: true });
  assert.doesNotThrow(() => rememberReading(manual, question, "zh"));
  assert.doesNotThrow(forgetReading);
  assert.equal(restoreReading(lines, "zh"), undefined);
  assert.equal(readingInput(manual, question, "zh").question, question);
});
