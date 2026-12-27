import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import test from "node:test";

test("benefits use authenticated ownership, never client-supplied identities or payment state",async t=>{
  const require = createRequire(import.meta.url);
  const modules = require("node:module") as { _load: (name:string, parent:unknown, main:boolean)=>unknown };
  const load=modules._load, fetch=globalThis.fetch;
  const env={
    NEXT_PUBLIC_DESTINY_MEMBER_BENEFITS:"true",DESTINY_PAID_REPORTS_ENABLED:"true",DESTINY_REPORT_PRICE_USD:"6.99",
    SUPABASE_URL:"https://database.example.test",SUPABASE_SERVICE_ROLE_KEY:"test",DEEPSEEK_API_KEY:"test",
    PAYPAL_MODE:"live",PAYPAL_CLIENT_ID:"demo",PAYPAL_CLIENT_SECRET:"demo",PAYPAL_WEBHOOK_ID:"demo",
    DESTINY_ADMIN_MEMBER_IDS:"",
  };
  const previous=Object.entries(env).map(([k])=>[k,process.env[k]]);
  Object.assign(process.env,env);
  const memberId=randomUUID(),reportId=randomUUID(),other=randomUUID();
  let id:string=memberId, chosen:string|null=null;
  const writes: {resource:string;body:Record<string,unknown>}[]=[];
  const unexpected:string[]=[];
  const afterJobs:Array<()=>Promise<void>>=[];
  modules._load=(name,parent,main)=>name==="server-only"?{}:name==="next/server"?{
    ...load(name,parent,main) as object, after:(job:()=>Promise<void>)=>afterJobs.push(job),
  }:name==="next/headers"?{
    cookies:async()=>({get:(key:string)=>key==="dp_member_session" && id?{value:"a".repeat(43)}:undefined})
  }:load(name,parent,main);
  globalThis.fetch=async (input,init)=>{
    const url=new URL(String(input)), resource=url.pathname.replace("/rest/v1/","");
    if(url.host!=="database.example.test"){unexpected.push(url.host);throw Error("external call");}
    const body=JSON.parse(String(init?.body||"{}"));
    if(init?.method==="POST")writes.push({resource,body});
    switch(resource) {
      case "destiny_members":return Response.json([{id,email:"test@example.test",session_expires_at:new Date(Date.now()+60000)}]);
      case "destiny_report_access":return Response.json([{report_id:reportId,member_id:memberId}]);
      case "reports":return Response.json([{id:reportId,user_id:other,birth_record_id:other}]);
      case "users":return Response.json([{id:other}]);
      case "birth_records":return Response.json([{birth_time:"12:00:00"}]);
      case "destiny_report_orders":return Response.json([]);
      case "destiny_first_reports":return Response.json(chosen?[{report_id:chosen}]:[]);
      case "rpc/destiny_auth_consume_rate_limit":return Response.json([{allowed:true}]);
      case "rpc/destiny_redeem_first_report":chosen=reportId;return Response.json("unlocked");
      case "rpc/destiny_request_consultation":case "rpc/destiny_decide_consultation":return Response.json("ok");
      case "destiny_consultations":return Response.json([]);
      default: unexpected.push(resource);throw Error("unexpected");
    }
  };
  const post=(data:object,origin="https://site.example.test")=>new Request("https://site.example.test/api/test",{method:"POST",headers:{origin,"content-type":"application/json"},body:JSON.stringify(data)});
  try{
    const {POST:redeem}=require("../../app/api/reports/welcome/route.ts");
    const {POST:checkout}=require("../../app/api/checkout/paypal/route.ts");
    const {GET:account}=require("../../app/api/account/route.ts");
    const {GET:list,POST:book}=require("../../app/api/consultations/route.ts");
    await t.test("CSRF, guest, owner, checkout and idempotence",async()=>{
      id="";
      assert.equal((await redeem(post({reportId}))).status,403);
      assert.equal((await book(post({}))).status,401);
      id=other;
      assert.equal((await redeem(post({reportId,memberId}))).status,403);
      id=memberId;
      assert.equal((await redeem(post({reportId},"https://other.example.test"))).status,403);
      assert.equal((await checkout(post({reportId}))).status,409);
      assert.equal(writes.length,0);
      assert.equal((await redeem(post({reportId,memberId:other}))).status,200);
      assert.equal((await redeem(post({reportId}))).status,200);
      const claims=writes.filter(w=>w.resource==="rpc/destiny_redeem_first_report");
      assert.equal(claims.length,1);
      assert.deepEqual(claims[0].body,{p_member:memberId,p_report:reportId});
      const result=await (await account()).json();
      assert.equal(result.reports[0].access,"full");
      assert.equal(result.welcome.available,false);
      assert.equal(result.orders.length,0);
      chosen=other;
      assert.equal((await redeem(post({reportId}))).status,409);
      assert.equal((await (await account()).json()).reports[0].access,"basic");
    });
    await t.test("appointments enforce time windows, zone, owner and admin controls",async()=>{
      const slot=new Date((Math.floor(Date.now()/1800000)+9)*1800000).toISOString();
      const req={action:"request",kind:"intro",slots:[slot],zone:"Asia/Shanghai",locale:"zh",memberId:other,price:1};
      assert.equal((await book(post({...req,slots:[slot,slot]}))).status,400);
      assert.equal((await book(post({...req,zone:"Asia/Nowhere"}))).status,400);
      assert.equal((await book(post({...req,slots:[new Date().toISOString()]}))).status,400);
      assert.equal(afterJobs.length,0);
      assert.equal((await book(post(req))).status,200);
      assert.equal(afterJobs.length,1);
      await afterJobs[0]();
      assert.deepEqual(writes.at(-1)?.body,{p_member:memberId,p_kind:"intro",p_slots:[slot],p_zone:req.zone,p_locale:"zh"});
      const admin=new Request("https://site.example.test/api/consultations?desk=admin");
      assert.equal((await list(admin)).status,403);
      const decision={id:other,action:"confirm",slot,desk:"admin"};
      assert.equal((await book(post(decision))).status,403);
      assert.equal((await book(post({...decision,desk:"member"}))).status,403);
      assert.equal((await book(post({id:other,action:"cancel",p_owner:null}))).status,200);
      assert.equal(writes.at(-1)?.body.p_owner,memberId);
      process.env.DESTINY_ADMIN_MEMBER_IDS=memberId;
      assert.equal((await book(post(decision))).status,200);
      assert.equal(writes.at(-1)?.body.p_owner,null);
      assert.equal(afterJobs.length,1);
      assert.equal((await list(admin)).headers.get("Cache-Control"),"private, no-store");
    });
    assert.deepEqual(unexpected,[]);
  }finally{
    globalThis.fetch=fetch;modules._load=load;
    for(const [key,val] of previous)if(key) { if(val===undefined)delete process.env[key];else process.env[key]=val; }
  }
});
