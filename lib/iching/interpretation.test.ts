import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { GET, POST } from "@/app/api/liuyao/interpret/route";
import { LIUYAO_SYSTEM_PROMPT, prepareReading } from "./interpretation";
import { type ReadingRequest } from "./reading-request";

const cast: ReadingRequest = {
  lines: [8, 8, 8, 7, 8, 6], method: "coins", beijingTime: "2026-12-30T10:05:00",
  locale: "zh", question: "印厂 什么时候能确认稿件？",
};
const origin = "https://site.invalid";
function post(payload: unknown = cast, source = origin, signal?: AbortSignal) {
  return POST(new Request(origin + "/api/liuyao/interpret", {
    method: "POST", headers: { origin: source, "content-type": "application/json" },
    body: JSON.stringify(payload), signal,
  }));
}
const paragraphs = [
  "## 眼下的情况\n先问清还有哪页没定稿。\n",
  "## 怎么看\n上六提到有变，临印前还有改动的余地。\n",
  "## 什么时候\n以对方确认最终版的消息为准。\n",
  "## 建议\n发一份带版本号的文件，请厂里书面确认。",
];
const privateData = "NEVER_SEND_REASONING";
const delta = (part: object, finish: string | null = null) =>
  "data: " + JSON.stringify({ choices: [{ delta: part, finish_reason: finish }] }) + "\r\n\r\n";
function providerResponse(parts = paragraphs, ending = "stop") {
  const data = delta({ reasoning_content: privateData }) +
    parts.map(content => delta({ content })).join("") +
    delta({}, ending) + "data: [DONE]\n\n";
  // Exercise multi-byte UTF-8 characters and CRLF split across network chunks.
  return new Response(new ReadableStream({
    start(controller) {
      const bytes = new TextEncoder().encode(data);
      for (let i = 0; i < bytes.length; i += 7) controller.enqueue(bytes.subarray(i, i + 7));
      controller.close();
    },
  }));
}

async function frames(response: Response) {
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/event-stream/);
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  const raw = await response.text();
  assert.doesNotMatch(raw, /NEVER_SEND_REASONING|reasoning_content|test-api-key|session_token|upstream-body/);
  return raw.split("\n").filter(x => x.startsWith("data: ")).map(x => JSON.parse(x.slice(6)));
}

