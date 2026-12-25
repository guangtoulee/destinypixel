import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

test("welcome and reservations in isolated PostgreSQL", async t => {
  const db = new PGlite({ extensions: { pgcrypto } });
  const a = randomUUID(), b = randomUUID();
  async function value(sql: string, ...args: unknown[]) {
    return (await db.query<{v: string}>(sql, args)).rows[0]?.v;
  }
  try {
    await db.exec("create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;");
    for (const name of ["main-site-baseline","membership-auth","report-commerce","member-benefits","member-benefits"]) {
      await db.exec(await readFile(new URL(name+".sql",import.meta.url),"utf8"));
    }
    await t.test("browser roles cannot view or grant benefits",async () => {
      for (const role of ["anon","authenticated"]) {
        for (const table of ["destiny_first_reports","destiny_consultations"]) {
          assert.equal(await value("select has_table_privilege($1,$2,'SELECT,INSERT,UPDATE,DELETE') v",role,table),false);
        }
        for (const f of ["destiny_redeem_first_report(uuid,uuid)","destiny_request_consultation(uuid,text,timestamptz[],text,text)","destiny_decide_consultation(uuid,uuid,text,timestamptz)"]) {
          assert.equal(await value("select has_function_privilege($1,$2,'EXECUTE') v",role,f),false);
        }
      }
    });
    for (const id of [a,b]) await db.query("insert into destiny_members(id,email,email_normalized,password_salt,password_hash) values($1,$2,$2,$3,$4)",[id,id+"@example.test","s".repeat(22),"h".repeat(43)]);
    await t.test("only one owned report, repeatable, never a payment",async () => {
      const make = (id:string) => value("select destiny_create_private_report($1::jsonb,$2,null) v",JSON.stringify({
        birth:{name:"Test",gender:"female",locale:"zh",birthDate:"1990-01-01",birthTime:"12:00",birthPlace:"Synthetic",latitude:30,longitude:120,timezone:"Asia/Shanghai",trueSolarTime:"12:00"},
        bazi:{test:true},astro:{test:true},aiContent:{overview:"Synthetic"}
      }),id);
      const first=await make(a), second=await make(a), third=await make(b);
      const redeem=(id:string,report:string)=>value("select destiny_redeem_first_report($1,$2) v",id,report);
      assert.equal(await redeem(b,first),"invalid");
      assert.equal(await redeem(a,first),"unlocked");
      assert.equal(await redeem(a,first),"unlocked");
      assert.equal(await redeem(a,second),"used");
      assert.equal(await value("select count(*)::int v from destiny_report_orders"),0);
      await db.query("insert into destiny_report_orders(member_id,report_id,amount_cents,currency,mode) values($1,$2,699,'USD','live')",[b,third]);
      assert.equal(await redeem(b,third),"order");
      assert.equal(await value("select count(*)::int v from destiny_first_reports"),1);
    });
    const start = Math.ceil(Date.now()/1800000)*1800000+86400000;
    const x=new Date(start).toISOString(),y=new Date(start+1800000).toISOString();
    const book=(member:string,slots:string[],kind="intro")=>value("select destiny_request_consultation($1,$2,$3,'Asia/Shanghai','zh') v",member,kind,slots);
    const decide=(id:string,owner:string|null,action:string,slot:string|null=null)=>value("select destiny_decide_consultation($1,$2,$3,$4) v",id,owner,action,slot);
    const ticket=(member:string)=>value("select id v from destiny_consultations where member_id=$1 and status='pending'",member);
    await t.test("invalid times, isolated cancellation, admin-only selection and double-booking",async()=>{
      for (const times of [[],[x,x],[new Date(1000).toISOString()],[new Date(start+1).toISOString()],[new Date(start+22*86400000).toISOString()]]) assert.equal(await book(a,times),"invalid");
      assert.equal(await book(a,[x]),"ok");
      assert.equal(await book(a,[y],"reading"),"active");
      const id=await ticket(a);
      assert.equal(await decide(id,b,"cancel"),"invalid");
      assert.equal(await decide(id,a,"confirm",x),"invalid");
      assert.equal(await decide(id,null,"confirm",y),"stale");
      assert.equal(await book(b,[x,y]),"ok");
      const bid=await ticket(b);
      assert.equal(await decide(id,null,"confirm",x),"ok");
      assert.equal(await decide(bid,null,"confirm",x),"busy");
      assert.equal(await decide(bid,null,"confirm",y),"ok");
      assert.equal(await decide(bid,b,"cancel"),"ok");
      assert.equal(await book(b,[x]),"busy");
      assert.equal(await book(b,[y]),"ok");
      assert.equal(await decide(await ticket(b),null,"decline"),"ok");
      await db.exec("update destiny_consultations set slots=array[now()-interval '1 hour'],scheduled_at=now()-interval '1 hour' where status='confirmed'");
      assert.equal(await decide(id,a,"cancel"),"stale");
      assert.equal(await book(a,[y]),"used");
      assert.equal(await book(a,[y],"reading"),"ok");
      await db.exec("update destiny_consultations set slots=array[now()-interval '1 hour'] where status='pending'");
      assert.equal(await book(a,[y],"reading"),"ok");
    });
  } finally { await db.close(); }
});
