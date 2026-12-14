import assert from "node:assert/strict";
import test from "node:test";
import { calculateNatalChart, parseNatalInput } from "./astrology";
import { astrologyFeedback } from "./astrology-feedback";
import { birthInputErrors } from "./astrology-errors";
import { AstrologyRequestError, requestChart, requestInterpretation } from "./astrology-request";

const payload = { birthDate: "2024-03-20", birthTime: "03:06", cityId: "beijing-cn" };
const chart = calculateNatalChart(parseNatalInput(payload).input);
const reading = {
  summary: "test", reflection: "test",
  entries: [{ id: "test", reading: "test", meaning: "test", practice: "test" }],
};
const check = (reason: string) => (error: unknown) =>
  error instanceof AstrologyRequestError && error.reason === reason;

test("chart and AI work without either AbortSignal static method and never auto-retry", async t => {
  const json = [Response.json({ chart }), Response.json({ status: "ready", reading })];
  const stub = t.mock.method(globalThis, "fetch", async () => json.shift());
  const any = Object.getOwnPropertyDescriptor(AbortSignal, "any");
  const timeout = Object.getOwnPropertyDescriptor(AbortSignal, "timeout");
  try {
    Reflect.deleteProperty(AbortSignal, "any");
    Reflect.deleteProperty(AbortSignal, "timeout");
    const { signal } = new AbortController();
    assert.deepEqual(await requestChart(payload, signal), chart);
    assert.deepEqual(await requestInterpretation(payload, signal), reading);
    assert.equal(stub.mock.callCount(), 2);
    for (const [i, { arguments: [url, init] }] of stub.mock.calls.entries()) {
      assert.equal(url, "/api/astrology");
      assert.equal(init?.method, "POST");
      assert.deepEqual(JSON.parse(String(init?.body)), i ? { ...payload, mode: "interpret" } : payload);
    }
  } finally {
    if (any) Object.defineProperty(AbortSignal, "any", any);
    if (timeout) Object.defineProperty(AbortSignal, "timeout", timeout);
  }
});

test("timeout covers body consumption and does not abort the caller", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => ({
    ok: true, status: 200,
    json: () => new Promise((_resolve, reject) => init.signal!.addEventListener("abort", () => reject(new Error()))),
  }));
  const caller = new AbortController();
  const chartRequest = requestChart(payload, caller.signal);
  await Promise.resolve();
  t.mock.timers.tick(25000);
  await assert.rejects(chartRequest, check("timeout"));
  const aiRequest = requestInterpretation(payload, caller.signal);
  await Promise.resolve();
  t.mock.timers.tick(150000);
  await assert.rejects(aiRequest, check("timeout"));
  assert.equal(caller.signal.aborted, false);
});

test("an abandoned form cancels fetch and never starts a second request", async t => {
  const stub = t.mock.method(globalThis, "fetch", (_url: string, init: RequestInit) =>
    new Promise((_resolve, reject) => init.signal!.addEventListener("abort", () => reject(init.signal!.reason))));
  const caller = new AbortController();
  const first = requestChart(payload, caller.signal);
  caller.abort();
  await assert.rejects(first, { name: "AbortError" });
  await assert.rejects(requestChart(payload, caller.signal), { name: "AbortError" });
  assert.equal(stub.mock.callCount(), 1);
});

test("HTTP, validation, malformed responses and network errors have separate safe reasons", async t => {
  const cases: [Response, string][] = [
    [new Response("blocked", { status: 403 }), "forbidden"],
    [new Response(null, { status: 429 }), "limited"],
    [new Response("down", { status: 502 }), "server"],
    [Response.json({ code: "untrusted detail" }, { status: 400 }), "invalid-input"],
    [new Response("<html>not JSON</html>"), "invalid-response"],
    [Response.json({ chart: { ...chart, placements: [] } }), "invalid-response"],
    [Response.json({ chart: { ...chart, houses: null } }), "invalid-response"],
    [Response.json({ chart: { ...chart, aspects: [null] } }), "invalid-response"],
  ];
  for (const code of birthInputErrors) cases.push([Response.json({ code }, { status: 400 }), code]);
  const queue = cases.map(([response]) => response);
  queue.push(Response.json({ status: "limited", reading: null }));
  t.mock.method(globalThis, "fetch", async () => {
    const response = queue.shift();
    if (!response) throw new TypeError("private input must not be echoed");
    return response;
  });
  const { signal } = new AbortController();
  for (const [, reason] of cases) await assert.rejects(requestChart(payload, signal), check(reason));
  await assert.rejects(requestInterpretation(payload, signal), check("limited"));
  await assert.rejects(requestChart(payload, signal), check("network"));
});

test("all four languages distinguish a bad time zone, clock change and network failure", () => {
  for (const locale of ["en", "zh", "zh-TW", "ru"] as const) {
    const messages = [...birthInputErrors, "network", "timeout", "limited", "forbidden", "server", "invalid-input"] as const;
    const local = messages.map(code => astrologyFeedback(code, locale));
    assert.equal(new Set(local).size, messages.length);
    assert.ok(local.every(text => text.length > 10));
    assert.match(astrologyFeedback("invalid-timezone", locale), /Asia\//);
  }
});
