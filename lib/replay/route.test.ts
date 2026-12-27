import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { MemberAuthError } from "@/lib/member-auth-security";

const origin = "https://site.example.test";
const months = Array.from({ length: 12 }, () => ["open", "even", "tight", "level"]);
const payload = { months, locale: "zh" };
function post(data: object, from = origin) {
  return new Request(origin + "/api/2026", {
    method: "POST",
    headers: { origin: from, "content-type": "application/json", "x-real-ip": "192.0.2.1" },
    body: JSON.stringify(data),
  });
}

test("2026 year reading uses only the current session and validated signals", async (t) => {
  const require = createRequire(import.meta.url);
  const modules = require("node:module") as { _load: (name: string, parent: unknown, main: boolean) => unknown };
  const load = modules._load;
  const originalFetch = globalThis.fetch;
  let networkCalls = 0;
  let signedIn = false;
  let limited = false;
  let sessionChecks = 0;
  const limits: unknown[][] = [];
  const readings: unknown[][] = [];
  const output = Array.from({ length: 12 }, () => "sample");
  const mocks = new Map<string, object>([
    ["server-only", {}],
    [
      "@/lib/commerce/access",
      {
        currentMember: async () => {
          sessionChecks++;
          return signedIn ? { id: "test-member", email: "private@example.test" } : null;
        },
      },
    ],
    [
      "@/lib/commerce/rate-limit",
      {
        limitCommerceAction: async (...args: unknown[]) => {
          limits.push(args);
          if (limited) throw new MemberAuthError("RATE_LIMITED", "Please wait.", 429, 60);
        },
      },
    ],
    [
      "@/lib/replay/letters",
      {
        interpretYear: async (...args: unknown[]) => {
          readings.push(args);
          return output;
        },
      },
    ],
  ]);
  modules._load = (name, parent, main) => mocks.get(name) ?? load(name, parent, main);
  globalThis.fetch = async () => {
    networkCalls++;
    throw Error("Unexpected network request");
  };
  try {
    const { GET, POST } = require("../../app/api/2026/route.ts") as typeof import("../../app/api/2026/route");
    await t.test("rejects cross-origin requests before session lookup", async () => {
      assert.equal((await POST(post(payload, "https://other.example.test"))).status, 403);
      assert.equal(sessionChecks, 0);
    });
    await t.test("GET exposes only sign-in state and never caches it", async () => {
      for (signedIn of [true, false]) {
        const response = await GET();
        assert.equal(response.status, 200);
        assert.equal(response.headers.get("cache-control"), "private, no-store");
        assert.deepEqual(await response.json(), { signedIn });
      }
    });
    await t.test("guests cannot spend quota or supply an identity", async () => {
      signedIn = false;
      for (const body of [payload, { ...payload, memberId: "test-member" }]) {
        const request = post(body);
        const response = await POST(request);
        assert.equal(response.status, 401);
        assert.equal(request.bodyUsed, false);
        assert.equal(response.headers.get("cache-control"), "private, no-store");
        assert.deepEqual(await response.json(), { code: "login" });
      }
      assert.equal(limits.length + readings.length, 0);
    });
    await t.test("rejects extra fields or invalid signals before charging a member", async () => {
      signedIn = true;
      assert.equal((await POST(post({ ...payload, notes: "private" }))).status, 400);
      assert.equal(
        (await POST(post({ ...payload, months: [...months.slice(1), ["open", "even", "tight", "private"]] }))).status,
        400,
      );
      assert.equal(limits.length + readings.length, 0);
    });
    await t.test("authenticated generation passes only signals and locale to the interpreter", async () => {
      signedIn = true;
      const response = await POST(post(payload));
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("cache-control"), "private, no-store");
      assert.deepEqual(await response.json(), { months: output });
      assert.deepEqual(limits, [
        ["year-review-member", "test-member", 5],
        ["year-review", "192.0.2.1", 5],
        ["year-review-total", "daily", 180, 86400],
      ]);
      assert.deepEqual(readings, [[months, "zh"]]);
    });
    await t.test("rate-limited members do not trigger generation", async () => {
      signedIn = true;
      limited = true;
      const count = readings.length;
      assert.equal((await POST(post(payload))).status, 429);
      assert.equal(readings.length, count);
    });
    assert.equal(networkCalls, 0);
  } finally {
    modules._load = load;
    globalThis.fetch = originalFetch;
  }
});
