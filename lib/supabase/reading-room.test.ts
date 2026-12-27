import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { type RoomState } from "../reading/contracts";
test("private, per-booking interpreted conversations", async (t) => {
  const db = new PGlite({ extensions: { pgcrypto } });
  const owner = randomUUID(),
    host = randomUUID(),
    other = randomUUID(),
    booking = randomUUID();
  try {
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    for (const script of [
      "main-site-baseline",
      "membership-auth",
      "report-commerce",
      "member-benefits",
      "reading-room",
      "reading-room",
    ]) {
      await db.exec(await readFile(new URL(script + ".sql", import.meta.url), "utf8"));
    }
    for (const id of [owner, host, other]) {
      await db.query(
        "insert into destiny_members(id,email,email_normalized,password_salt,password_hash) values($1,$2,$2,$3,$4)",
        [id, id + "@example.test", "s".repeat(22), "h".repeat(43)],
      );
    }
    const sync = async (
      actor: string,
      reader: boolean,
      operation: string,
      lang = "en",
      nonce = randomUUID() as string,
      after = 0,
    ) => {
      const q = await db.query<{ x: RoomState }>("select destiny_reading_sync($1,$2,$3,$4,$5,$6,$7,$8,$9) x", [
        booking,
        actor,
        reader,
        operation,
        lang,
        after,
        nonce,
        "Hello",
        "你好",
      ]);
      return q.rows[0].x;
    };
    await t.test("roles cannot query messages or invoke privileged functions", async () => {
      for (const role of ["anon", "authenticated", "service_role"]) {
        const rows = await db.query<{ tables: boolean; execute: boolean }>(
          `select has_table_privilege($1,'destiny_reading_messages','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege($1,'destiny_reading_rooms','SELECT,INSERT,UPDATE,DELETE') as tables, has_function_privilege($1,'destiny_reading_sync(uuid,uuid,boolean,text,text,bigint,uuid,text,text)','EXECUTE') as execute`,
          [role],
        );
        assert.deepEqual(rows.rows[0], { tables: false, execute: role === "service_role" });
      }
    });
    await t.test("pending, too early, wrong account, own admin and unjoined users blocked", async () => {
      await db.query(
        "insert into destiny_consultations(id,member_id,kind,slots,zone,locale) values($1,$2,'intro',array[now()+interval '1 day'],'Asia/Shanghai','en')",
        [booking, owner],
      );
      assert.equal((await sync(owner, false, "join")).code, "denied");
      await db.exec("update destiny_consultations set status='confirmed',scheduled_at=slots[1]");
      assert.equal((await sync(owner, false, "join")).code, "early");
      await db.exec(
        "update destiny_consultations set scheduled_at=now()-interval '5 seconds',slots=array[now()-interval '5 seconds']",
      );
      assert.equal((await sync(other, false, "join")).code, "denied");
      assert.equal((await sync(owner, true, "join")).code, "denied");
      assert.equal((await sync(owner, false, "sync")).code, "join");
      assert.equal((await sync(owner, false, "join", "xx")).code, "invalid");
      assert.equal((await sync(owner, false, "join")).started, false);
      assert.equal((await sync(owner, false, "check")).code, "waiting");
      assert.equal((await sync(host, true, "join")).started, true);
      assert.equal((await sync(other, true, "join")).code, "occupied");
    });
    await t.test("translation language, deduplication, incremental sync, timer", async () => {
      const id = randomUUID();
      assert.equal((await sync(owner, false, "send", "es")).code, "language");
      const sent = await sync(owner, false, "send", "en", id);
      assert.equal(sent.messages.length, 1);
      assert.equal((await sync(owner, false, "send", "en", id)).duplicate, true);
      const view = await sync(host, true, "sync");
      assert.equal(view.messages.length, 1);
      assert.equal(view.messages[0].translation, "你好");
      assert.equal(view.online, true);
      assert.equal((await sync(owner, false, "pause")).code, "denied");
      assert.equal((await sync(host, true, "pause")).paused, true);
      assert.equal((await sync(host, true, "resume")).paused, false);
      assert.equal((await sync(host, true, "sync", "en", id, sent.messages[0].seq)).messages.length, 0);
      assert.equal((await sync(owner, false, "join", "ja")).lang, "ja");
      assert.equal((await sync(host, true, "send", "en")).code, "language");
      assert.equal((await sync(host, true, "send", "ja")).messages.length, 2);
    });
    await t.test("no access on cancellation or expiry, cleanup leaves booking", async () => {
      await db.exec(
        "update destiny_consultations set scheduled_at=now()-interval '11 minutes',slots=array[now()-interval '11 minutes']",
      );
      assert.equal((await sync(owner, false, "send", "ja")).code, "ended");
      assert.equal((await sync(host, true, "sync")).code, "ended");
      await db.exec("update destiny_consultations set status='cancelled',scheduled_at=null");
      assert.equal((await sync(owner, false, "join")).code, "denied");
      await db.exec("update destiny_reading_rooms set expires=now()-interval '1 second'");
      const job = (await readFile(new URL("reading-cleanup.sql", import.meta.url), "utf8")).split("$job$")[1];
      await db.exec(job);
      assert.equal((await db.query("select seq from destiny_reading_messages")).rows.length, 0);
      assert.equal((await db.query("select id from destiny_consultations")).rows.length, 1);
    });
  } finally {
    await db.close();
  }
});
