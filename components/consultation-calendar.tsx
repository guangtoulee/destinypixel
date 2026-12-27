"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, Copy, RefreshCw, X } from "lucide-react";
import { consultationPlans, halfHour, horizon, minLead, validSlots, type Consultation } from "@/lib/member-benefits";
const ReadingRoom=dynamic(()=>import("./reading-room"),{ssr:false});
import styles from "./consultation-calendar.module.css";

type Locale = "zh" | "en";
type Diary = { offset:number; items: Consultation[]; used: boolean; now: number };
type Kind = Consultation["kind"];
const zoneName = "Asia/Shanghai";
const bookingCode = (item:Consultation)=>item.id.slice(0,8).toUpperCase();
const labels = {
  zh: { intro:"免费初聊", reading:"一对一详谈", pending:"等待确认", confirmed:"预约已确认", declined:"请另选时间", completed:"时段已结束", cancelled:"已取消", expired:"时间已过" },
  en: { intro:"Free introduction", reading:"Full reading", pending:"Awaiting confirmation", confirmed:"Confirmed", declined:"Please try other times", completed:"Time ended", cancelled:"Cancelled", expired:"Expired" }
};
function formatTime(iso:string, locale:Locale, zone:string) {
  return new Intl.DateTimeFormat(locale==="zh"?"zh-CN":"en-US",{
    timeZone:zone,month:"short",day:"numeric",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZoneName:"shortOffset",
  }).format(new Date(iso));
}
function pricing(kind: Kind, locale: Locale) {
  const {minutes,usd}=consultationPlans[kind];
  return minutes+(locale==="zh"?" 分钟":" min")+(usd?" · US$"+usd:"");
}
function confirmation(row: Consultation) {
  const date = formatTime(row.scheduled_at!,row.locale,row.zone)+" ("+row.zone+")";
  return row.locale==="zh"
    ? `你的 DestinyPixel ${labels.zh[row.kind]}已确认，时间为 ${date}，${pricing(row.kind,row.locale)}。预约号 ${bookingCode(row)}。请在预约时间登录「我的账号」，点击「进入解读室」。https://www.destinypixel.com/account?locale=zh&view=appointments#appointments`
    : `Your DestinyPixel session is confirmed for ${date}, ${pricing(row.kind,row.locale)}. Booking ${bookingCode(row)}. At the scheduled time, sign in and choose “Enter reading room” at https://www.destinypixel.com/account?view=appointments#appointments.`;
}

