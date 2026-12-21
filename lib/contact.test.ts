import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { defaultSupportEmail } from "./support-inbox.server";
import { trustCopy } from "./trust-copy";

test("contact only relays a validated same-origin message to the fixed private inbox", async () => {
  const require = createRequire(import.meta.url);
  const loader = require("node:module") as { _load: (key: string, parent: unknown, main: boolean) => unknown };
  const original = loader._load;
  const oldFetch = globalThis.fetch;
  const config = {
    RESEND_API_KEY: "synthetic", DESTINY_AUTH_EMAIL_FROM: "Sender <sender@example.test>",
    SUPABASE_URL: "https://db.example.test", SUPABASE_SERVICE_ROLE_KEY: "synthetic", AUTH_RATE_LIMIT_SECRET: "synthetic",
  };
  const old = Object.fromEntries(Object.keys(config).map(key => [key, process.env[key]]));
  const buckets: { p_key: string; p_limit: number; p_window_seconds: number }[] = [];
  const letters: Record<string, unknown>[] = [];
  let allowed = true, dbUp = true, transport = true;
  try {
    Object.assign(process.env, config);
    loader._load = (key, parent, main) => key === "server-only" ? {} : original(key, parent, main);
    globalThis.fetch = async (url, options) => {
      const payload = JSON.parse(String(options?.body));
      if (String(url) === "https://db.example.test/rest/v1/rpc/destiny_auth_consume_rate_limit") {
        if (!dbUp) throw new Error("mock database unavailable");
        buckets.push(payload);
        return Response.json([{ allowed, retry_after: 70 }]);
      }
      if (String(url) !== "https://api.resend.com/emails") throw new Error("Unexpected request");
      letters.push(payload);
      return transport ? Response.json({ id: "synthetic-id" }) : Response.json({error: "private"}, {status: 500});
    };
    const { POST } = await import("../app/api/contact/route");
    const origin = "https://site.example.test";
    const send = (changes = {}, site = origin) => POST(new Request(origin + "/api/contact", {
      method: "POST", headers: { origin: site, "Content-Type": "application/json", "x-forwarded-for": "192.0.2.45" },
      body: JSON.stringify({ email: "person@example.test", message: "测试 <b>hello</b>", website: "", ...changes }),
    }));
    assert.equal((await send({}, "https://external.example.test")).status, 403);
    for (const changes of [{email:"bad"}, {email:"a@example.test\r\nBcc: a@example.test"}, {message:" "}, {message:"a".repeat(1601)}, {from:"x"}, {to:"x"}, {subject:"x"}]) {
      assert.equal((await send(changes)).status, 400);
    }
    assert.equal((await send({website:"https://example.test"})).status, 200);
    assert.equal(letters.length, 0);
    assert.equal(buckets.length, 0);
    const response = await send();
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {ok:true});
    assert.match(response.headers.get("cache-control") || "", /no-store/);
    assert.deepEqual(buckets.map(b=>[b.p_limit,b.p_window_seconds]), [[3,3600],[30,86400]]);
    assert.notEqual(buckets[0].p_key, buckets[1].p_key);
    assert.ok(buckets.every(b=>/^[a-f0-9]{64}$/.test(b.p_key)));
    assert.equal(letters.length, 1);
    assert.ok((letters[0].to as string[]).length === 1 && (letters[0].to as string[])[0] === defaultSupportEmail);
    assert.equal(letters[0].reply_to,"person@example.test");
    assert.equal(letters[0].from,config.DESTINY_AUTH_EMAIL_FROM);
    assert.equal(letters[0].subject,"DestinyPixel website contact");
    assert.ok(String(letters[0].text).includes("测试 <b>hello</b>"));
    assert.ok(!("html" in letters[0]));
    allowed = false;
    assert.equal((await send()).status, 429);
    dbUp = false;
    assert.equal((await send()).status, 503);
    dbUp = allowed = true;
    delete process.env.RESEND_API_KEY;
    assert.equal((await send()).status, 503);
    assert.equal(letters.length, 1);
    process.env.RESEND_API_KEY = "synthetic";
    transport = false;
    const failure = await send();
    assert.equal(failure.status,503);
    assert.deepEqual(await failure.json(), {code:"UNAVAILABLE"});
    for (const locale of Object.values(trustCopy)) {
      assert.ok(!JSON.stringify(locale).includes(defaultSupportEmail));
      assert.match(JSON.stringify(locale["/privacy"]), /Resend.*Gmail/);
    }
  } finally {
    loader._load = original;
    globalThis.fetch = oldFetch;
    for (const [key,value] of Object.entries(old)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
