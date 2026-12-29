import test from "node:test";
import assert from "node:assert/strict";
import { POST } from "@/app/api/tarot/route";
import { readMemberAuthBody } from "@/lib/member-auth-security";
import { initialTable } from "./tarot";
import { parseCelestialReading, readTarotResponse } from "./tarot-reading";
import { isTarotFallbackReason, tarotFailureReason } from "./tarot-fallback";

const reading = {
  summary: "先看看手上的事。",
  sections: ["工作", "感情", "选择"].map(title => ({ title, body: "可以先聊聊。" })),
  reflection: "接下来想试什么？",
};
const payload = {
  mode: "spread", spread: "single", locale: "zh", question: "例题",
  cards: [{ id: "sun", reversed: false, slot: 0 }],
};
function request(data: unknown) {
  return new Request("https://example.test/api/tarot", {
    method: "POST", body: JSON.stringify(data),
    headers: { "content-type": "application/json", origin: "https://example.test" },
  });
}

test("short Chinese headings are valid without accepting incomplete or unsafe prose", () => {
  assert.deepEqual(parseCelestialReading(JSON.stringify(reading)), reading);
  for (const entry of [null, { title: "", body: "不完整" }, { title: "工作", body: "好" },
    { title: "感情", body: "https://example.test" }, { title: "<script>", body: "不安全" }]) {
    assert.throws(() => parseCelestialReading(JSON.stringify({ ...reading, sections: [entry, ...reading.sections] })));
  }
});

test("the browser recognizes HTTP status before JSON and ignores untrusted details", async () => {
  for (const [response, reason] of [
    [new Response("slow", { status: 504 }), "timeout"],
    [new Response("busy", { status: 429 }), "rate_limit"],
    [new Response("bad input", { status: 413 }), "invalid_request"],
    [new Response("<html>", { status: 502 }), "unavailable"],
    [new Response("<html>"), "parse_error"],
    [Response.json({ reading: {} }), "parse_error"],
    [Response.json({ status: "limited", reading: null }), "rate_limit"],
    [Response.json({ status: "unavailable", reason: "private text" }), "unavailable"],
  ] as const) {
    await assert.rejects(readTarotResponse(response), error => tarotFailureReason(error) === reason);
  }
  assert.equal(tarotFailureReason(new TypeError("private text"), AbortSignal.abort()), "timeout");
  assert.equal(tarotFailureReason(new DOMException("private text", "SyntaxError")), "parse_error");
  assert.equal(isTarotFallbackReason("private text"), false);
});

test("tarot route supports full Chinese input, filters fields and exposes only controlled fallback codes", async (t) => {
  t.mock.property(process, "env", {
    NODE_ENV: "test", SUPABASE_URL: "https://db.invalid", SUPABASE_SERVICE_ROLE_KEY: "stub",
    DEEPSEEK_API_URL: "https://model.invalid", DEEPSEEK_API_KEY: "stub",
  });
  let limited = false;
  let calls = 0;
  let sent: Record<string, unknown> = {};
  let answer = () => Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(reading) } }] });
  t.mock.method(globalThis, "fetch", async (url: string, options: RequestInit) => {
    if (url.startsWith("https://db.invalid/")) return Response.json([{ allowed: !limited }]);
    assert.equal(url, "https://model.invalid");
    calls++;
    sent = JSON.parse(JSON.parse(String(options.body)).messages[1].content);
    return answer();
  });
  const full = {
    ...payload, mode: "free", question: "问".repeat(500), details: "例".repeat(3000),
    cards: initialTable().deck.map((card, slot) => ({ ...card, slot, ignored: "private text" })),
    ignored: "private text",
  };
  await assert.rejects(readMemberAuthBody(request(full)), { status: 413 });
  assert.equal((await POST(request({ ...payload, details: "文".repeat(3001) }))).status, 400);
  assert.equal((await POST(request({ ...payload, ignored: "文".repeat(12000) }))).status, 413);
  assert.equal(calls, 0);
  assert.deepEqual(await readTarotResponse(await POST(request(full))), reading);
  assert.equal(calls, 1);
  assert.equal(sent.details, full.details);
  assert.equal(sent.question, full.question);
  assert.doesNotMatch(JSON.stringify(sent), /private text/);
  limited = true;
  assert.deepEqual(await (await POST(request(payload))).json(), { reading: null, status: "limited", reason: "rate_limit" });
  assert.equal(calls, 1);
  limited = false;
  for (const [reply, reason] of [
    [() => new Response("private text", { status: 429 }), "upstream_rate_limit"],
    [() => { throw new DOMException("private text", "TimeoutError"); }, "timeout"],
    [() => new Response(new ReadableStream({
      start(controller) { controller.error(new DOMException("private text", "AbortError")); },
    })), "timeout"],
    [() => { throw new TypeError("private text"); }, "network_error"],
    [() => new Response("private text", { status: 503 }), "unavailable"],
    [() => new Response("private text"), "parse_error"],
    [() => Response.json({ choices: [{ finish_reason: "stop", message: { content: "private text" } }] }), "parse_error"],
    [() => Response.json({ choices: [{ finish_reason: "length" }] }), "incomplete"],
  ] as const) {
    answer = reply;
    const before: number = calls;
    const response = await POST(request(payload));
    assert.equal(calls, before + 1);
    assert.deepEqual(await response.clone().json(), { status: "unavailable", reading: null, reason });
    await assert.rejects(readTarotResponse(response), error => tarotFailureReason(error) === reason);
  }
});