function Picker({locale,now,selected,change}:{locale:Locale;now:number;selected:string[];change:(slots:string[])=>void}) {
  const zh=locale==="zh";
  const [pickedDay,setDay]=useState("");
  const [period,setPeriod]=useState<number|null>(null);
  const strip=useRef<HTMLDivElement>(null);
  const days = new Map<string,Date[]>();
  for(let ms=(Math.floor((now+minLead)/halfHour)+1)*halfHour;ms<=now+horizon;ms+=halfHour) {
    const d=new Date(ms), key=d.toDateString();
    if (!days.has(key)) days.set(key,[]);
    days.get(key)!.push(d);
  }
  const current=days.has(pickedDay)?pickedDay:[...days.keys()][0];
  const times=days.get(current)!;
  const band=(d:Date)=>Math.floor(d.getHours()/6);
  const active=period!==null && times.some(d=>band(d)===period)?period:band(times.find(d=>d.getHours()>=9)??times[0]);
  const language=zh?"zh-CN":"en-US";
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  return <>
    <div className={styles.line}><strong>{zh?"选 1 到 3 个方便的时间":"Choose 1–3 possible times"}</strong><span>{selected.length} / 3</span></div>
    <p>{zh?"以下都是你的当地时间":"Your local time"} · {zone}</p>
    <div className={styles.days}>
      <button type="button" aria-label={zh?"往前看":"Earlier dates"} onClick={()=>strip.current?.scrollBy({left:-220})}><ChevronLeft size={17}/></button>
      <div ref={strip}>{[...days.entries()].map(([key,[date]])=>
        <button type="button" key={key} aria-pressed={current===key} onClick={()=>{setDay(key);setPeriod(null);}}>
          <small>{date.toLocaleDateString(language,{weekday:"short"})}</small>
          {date.toLocaleDateString(language,{month:"numeric",day:"numeric"})}
        </button>)}</div>
      <button type="button" aria-label={zh?"往后看":"Later dates"} onClick={()=>strip.current?.scrollBy({left:220})}><ChevronRight size={17}/></button>
    </div>
    <div className={styles.bands}>{(zh?["凌晨","上午","下午","晚上"]:["00–06","06–12","12–18","18–24"]).map((name,i)=>
      <button type="button" key={name} disabled={!times.some(d=>band(d)===i)} aria-pressed={active===i} onClick={()=>setPeriod(i)}>{name}</button>)}</div>
    <div className={styles.times}>{times.filter(d=>band(d)===active).map(d=>{
      const slot=d.toISOString(), on=selected.includes(slot);
      const duplicate=times.some(other=>other!==d && other.getHours()===d.getHours() && other.getMinutes()===d.getMinutes());
      return <button type="button" key={slot} aria-pressed={on} disabled={!on && selected.length>=3} onClick={()=>change(on?selected.filter(s=>s!==slot):[...selected,slot].sort())}>
        {d.toLocaleTimeString(language,{hour:"2-digit",minute:"2-digit",hourCycle:"h23",...(duplicate?{timeZoneName:"shortOffset"}:{})})}
      </button>;
    })}</div>
    <div className={styles.picks}>{selected.map(slot=><button type="button" key={slot} onClick={()=>change(selected.filter(s=>s!==slot))}>
      {formatTime(slot,locale,zone)}<X aria-label={zh?"移除":"Remove"} size={14}/>
    </button>)}</div>
  </>;
}

