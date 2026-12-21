"use client";
import { archetypeMotion } from "@/lib/archetype-motion";
import { Film } from "lucide-react";
import CardArtwork from "./card-artwork";
import { mobileFlowCopy } from "@/lib/mobile-flow-copy";
import { offerBirthDate } from "@/lib/birth-date-handoff";
import DayPillarReading from "./day-pillar-reading";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Sparkles, ShieldCheck, Copy, Loader2 } from "lucide-react";
import type { DayPillarCard } from "@/lib/day-pillar-cards";
import { sectionHref } from "@/lib/locale-links";
import type { DiscoveryCopy } from "@/lib/discovery";
import type { ReportLocale } from "@/lib/report-i18n";
import { trackToolEvent } from "@/lib/analytics";
import { dayPillarSharePath } from "@/lib/day-pillar-share";
import styles from "./discovery.module.css";

type FinderCard = DayPillarCard & { pinyin: string; master: string; animal: string; article: string; palette: string };
export default function BirthdayCardFinder({locale,copy,cards,initialCard,articleLabel}:{
  locale:ReportLocale;
  copy:DiscoveryCopy["finder"];
  cards:FinderCard[];
  initialCard?:FinderCard;
  articleLabel:string;
}) {
 const [limit, paletteLabel] = {
   en: ["One Day Pillar cannot tell you which elements are strong or missing. Preview the full chart with time and place, or try a palette inspired by your Day Master.", "Try these bracelet colours"],
   zh: ["仅看日柱无法判断全盘五行强弱。可补充出生时间与地点预览完整命盘，或从日主的颜色试搭手串。","试搭日主配色手串"],
   "zh-TW": ["僅看日柱無法判斷全盤五行強弱。可補充出生時間與地點預覽完整命盤，或從日主的顏色試搭手串。","試搭日主配色手串"],
   ru: ["По одному столпу дня нельзя оценить баланс пяти стихий. Укажите время и место для полной карты или попробуйте цвета стихии дня.", "Подобрать цвета браслета"],
 }[locale];
 const [revealedDate,setRevealedDate]=useState("");
 const flow=mobileFlowCopy[locale];
 const [card,setCard]=useState<FinderCard|null>(initialCard??null);
 const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [share,setShare]=useState("");const [shareMessage,setShareMessage]=useState("");
 const resultRef=useRef<HTMLDivElement>(null);
 const birthInput=useRef<HTMLInputElement>(null);
 const inFlight=useRef(false);
 useEffect(()=>{if(card){resultRef.current?.focus({preventScroll:true});resultRef.current?.scrollIntoView({block:"start",behavior:"instant"});}},[card]);
 async function reveal(event:FormEvent<HTMLFormElement>) {
  event.preventDefault(); if(inFlight.current)return;
  inFlight.current=true;
  const date=birthInput.current?.value??"";
  setBusy(true);setError("");setCard(null);setShare("");setShareMessage("");
  trackToolEvent("tool_start","day_pillar");
  try { const {calculateDateDayPillar}=await import("@/lib/day-pillar");const now=new Date();const today=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
   const result=calculateDateDayPillar(date,today);
   if(!result.ok){setError(copy.error);trackToolEvent("tool_error","day_pillar");return;}
   const found=cards.find(c=>c.pillar===result.pillar);if(!found)throw new Error("Missing card");
   setCard(found);setRevealedDate(date);
   // Native history updates useSearchParams without resetting the calculated result.
   window.history.replaceState(null,"",`${sectionHref("/discover", locale)}${locale==="en"?"?":"&"}pillar=${found.slug}`);
   trackToolEvent("tool_success","day_pillar");resultRef.current?.focus({preventScroll:true});
  }catch{setError(copy.unavailable);trackToolEvent("tool_error","day_pillar");}finally{inFlight.current=false;setBusy(false);}
 }
 async function shareCard(){if(!card)return;const url=new URL(dayPillarSharePath(locale,card.slug),window.location.origin).href;setShare(url);try{await navigator.clipboard.writeText(url);setShareMessage(copy.copied);trackToolEvent("tool_share","day_pillar");}catch{setShareMessage(copy.manual);}}
 const home=locale==="en"?"/":`/?locale=${locale}`;
 return <section className={styles.finder} id="find-your-card" aria-label={copy.label}>
  <form onSubmit={reveal} className={styles.form} data-analytics-form="day_pillar" noValidate><label htmlFor="discovery-birthday">{copy.label}</label><div className={styles.formRow}><input id="discovery-birthday" ref={birthInput} type="date" min="1800-01-01" max="2100-12-31" required aria-invalid={Boolean(error)} aria-describedby={error?"discovery-error":"discovery-privacy"}/><button disabled={busy} type="submit">{busy?<Loader2 size={16} className={styles.spin}/>:<Sparkles size={16}/>}<span>{busy?copy.busy:copy.button}</span><ArrowRight size={16}/></button></div>{error&&<p className={styles.error} id="discovery-error" role="alert">{error}</p>}<p className={styles.privacy} id="discovery-privacy"><ShieldCheck size={13}/>{copy.privacy}</p></form>
  <div ref={resultRef} tabIndex={-1} className={styles.result} aria-live="polite">
   {card?<><p className={styles.label}>{revealedDate?copy.result:copy.sharedResult}</p><div className={styles.revealed}><CardArtwork src={card.image} name={card.name} locale={locale}/><div><h2>{card.name}</h2><p>{revealedDate?copy.note:copy.sharedNote}</p>
     {archetypeMotion.some(edition => edition.slug === card.slug) && (
       <a className={styles.motionLink} href={`/motion?locale=${locale}&pillar=${card.slug}`}>
         <Film size={16} aria-hidden />
         {{ en: "See this card in motion", zh: "看这张卡动起来", "zh-TW": "看這張卡動起來", ru: "Оживить карту" }[locale]}
       </a>
     )}
   </div></div><dl className={styles.calendarFacts}><div><dt>{copy.pillarLabel}</dt><dd>{card.pillar}{locale==="en"||locale==="ru"?<small>{card.pinyin}</small>:null}</dd></div><div><dt>{copy.masterLabel}</dt><dd>{card.pillar[0]}<small>{card.master}</small></dd></div><div><dt>{copy.animalLabel}</dt><dd>{card.animal}</dd></div></dl><DayPillarReading insight={card.insight} locale={locale} growth={card.growth}/>
   <p className={styles.handoffNote}>{limit}</p>
   <a className={styles.storyLink} href={sectionHref("/atelier",locale) + (locale === "en" ? "?" : "&") + "element=" + card.palette}>{paletteLabel}<ArrowRight size={15}/></a>
   <div className={styles.resultActions}><button type="button" onClick={()=>void shareCard()}><Copy size={14}/>{copy.share}</button><a href={`${home}#report`} onClick={()=>{try{if(revealedDate)offerBirthDate(window.sessionStorage,revealedDate);}catch{}}}>{copy.full}<ArrowRight size={14}/></a></div>{revealedDate&&<p className={styles.handoffNote}>{flow.continueNote}</p>}{<a className={styles.storyLink} data-pillar-article-link={card.pillar} href={card.article}>{card.pillar} · {articleLabel}<ArrowRight size={15}/></a>}{share&&<div className={styles.share}><p role="status">{shareMessage}</p><input aria-label={copy.share} value={share} readOnly onFocus={e=>e.target.select()}/></div>}</>:<div className={styles.empty}><Sparkles size={25}/><h2>{copy.prompt}</h2><p>{copy.promptBody}</p></div>}
  </div>
 </section>;
}