test("I Ching endpoint with synthetic session, real SQL quota and local provider stream", async t => {
  const db = new PGlite();
  const user = randomUUID(), session = "a".repeat(43);
  const sessionHash = createHash("sha256").update(session).digest("hex");
  let cookie = "", expired = false, checks = 0, throttled = false;
  const calls: Array<{ stream: boolean; model: string; thinking: object; max_tokens: number;
    messages: { role: string; content: string }[] }> = [];
  let respond: (s: AbortSignal) => Response | Promise<Response> = () => providerResponse();
  const env = process.env;
  try {
    process.env = { ...env, SUPABASE_URL: "https://db.invalid", SUPABASE_SERVICE_ROLE_KEY: "db-test-key",
      DEEPSEEK_BASE_URL: "https://model.invalid/v1/", DEEPSEEK_API_KEY: "test-api-key", LIUYAO_DAILY_FREE_LIMIT: "3" };
    delete process.env.DEEPSEEK_THINKING_MODE;
    delete process.env.DEEPSEEK_MODEL;
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    for (const file of ["main-site-baseline", "liuyao"]) {
      await db.exec(await readFile(new URL("../supabase/" + file + ".sql", import.meta.url), "utf8"));
    }
    await db.query("insert into destiny_members(id,email,email_normalized,password_salt,password_hash) values ($1,$2,$2,'s','h')",
      [user, user + "@example.test"]);
    await db.exec("set role service_role");
    const headers = createRequire(import.meta.url)("next/headers");
    t.mock.method(headers, "cookies", async () => ({
      get: (name: string) => name === "dp_member_session" && cookie ? { value: cookie } : undefined,
    }));
    t.mock.method(globalThis, "fetch", async (url: string, options: RequestInit) => {
      if (url === "https://db.invalid/rest/v1/destiny_members?session_token_hash=eq." + sessionHash + "&limit=1") {
        return Response.json([{ id: user, session_expires_at: expired ? "2000-01-01" : "2100-01-01" }]);
      }
      const b = JSON.parse(String(options.body));
      if (url === "https://db.invalid/rest/v1/rpc/destiny_auth_consume_rate_limit") {
        return Response.json([{ allowed: !throttled, retry_after: 60 }]);
      }
      if (url === "https://db.invalid/rest/v1/rpc/destiny_liuyao_quota") {
        checks++;
        assert.equal(b.p_member, user);
        assert.doesNotMatch(String(options.body), /印厂|NEVER_SEND_REASONING|稿件/);
        const result = await db.query<{ v: unknown }>("select public.destiny_liuyao_quota($1,$2,$3,$4,$5,$6) v",
          [b.p_member, b.p_action, b.p_limit, b.p_key, b.p_token, b.p_ciphertext]);
        return Response.json(result.rows[0].v);
      }
      assert.equal(url, "https://model.invalid/v1/chat/completions");
      assert.ok(options.signal);
      calls.push(b);
      return respond(options.signal);
    });

    await t.test("missing and expired cookies never reach the quota or model", async () => {
      assert.equal((await GET()).status, 200);
      assert.equal((await (await GET()).json()).signedIn, false);
      assert.equal((await post()).status, 401);
      cookie = session;
      expired = true;
      assert.equal((await post()).status, 401);
      expired = false;
      assert.equal((await post(cast, "https://other.invalid")).status, 403);
      assert.equal(checks, 0);
      assert.equal(calls.length, 0);
    });

    await t.test("reject extra chart data, false time casts, invalid dates, lines, questions, and locales", async () => {
      for (const patch of [
        { chart: { shi: 6 } }, { userId: randomUUID() }, { method: "time" }, { lines: [6, 7, 9, 8, 9, 10] },
        { beijingTime: "2026-02-30T10:05:00" }, { question: "字".repeat(201) }, { question: "\t  " }, { locale: "fr" },
      ]) assert.equal((await post({ ...cast, ...patch })).status, 400, JSON.stringify(patch));
      assert.equal(checks, 0);
      assert.equal(calls.length, 0);
      assert.deepEqual(await (await GET()).json(), { signedIn: true, limit: 3, remaining: 3 });
    });

    await t.test("recomputed chart, static system message, normalized question and only final content", async () => {
      const out = await frames(await post({ ...cast, question: "  印厂\n 什么时候能确认稿件？ " }));
      assert.equal(calls.length, 1);
      const call = calls[0];
      assert.equal(call.stream, true);
      assert.equal(call.model, "deepseek-flash");
      assert.deepEqual(call.thinking, { type: "enabled" });
      assert.equal(call.max_tokens, 3500);
      assert.deepEqual(call.messages[0], { role: "system", content: LIUYAO_SYSTEM_PROMPT });
      assert.doesNotMatch(call.messages[0].content, /喝过酒|被抓|睡觉|印刷厂|皇帝逆位/);
      assert.match(call.messages[0].content, /不预测时间/);
      assert.equal(call.messages[1].role, "user");
      assert.ok(!call.messages[1].content.includes(user));
      const prompt = JSON.parse(call.messages[1].content);
      assert.equal(prompt.question, cast.question);
      assert.equal(prompt.primary.number, 16);
      assert.equal(prompt.relating.number, 35);
      assert.deepEqual(prompt.moving_positions, [6]);
      assert.equal(prompt.focus.passages[0].label, "上六");
      assert.deepEqual(prompt.lines_top_down.map((line: { index: number }) => line.index), [6, 5, 4, 3, 2, 1]);
      assert.deepEqual(out.slice(0, -1), paragraphs.map(text => ({ type: "delta", text })));
      assert.deepEqual(out.at(-1), { type: "done", cached: false, limit: 3, remaining: 2 });
    });

    await t.test("normalized repeats in the same double-hour reuse the paid call", async () => {
      const out = await frames(await post({ ...cast, method: "manual", beijingTime: "2026-12-30T09:17:02" }));
      assert.deepEqual(out, [
        { type: "delta", text: paragraphs.join("") }, { type: "done", cached: true, limit: 3, remaining: 2 },
      ]);
      assert.equal(calls.length, 1);
      const k = prepareReading(user, cast).key;
      assert.notEqual(k, prepareReading(randomUUID(), cast).key);
      assert.notEqual(k, prepareReading(user, { ...cast, locale: "en" }).key);
      assert.notEqual(k, prepareReading(user, { ...cast, beijingTime: "2026-12-30T11:00:00" }).key);
    });

    await t.test("attempt throttling releases the lease without contacting the provider or blocking cached reads", async () => {
      throttled = true;
      try {
        assert.equal((await post({ ...cast, question: "请复核发货日" })).status, 429);
        assert.equal((await (await GET()).json()).remaining, 2);
        assert.equal((await frames(await post())).at(-1).cached, true);
        assert.equal(calls.length, 1);
      } finally {
        throttled = false;
      }
    });

    await t.test("partial, malformed, upstream errors and broken structure all refund the slot", async () => {
      const next = { ...cast, question: "字".repeat(200) };
      const initial = calls.length;
      for (const failure of [
        () => new Response("upstream-body", { status: 503 }),
        () => new Response("data: broken\n\n"),
        () => providerResponse(paragraphs, "length"),
        () => providerResponse(paragraphs.slice(0, 2)),
        () => new Response(delta({ content: "unfinished" })),
      ]) {
        respond = failure;
        const out = await frames(await post(next));
        assert.equal(out.at(-1).type, "error");
        assert.equal((await (await GET()).json()).remaining, 2);
      }
      assert.equal(calls.length, initial + 5);
    });

    await t.test("unsafe advice split across tokens never reaches the client or costs quota", async () => {
      const next = { ...cast, question: "联系不上人，有什么线索？" };
      respond = () => providerResponse([paragraphs[0], paragraphs[1], "## 怎样确认\n不能拿它当报", "案的依据。\n", paragraphs[3]]);
      const events = await frames(await post(next));
      assert.equal(events.at(-1).type, "error");
      assert.doesNotMatch(JSON.stringify(events), /不能拿它|案的依据/);
      assert.equal((await (await GET()).json()).remaining, 2);
    });

    await t.test("a second in-flight call is busy, disconnect releases quota; a completed retry is idempotent", async () => {
      const next = { ...cast, question: "还需要校对几次？" };
      const initial = calls.length;
      const abort = new AbortController();
      respond = signal => new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("cancelled")), { once: true }));
      const stream = await post(next, origin, abort.signal);
      try {
        assert.equal((await post(next)).status, 409);
        assert.equal(calls.length, initial + 1);
      } finally {
        abort.abort();
      }
      assert.equal((await frames(stream)).at(-1).type, "error");
      assert.equal((await (await GET()).json()).remaining, 2);
      process.env.DEEPSEEK_THINKING_MODE = "disabled";
      respond = () => providerResponse();
      assert.equal((await frames(await post(next))).at(-1).cached, false);
      assert.deepEqual(calls.at(-1)?.thinking, { type: "disabled" });
      assert.equal((await frames(await post(next))).at(-1).cached, true);
      assert.equal(calls.length, initial + 2);
      assert.equal((await frames(await post({ ...cast, question: "字".repeat(200) }))).at(-1).remaining, 0);
      const atLimit = calls.length;
      assert.equal((await post({ ...cast, question: "新问题" })).status, 429);
      assert.equal((await frames(await post())).at(-1).cached, true);
      assert.equal(calls.length, atLimit);
    });
  } finally {
    process.env = env;
    await db.close();
  }
});