export default function ConsultationCalendar({locale,admin=false,compact=false}:{locale:Locale;admin?:boolean;compact?:boolean}) {
  const zh=locale==="zh", t=labels[locale];
  const [expanded,expand]=useState(!compact);
  const [data,setData]=useState<Diary|null>(null);
  const [plan,setPlan]=useState<Kind>("intro");
  const [selected,select]=useState<string[]>([]);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [cancel,setCancel]=useState("");
  const [room,openRoom]=useState<{booking:Consultation;now:number}|null>(null);
  const version=useRef(0);
  const endpoint="/api/consultations"+(admin?"?desk=admin":"");
  const load=useCallback(async()=>{
    const id=++version.current;
    try {
      const r=await fetch(endpoint,{cache:"no-store"});
      if(!r.ok) throw new Error(r.status===401||r.status===403?"login":"network");
      const body:Diary=await r.json();
      if(id===version.current) {
        setData({...body,offset:body.now-Date.now()}); setError("");
        if (body.items.some(row=>row.status==="confirmed")) setNotice("");
      }
    } catch(e) {
      if(id!==version.current) return;
      const denied=e instanceof Error && e.message==="login";
      if(denied){setData(null);openRoom(null);}
      setError(denied?(zh?"请重新登录。":"Please sign in again."):(zh?"未能更新预约，请刷新确认。":"Refresh to check the latest status."));
    }
  },[endpoint,zh]);
  useEffect(()=>{
    const refresh=()=>{if(!document.hidden) void load();};
    const initial=window.setTimeout(refresh,0);
    const timer=window.setInterval(refresh,60000);
    document.addEventListener("visibilitychange",refresh);
    if(!admin && !compact && location.hash==="#appointments") document.getElementById("appointments")?.scrollIntoView();
    return ()=>{clearTimeout(initial);clearInterval(timer);document.removeEventListener("visibilitychange",refresh);};
  },[load,admin,compact]);
  const kind=data?.used?"reading":plan;
  const active=data?.items.some(item=>item.status==="pending"||item.status==="confirmed");
  async function change(action:string,id?:string,slot?:string) {
    if(busy) return;
    setBusy(true); setNotice(""); setCancel(""); version.current++;
    try {
      const fields=action==="request"?{kind,locale,slots:selected,zone:Intl.DateTimeFormat().resolvedOptions().timeZone}:{id,slot};
      const res=await fetch("/api/consultations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,desk:admin?"admin":"member",...fields})});
      const reply=await res.json();
      await load();
      if(!res.ok || !reply.ok) {
        const reasons:Record<string,string>={
          busy:zh?"有时间刚被订走，请改选其他时间。":"A time was just taken. Please choose again.",
          invalid:zh?"请选两小时后、未来 21 天内的时间。":"Choose times at least two hours ahead, within 21 days.",
          used:zh?"本账号已用过免费初聊。":"This account has used its free introduction.",
          active:zh?"请先处理已有预约。":"You already have a booking.",
          RATE_LIMITED:zh?"操作太频繁，请稍后再试。":"Please wait before trying again.",
        };
        setNotice(reasons[reply.code] ?? (zh?"预约状态有变化，请刷新后核对。":"Refresh the booking to check its status."));
        return;
      }
      select([]);
      setNotice(action==="request"?"":
        admin ? (zh?"已更新会员的预约页。":"Member’s booking page updated."):(zh?"已取消，可以重新选时间。":"Cancelled. You can choose new times."));
    } catch {setNotice(zh?"请先刷新核对预约状态，再重试。":"Refresh and check your bookings before trying again.");}
    finally {setBusy(false);}
  }
  async function copyNotice(item:Consultation) {
    const message=confirmation(item);
    try {await navigator.clipboard.writeText(message); setNotice(zh?"已复制，可自行发送。":"Copied. Ready to send manually.");}
    catch {setNotice(message);}
  }
  if(compact && !expanded && !active && !error && !notice) return <a className={styles.entry}
    href={zh?"/account?locale=zh&view=appointments#appointments":"/account?view=appointments#appointments"}
    onClick={e=>{e.preventDefault();expand(true);}}>
    <CalendarDays size={21} aria-hidden/><span><strong>{zh?"预约一对一解读":"Book a private reading"}</strong>
      <small>{data?.used ? pricing("reading",locale) : data?.items[0] ? t[data.items[0].status] : zh?"第一次可以免费聊 10 分钟":"Start with a free 10-minute chat"}</small></span>
    <ChevronRight size={18} aria-hidden/>
  </a>;
  return <section className={styles.calendar} id="appointments" aria-labelledby="booking-title">
    <div className={styles.line}>
      <h2 id="booking-title"><CalendarDays size={21} aria-hidden/>{admin?(zh?"预约管理":"Bookings"):(zh?"预约一对一解读":"Book a private reading")}</h2>
      <button type="button" className={styles.refresh} onClick={()=>void load()} aria-label={zh?"刷新预约":"Refresh bookings"} disabled={busy}><RefreshCw size={16}/></button>
    </div>
    {admin && <p>{zh?"按北京时间显示。新预约会发邮件提醒你。确认后，双方到点从预约卡片进入解读室。":"Times in Beijing. New requests trigger an inbox alert. Join the room from the confirmed booking at the agreed time."}</p>}
    {error && <p role="alert">{error}</p>}
    {!data && !error && <p>{zh?"正在查看预约…":"Checking bookings…"}</p>}
    {notice && <p className={styles.notice} role="status">{notice}</p>}
    {admin && data && !data.items.length && <p>{zh?"暂时没有待处理的预约。":"No upcoming requests."}</p>}
    {data?.items.slice(0,admin?data.items.length:3).map(item=>{
      const pending=item.status==="pending", confirmed=item.status==="confirmed";
      const local=admin?zoneName:item.zone;
      if (!pending && !confirmed) return <p key={item.id} className={styles.history}>{t[item.kind]} · {formatTime(item.scheduled_at??item.slots[0],locale,local)} · {t[item.status]}</p>;
      return <article className={styles.ticket} key={item.id}>
        <div className={styles.line}><strong>{t[item.status]}</strong><span>#{bookingCode(item)}</span></div>
        <p>{t[item.kind]} · {pricing(item.kind,locale)}</p>
        {admin && <p>{zh?"账号邮箱（未核验）":"Account email (unverified)"} · {item.contact} · {item.zone} · {item.locale.toUpperCase()}</p>}
        {pending && <p>{admin?(zh?"点选一个时间确认":"Confirm one time"):(zh?"请回来查看结果，确认前时间还没定。":"Check back here. Your time is not yet reserved.")}</p>}
        {!admin && <p>{local}</p>}
        {(item.scheduled_at?[item.scheduled_at]:item.slots).map(time=>admin && pending?
          <button className={styles.confirm} type="button" key={time} disabled={busy||Date.parse(time)<=data.now} onClick={()=>change("confirm",item.id,time)}>
            <Check size={15} aria-hidden/>{formatTime(time,locale,local)}</button>:
          <div className={styles.time} key={time}><Clock3 size={15} aria-hidden/>{formatTime(time,locale,local)}</div>)}
        {confirmed && <>
          <button type="button" className={styles.submit} onClick={()=>openRoom({booking:item,now:Date.now()+(data?.offset??0)})}>
            {zh?"进入解读室":"Enter reading room"}<ChevronRight size={16}/>
          </button>
          <p>{zh?"到点即可聊天，跨语言消息由 DeepSeek 翻译。":"Chat opens at your scheduled time. DeepSeek translates messages between languages."}</p>
          {admin && <button type="button" className={styles.confirm} onClick={()=>copyNotice(item)}><Copy size={15}/>{zh?"复制确认通知":"Copy confirmation"}</button>}
        </>}
        {(pending||Date.parse(item.scheduled_at!)>data.now) && (cancel===item.id?
          <div className={styles.line}><button type="button" disabled={busy} onClick={()=>change(admin&&pending?"decline":"cancel",item.id)}>{admin&&pending?(zh?"确认退回":"Decline request"):(zh?"确认取消预约":"Yes, cancel")}</button>
          <button type="button" onClick={()=>setCancel("")}>{zh?"返回":"Keep"}</button></div>:
          <button type="button" className={styles.cancel} disabled={busy} onClick={()=>setCancel(item.id)}>{admin&&pending?(zh?"时间不合适，请对方重选":"Ask for new times"):(zh?"取消预约":"Cancel booking")}</button>)}
      </article>;
    })}
    {data && !admin && !active && <>
      <div className={styles.plans}>
        {(["intro","reading"] as const).map(k=>
          <button type="button" key={k} aria-pressed={kind===k} disabled={data.used&&k==="intro"} onClick={()=>setPlan(k)}>
            <strong>{t[k]}</strong><span>{k==="intro"&&data.used?(zh?"已使用":"Used"):pricing(k,locale)}</span>
          </button>)}
      </div>
      <p>{kind==="intro"?(zh?"先聊一个你最在意的问题，看看适不适合继续。每个账号一次，聊完不自动续费。":"Bring one question and see if it’s a good fit. Once per account, with no automatic extension."):
        (zh?"围绕一个主题深入聊。试行价，预约时不扣款，确认时间后再商量付款方式。":"Explore one topic in depth. Introductory price. No charge at booking. We’ll arrange payment after confirmation.")}</p>
      <hr/>
      <Picker now={data.now} locale={locale} selected={selected} change={select}/>
      <button type="button" className={styles.submit} disabled={busy||!validSlots(selected,data.now)} onClick={()=>change("request")}>
        {busy?(zh?"提交中…":"Sending…"):(zh?"提交预约":"Request a time")} · {kind==="intro"?(zh?"免费":"Free"):"US$"+consultationPlans.reading.usd}
      </button>
      <p>{zh?"提前 2 小时，可约未来 21 天。请回来查看确认结果，开始前可取消或重约。":"Book 2 hours to 21 days ahead. Check back for confirmation. Cancel or rebook before the session starts."}</p>
      <p>{zh?"预约会保存时段和时区。接待人员可查看你的账号邮箱。":"We save your times and time zone. The booking team can see your account email."}</p>
    </>}
    {room&&<ReadingRoom booking={room.booking} serverNow={room.now} admin={admin} locale={locale}
      close={()=>{openRoom(null);void load();}}/>}
  </section>;
}
