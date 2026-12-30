import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { dailyLimit, finishReading, getQuota, reserveReading } from "./quota";

test("Liuyao quota and cache through the service-only PostgreSQL RPC", async t => {
  const db = new PGlite();
  const env = process.env;
  const first = randomUUID(), second = randomUUID();
  const key = "a".repeat(64), other = "b".repeat(64);
  const answer = "上六动。\nThis response should never appear in the database as plaintext.";
  const sql = (file: string) => readFile(new URL("../supabase/" + file + ".sql", import.meta.url), "utf8");
  const rpc = "destiny_liuyao_quota(uuid,text,integer,text,uuid,text)";
  const table = "public.destiny_liuyao_readings";
  async function value(query: string, ...params: unknown[]) {
    return (await db.query<{ v: unknown }>(query, params)).rows[0]?.v;
  }
  try {
    process.env = { ...env, SUPABASE_URL: "https://db.invalid", SUPABASE_SERVICE_ROLE_KEY: "local-test" };
    delete process.env.LIUYAO_CACHE_SECRET;
    delete process.env.LIUYAO_DAILY_FREE_LIMIT;
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    await db.exec(await sql("main-site-baseline"));
    await db.exec(await sql("liuyao"));
    await db.exec(await sql("liuyao"));
    for (const id of [first, second]) {
      await db.query("insert into destiny_members(id,email,email_normalized,password_salt,password_hash) values ($1,$2,$2,'s','h')",
        [id, id + "@example.test"]);
    }
    // Simulate just the REST transport. Execute the actual RPC and permissions.
    t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
      assert.equal(url, "https://db.invalid/rest/v1/rpc/destiny_liuyao_quota");
      assert.equal(init.method, "POST");
      assert.equal(init.cache, "no-store");
      assert.ok(!String(init.body).includes(answer.split("\n")[0]));
      const b = JSON.parse(String(init.body));
      return Response.json(await value("select public.destiny_liuyao_quota($1,$2,$3,$4,$5,$6) v",
        b.p_member, b.p_action, b.p_limit, b.p_key, b.p_token, b.p_ciphertext));
    });

    await t.test("browser roles cannot access the table or RPC, service can only execute", async () => {
      assert.equal(await value("select relrowsecurity v from pg_class where oid=$1::regclass", table), true);
      for (const role of ["anon", "authenticated", "service_role"]) {
        assert.equal(await value("select has_table_privilege($1,$2,'SELECT,INSERT,UPDATE,DELETE') v", role, table), false);
        assert.equal(await value("select has_function_privilege($1,$2,'EXECUTE') v", role, rpc), role === "service_role");
      }
      await db.exec("set role service_role");
      assert.equal(dailyLimit(), 3);
      assert.deepEqual(await getQuota(first), { limit: 3, remaining: 3 });
      await assert.rejects(getQuota(randomUUID()));
      await assert.rejects(reserveReading(first, "invalid"));
    });

    await t.test("one lease per duplicate, quota cap across different keys, cancellation refunds", async () => {
      const batch = await Promise.all(Array.from({ length: 5 }, () => reserveReading(first, key)));
      const hold = batch.find(r => r.status === "reserved");
      assert.ok(hold);
      assert.equal(batch.filter(r => r.status === "busy").length, 4);
      const extraKeys = ["b","c","d"].map(k => k.repeat(64));
      const attempts = await Promise.all(extraKeys.map(k => reserveReading(first, k)));
      assert.equal(attempts.filter(r => r.status === "reserved").length, 2);
      assert.equal(attempts.filter(r => r.status === "limited").length, 1);
      assert.deepEqual(await getQuota(first), { limit: 3, remaining: 0 });
      await assert.rejects(finishReading(second, key, hold.token, answer));
      await assert.rejects(finishReading(first, key, randomUUID(), null));
      assert.deepEqual(await finishReading(first, key, hold.token, answer), { limit: 3, remaining: 0 });
      assert.deepEqual(await reserveReading(first, key), { status: "cached", text: answer, limit: 3, remaining: 0 });
      await assert.rejects(finishReading(first, key, hold.token, null));
      const idx = attempts.findIndex(item => item.status === "reserved");
      const cancelled = attempts[idx];
      assert.equal(cancelled.status, "reserved");
      assert.deepEqual(await finishReading(first, extraKeys[idx], cancelled.token, null), { limit: 3, remaining: 1 });
    });

    await t.test("Beijing calendar day, cross-day free reuse, per-account isolation and sealed text", async () => {
      await db.exec("reset role; set time zone 'Pacific/Honolulu'");
      assert.equal(await value("select bool_and(quota_day=(now() at time zone 'Asia/Shanghai')::date) v from " + table), true);
      const encrypted = await value("select ciphertext v from " + table + " where cache_key=$1", key);
      assert.ok(typeof encrypted === "string" && !encrypted.includes("上六"));
      await db.exec("update " + table + " set quota_day=quota_day-1; set role service_role");
      assert.deepEqual(await reserveReading(first, key), { status: "cached", text: answer, limit: 3, remaining: 3 });
      const distinct = await reserveReading(second, key);
      assert.equal(distinct.status, "reserved");
      assert.equal(distinct.remaining, 2);
      await finishReading(second, key, distinct.token, "other account");
      await db.exec("reset role");
      await db.query("update " + table + " set ciphertext=$1 where member_id=$2", [encrypted, second]);
      await db.exec("set role service_role");
      await assert.rejects(reserveReading(second, key));
      assert.equal((await getQuota(second)).remaining, 2);
    });

    await t.test("stale workers cannot spend, refund, or displace another lease", async () => {
      const old = await reserveReading(first, other);
      assert.equal(old.status, "reserved");
      await db.exec("reset role; update " + table + " set expires_at=now()-interval '1 second'; set role service_role");
      assert.equal((await getQuota(first)).remaining, 3);
      await assert.rejects(finishReading(first, other, old.token, answer));
      const next = await reserveReading(first, other);
      assert.equal(next.status, "reserved");
      await assert.rejects(finishReading(first, other, old.token, null));
      assert.equal((await finishReading(first, other, next.token, answer)).remaining, 2);
      const expiredCache = await reserveReading(first, key);
      assert.equal(expiredCache.status, "reserved");
      await db.exec("reset role");
      assert.equal(await value("select count(*)::int v from " + table), 2);
    });

    await t.test("custom and zero limits still allow cached answers", async () => {
      await db.exec("set role service_role");
      process.env.LIUYAO_DAILY_FREE_LIMIT = "7";
      assert.deepEqual(await getQuota(first), { limit: 7, remaining: 5 });
      process.env.LIUYAO_DAILY_FREE_LIMIT = "0";
      assert.equal((await reserveReading(first, "e".repeat(64))).status, "limited");
      assert.equal((await reserveReading(first, other)).status, "cached");
      process.env.LIUYAO_DAILY_FREE_LIMIT = "not a number";
      assert.equal(dailyLimit(), 3);
    });
  } finally {
    process.env = env;
    await db.close();
  }
});
