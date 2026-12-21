"use client";
import { pillarArticleHref, pillarCrossLinkCopy, pillarLibraryHref, pillarLibraryCopy } from "@/lib/day-pillar-library";

import { journalLanguageTags, sectionHref } from "@/lib/locale-links";

import Image from "next/image";
import { SiteHeaderV2 } from "./v2/site-chrome";
import DayPillarReading from "./day-pillar-reading";
import Link from "next/link";
import { useRef, useState, type FormEvent, type PointerEvent } from "react";
import { ArrowRight, CalendarDays, Check, Compass, Copy, Download, Gem, Loader2, MoveUpRight, Rotate3D, ShieldCheck, Sparkles } from "lucide-react";
import type { DayPillarCard, DayPillarLocale } from "@/lib/day-pillar-cards";
import { dayPillarSharePath } from "@/lib/day-pillar-share";
import { trackToolEvent } from "@/lib/analytics";
import styles from "./day-pillar-experience.module.css";

const copy = {
  en: {
    home: "Home", discover: "Find your Day Pillar and Day Master", learn: "Beginner’s guide", explainer: "What is a Day Pillar?", eyebrow: "60 ORIGINAL ILLUSTRATIONS", title: "Your Birthday Character Card",
    intro: "Enter your birthday to meet one of 60 characters. Read the story behind the illustration, save your card or share it with friends. No account needed.",
    date: "Your Gregorian birth date", reveal: "Reveal my character", busy: "Finding your card…", privacy: "Calculated in this page. Your date is not uploaded or saved.",
    conventionTitle: "A date preview, with room to refine.", convention: "Your first card comes from your calendar birth date. A full birth map also considers time and place, which can change a result close to midnight.",
    invalid: "Enter a valid Gregorian date, including the year.", range: "Choose a birth date from 1800 to 2100.", future: "Your birth date cannot be in the future.", unavailable: "The card calculator could not load. Please try again.",
    sample: "SAMPLE CARD", shared: "SHARED CARD", calculated: "YOUR BIRTHDAY CARD", sampleNote: "An example from the sixty-card collection. Enter your date to find your preview.", sharedNote: "This link shares a card type only. Enter your own date to find your preview.", calculatedNote: "Based on your calendar date. Your birth time and city may change the calibrated result, especially near midnight.",
    cultural: "DestinyPixel’s original imagery draws on the sixty stem–branch combinations. These archetypes are a cultural and creative lens for reflection, not a personality test or a prediction.",
    tilt: "Tilt the card", resetTilt: "Reset the tilt", image: "Save image", share: "Copy card link", copied: "Link copied — your birth date is not included.", manualCopy: "Copy this public card link.", shareLabel: "Public card link", shareNote: "Shares this archetype, never your birth date or a private report.",
    next: "BRING THE REST OF YOUR STORY", nextTitle: "What else is in your birth map?", nextBody: "Continue on the main site with your birth time and city. These details add depth to your personal birth map. A result near midnight can shift to the adjacent day.", nextAction: "Continue to my birth map", nextNote: "You will enter your details again on the main form. This page does not transfer or store them.",
    atelier: "Explore the crystal bracelet atelier", footer: "Birth symbolism. Space for your own meaning.", collection: "60 ARCHETYPES · ONE FIRST STEP",
  },
  zh: {
    home: "首页", discover: "查询日柱与日主", learn: "入门指南（英文）", explainer: "日柱是什么？", eyebrow: "六十甲子 · 六十张原创插画", title: "你的生日角色卡",
    intro: "输入公历生日，看看哪位角色与你相遇。读一读插画背后的故事，保存卡面，或把这张卡分享给朋友。免费体验，无需注册。",
    date: "你的公历出生日期", reveal: "揭晓我的角色卡", busy: "正在寻找你的卡片…", privacy: "仅在当前页面计算，出生日期不上传、不保存。",
    conventionTitle: "先看日期意象，再补齐出生坐标。", convention: "初算采用公历日期，以午夜零点换日，尚未按出生时间与地点校准。完整出生图谱还需要出生时间和地点。",
    invalid: "请输入有效的公历日期，包含完整年份。", range: "请选择 1800 至 2100 年之间的出生日期。", future: "出生日期不能晚于今天。", unavailable: "计算组件暂时未能加载，请再试一次。",
    sample: "意象卡示例", shared: "分享的意象卡", calculated: "你的生日角色卡", sampleNote: "这是六十张意象卡中的一张示例。输入生日，查看你的日期初算结果。", sharedNote: "这个链接只分享一种卡片意象。输入自己的生日，再看你的日期初算结果。", calculatedNote: "当前结果基于公历日期。补充出生时间和城市后，校准结果可能改变，尤其在午夜附近。",
    cultural: "这些原创意象以六十干支为创作起点，用于文化体验与自我观察，不是人格测验，也不预言未来。",
    tilt: "轻转卡片", resetTilt: "恢复正面", image: "保存卡面", share: "复制卡片链接", copied: "链接已复制，不包含你的出生日期。", manualCopy: "可以复制下方的公开卡片链接。", shareLabel: "公开卡片链接", shareNote: "分享的只有这种意象，不包含生日或私人报告。",
    next: "把出生坐标补充完整", nextTitle: "你的出生图谱里还有什么？", nextBody: "回到主站，补充出生时间与城市。进一步校准日柱，探索更完整的性格与人生图谱。午夜附近的结果可能移到相邻一天。", nextAction: "继续查看出生图谱", nextNote: "需要在主站表单重新填写资料；本页不会传递或储存出生信息。",
    atelier: "去灵石手串工坊看看", footer: "从出生意象出发，为自己的理解留白。", collection: "六十种意象 · 一个开始",
  },
  "zh-TW": {
    home: "首頁", discover: "查詢日柱與日主", learn: "入門指南（英文）", explainer: "日柱是什麼？", eyebrow: "六十甲子 · 六十張原創插畫", title: "你的生日角色卡",
    intro: "輸入國曆生日，看看你會遇見哪位角色。讀讀插畫背後的故事，儲存卡面，或把這張卡分享給朋友。免費體驗，無須註冊。",
    date: "你的國曆出生日期", reveal: "揭曉我的角色卡", busy: "正在尋找你的角色…", privacy: "只在此頁面計算，不會上傳或儲存生日。",
    conventionTitle: "先從生日認識你的角色。", convention: "初步結果以國曆日期為準，午夜零點換日。製作完整出生圖譜還需要出生時間與地點，接近午夜出生時，結果可能相差一天。",
    invalid: "請輸入有效的國曆日期，包含完整年份。", range: "請選擇 1800 至 2100 年之間的出生日期。", future: "出生日期不能晚於今天。", unavailable: "目前無法載入計算工具，請再試一次。",
    sample: "角色卡範例", shared: "分享的角色卡", calculated: "你的生日角色卡", sampleNote: "這是六十張插畫中的一張，輸入生日即可查看自己的角色。", sharedNote: "這個連結只分享角色。輸入你的生日，看看你會遇見誰。", calculatedNote: "這張卡依國曆生日選出。若在午夜前後出生，補充出生時間及城市後，結果可能改變。",
    cultural: "DestinyPixel 以六十干支為靈感創作這些角色，供文化體驗與自我探索之用，無法據此判定性格或預測未來。",
    tilt: "輕轉卡片", resetTilt: "恢復正面", image: "儲存卡面", share: "複製卡片連結", copied: "已複製連結，未包含你的出生日期。", manualCopy: "請複製下方的公開卡片連結。", shareLabel: "公開卡片連結", shareNote: "只分享這個角色，生日和私人報告不會公開。",
    next: "補上出生時間與城市", nextTitle: "你的出生圖譜裡還有什麼？", nextBody: "回到首頁填寫出生時間與地點，進一步探索角色以外的個人故事。午夜前後的結果可能移到相鄰的一天。", nextAction: "繼續查看出生圖譜", nextNote: "請在首頁重新填寫資料，這裡不會傳送或儲存出生資訊。",
    atelier: "探索水晶手串工坊", footer: "從出生意象出發，為自己的理解留白。", collection: "六十種意象 · 一個開始",
  },
  ru: {
    home: "Главная", discover: "Узнать столп и господина дня", learn: "Для начинающих (англ.)", explainer: "Что такое столп дня?", eyebrow: "60 АВТОРСКИХ ИЛЛЮСТРАЦИЙ", title: "Карточка персонажа по дате рождения",
    intro: "Введите дату рождения и познакомьтесь с одним из 60 персонажей. Прочитайте его историю, сохраните иллюстрацию или поделитесь ей с друзьями. Бесплатно, без регистрации.",
    date: "Дата рождения по григорианскому календарю", reveal: "Узнать своего персонажа", busy: "Ищем вашу карточку…", privacy: "Расчёт выполняется в браузере. Дата не отправляется на сервер и не сохраняется.",
    conventionTitle: "Сначала нужна только дата.", convention: "Мы считаем началом суток полночь. Для полной карты нужны ещё время и место рождения. Если вы родились около полуночи, после уточнения может измениться и персонаж.",
    invalid: "Укажите корректную дату рождения, включая год.", range: "Укажите год с 1800 по 2100.", future: "Дата рождения не может быть в будущем.", unavailable: "Не удалось загрузить инструмент. Попробуйте ещё раз.",
    sample: "ПРИМЕР КАРТОЧКИ", shared: "ВАМ ОТПРАВИЛИ КАРТОЧКУ", calculated: "ВАША КАРТОЧКА", sampleNote: "Один из 60 персонажей. Введите дату рождения, чтобы увидеть своего.", sharedNote: "В ссылке есть только код персонажа. Введите свою дату рождения, чтобы найти свой образ.", calculatedNote: "Карточка выбрана по календарной дате. Если вы родились около полуночи, уточнение времени и города может изменить результат.",
    cultural: "Эти иллюстрации DestinyPixel вдохновлены 60 сочетаниями небесных стволов и земных ветвей. Это повод задуматься о себе. По ним нельзя предсказать будущее или точно определить характер.",
    tilt: "Наклонить", resetTilt: "Выровнять", image: "Сохранить", share: "Скопировать ссылку", copied: "Ссылка скопирована. В ней нет вашей даты рождения.", manualCopy: "Скопируйте ссылку ниже.", shareLabel: "Ссылка на карточку", shareNote: "В ссылке указан только персонаж. Дата рождения и личный отчёт останутся у вас.",
    next: "ВРЕМЯ И МЕСТО РОЖДЕНИЯ", nextTitle: "Что ещё есть в вашей карте?", nextBody: "Укажите время и город рождения на главной странице, чтобы изучить полную карту. При рождении около полуночи расчёт может сдвинуться на соседнюю дату.", nextAction: "К карте рождения", nextNote: "Вам нужно будет снова ввести данные. Эта страница не сохраняет и не передаёт их.",
    atelier: "Мастерская браслетов", footer: "У каждого образа может быть своё значение для вас.", collection: "КОЛЛЕКЦИЯ ИЗ 60 ПЕРСОНАЖЕЙ",
  },
};

function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function DayPillarExperience({ locale, cards, initialPillar, isShared }: { locale: DayPillarLocale; cards: DayPillarCard[]; initialPillar: string; isShared: boolean }) {
  const text = copy[locale];
  const [pillar, setPillar] = useState(initialPillar);
  const [mode, setMode] = useState<"sample" | "shared" | "calculated">(isShared ? "shared" : "sample");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [shareLink, setShareLink] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const [tilted, setTilted] = useState(false);
  const artRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const birthInput = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const card = cards.find((item) => item.pillar === pillar) ?? cards[0];
  const home = sectionHref("/", locale);
  const chinese = locale === "zh" || locale === "zh-TW";

  async function reveal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    const date = birthInput.current?.value ?? "";
    setBusy(true); setError("");
    trackToolEvent("tool_start", "day_pillar");
    try {
      const { calculateDateDayPillar } = await import("@/lib/day-pillar");
      const result = calculateDateDayPillar(date, localToday());
      if (!result.ok) { setError(result.error === "unsupported-year" ? text.range : result.error === "future-date" ? text.future : text.invalid); trackToolEvent("tool_error", "day_pillar"); return; }
      const nextCard = cards.find((item) => item.pillar === result.pillar);
      if (!nextCard) { setError(text.unavailable); trackToolEvent("tool_error", "day_pillar"); return; }
      setPillar(result.pillar); setMode("calculated"); setShareLink(""); setShareMessage(""); setTilted(false);
      window.history.replaceState(null, "", dayPillarSharePath(locale, nextCard.slug));
      trackToolEvent("tool_success", "day_pillar");
      resultRef.current?.focus({ preventScroll: true });
      if (window.matchMedia("(max-width: 820px)").matches) resultRef.current?.scrollIntoView({ behavior: "instant", block: "start" });
    } catch { setError(text.unavailable); trackToolEvent("tool_error", "day_pillar"); }
    finally { inFlight.current = false; setBusy(false); }
  }

  function moveLight(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    artRef.current?.style.setProperty("--rotate-x", `${(0.5 - y) * 10}deg`);
    artRef.current?.style.setProperty("--rotate-y", `${(x - 0.5) * 10}deg`);
    artRef.current?.style.setProperty("--light-x", `${x * 100}%`);
    artRef.current?.style.setProperty("--light-y", `${y * 100}%`);
  }

  function resetLight() {
    for (const property of ["--rotate-x", "--rotate-y", "--light-x", "--light-y"]) artRef.current?.style.removeProperty(property);
  }

  async function saveCard() {
    const link = document.createElement("a");
    link.href = card.image;
    link.download = `destinypixel-${card.slug}.jpg`;
    try {
      const image = new window.Image();
      image.src = card.image;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      const scale = canvas.width / 896;
      canvas.height = image.naturalHeight + Math.round(146 * scale);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.drawImage(image, 0, 0);
      context.translate(0, image.naturalHeight);
      context.scale(scale, scale);
      context.fillStyle = "#f9f6ee";
      context.fillRect(0, 0, 896, 147);
      context.textAlign = "center";
      context.fillStyle = "#312943";
      context.font = "bold 36px Georgia, serif";
      context.fillText(`DestinyPixel · ${card.name}`, 448, 60, 820);
      context.font = "25px system-ui, sans-serif";
      context.fillText(`www.destinypixel.com${dayPillarSharePath(locale, card.slug)}`, 448, 108, 820);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
      if (blob) {
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = `destinypixel-${card.slug}.png`;
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
    } catch {
      // Browsers without canvas export can still save the original illustration.
    }
    link.click();
    trackToolEvent("tool_export", "day_pillar");
  }

  async function copyLink() {
    const url = new URL(dayPillarSharePath(locale, card.slug), window.location.origin).href;
    setShareLink(url);
    try { await navigator.clipboard.writeText(url); setShareMessage(text.copied); trackToolEvent("tool_share", "day_pillar"); }
    catch { setShareMessage(text.manualCopy); }
  }

  return <main className={styles.page} lang={journalLanguageTags[locale]}>
    <SiteHeaderV2
      locale={locale} basePath="/day-pillar"
      localePath={target => mode === "sample"
        ? sectionHref("/day-pillar", target)
        : dayPillarSharePath(target, card.slug)}
    />
    <div className={styles.mainGrid}>
      <section className={styles.introduction}>
        <p className={styles.eyebrow}><Sparkles size={14} aria-hidden="true" />{text.eyebrow}</p><h1>{text.title}</h1><p className={styles.lead}>{text.intro}</p>
        <form className={styles.form} onSubmit={reveal} data-analytics-form="day_pillar" noValidate>
          <label htmlFor="day-pillar-date"><CalendarDays size={15} aria-hidden="true" />{text.date}</label>
          <input id="day-pillar-date" ref={birthInput} type="date" onInput={() => setError("")} min="1800-01-01" max="2100-12-31" autoComplete="off" aria-invalid={Boolean(error)} aria-describedby={error ? "day-pillar-error day-pillar-convention" : "day-pillar-convention"} required />
          <button className={styles.primary} disabled={busy} type="submit">{busy ? <Loader2 size={17} className={styles.spin} aria-hidden="true" /> : <Sparkles size={17} aria-hidden="true" />}{busy ? text.busy : text.reveal}<ArrowRight size={16} aria-hidden="true" /></button>
          {error && <p id="day-pillar-error" className={styles.error} role="alert">{error}</p>}
          <p className={styles.privacy}><ShieldCheck size={14} aria-hidden="true" />{text.privacy}</p>
        </form>
        <aside className={styles.convention} id="day-pillar-convention"><Compass size={20} aria-hidden="true" /><div><h2>{text.conventionTitle}</h2><p>{text.convention}</p></div></aside>
      </section>
      <section className={styles.result} ref={resultRef} tabIndex={-1} aria-label={text[mode]}>
        <div className={styles.resultHeading}><p className={styles.eyebrow} aria-live="polite">{text[mode]}</p><span>{chinese ? card.pillar : locale === "ru" ? "60 ПЕРСОНАЖЕЙ" : "60 CHARACTERS"}</span></div>
        <div className={styles.stage} onPointerMove={moveLight} onPointerLeave={resetLight}>
          {/* Single-image surface. Future registered background/subject/frame layers can replace this surface without changing the date model. */}
          <div className={styles.cardSurface} ref={artRef} data-tilted={tilted}><Image src={card.image} alt={chinese ? `${card.pillar} · ${card.name}` : card.name} width={896} height={1200} priority sizes="(max-width: 820px) 86vw, 350px" /><div className={styles.glint} aria-hidden="true" /></div>
          <span className={styles.orbit} aria-hidden="true" />
        </div>
        <div className={styles.cardTools}><button type="button" onClick={() => { resetLight(); setTilted((value) => !value); }} aria-pressed={tilted}><Rotate3D size={14} aria-hidden="true" />{tilted ? text.resetTilt : text.tilt}</button><button type="button" onClick={() => void saveCard()}><Download size={14} aria-hidden="true" />{text.image}</button></div>
        <p className={styles.resultNote}>{mode === "sample" ? text.sampleNote : mode === "shared" ? text.sharedNote : text.calculatedNote}</p>
      </section>
    </div>
    <section className={styles.reading} aria-labelledby="day-card-title">
      <div className={styles.readingTitle}>{chinese && <span className={styles.pillarSeal}>{card.pillar}</span>}<div><p className={styles.eyebrow}>{text.collection}</p><h2 id="day-card-title">{card.name}</h2></div><button type="button" className={styles.shareButton} onClick={() => void copyLink()}><Copy size={15} aria-hidden="true" />{text.share}</button></div>
      <DayPillarReading insight={card.insight} locale={locale} growth={card.growth}/>
      <p className={styles.cultural}>{text.cultural}</p>
      <a className={styles.journalLink} data-pillar-article-link={card.pillar} href={pillarArticleHref(card.pillar, locale)}>{card.pillar} · {pillarCrossLinkCopy(locale).article}<ArrowRight size={16} aria-hidden="true" /></a>
      <a className={styles.journalLink} href={pillarLibraryHref(locale)}>{pillarLibraryCopy(locale).browse}</a>
      {shareLink && <div className={styles.shareBox}><p role="status"><Check size={14} aria-hidden="true" />{shareMessage}</p><label htmlFor="day-card-share">{text.shareLabel}</label><input id="day-card-share" readOnly value={shareLink} onFocus={(event) => event.target.select()} /><small>{text.shareNote}</small></div>}
    </section>
    <section className={styles.nextStep}><div><p className={styles.eyebrow}>{text.next}</p><h2>{text.nextTitle}</h2><p>{text.nextBody}</p><p className={styles.nextNote}>{text.nextNote}</p></div><div className={styles.nextActions}><Link className={styles.primary} href={`${home}#report`}>{text.nextAction}<MoveUpRight size={17} aria-hidden="true" /></Link><Link className={styles.atelier} href={sectionHref("/atelier", locale)}><Gem size={16} aria-hidden="true" />{text.atelier}<ArrowRight size={14} aria-hidden="true" /></Link></div></section>
    <footer className={styles.footer}><div><strong>DestinyPixel</strong><p>{text.footer}</p></div>
      <Link href={sectionHref("/discover", locale)}>{text.discover}</Link>
      <Link href={sectionHref("/journal/what-is-a-day-pillar", locale)}>{text.explainer}</Link>
      <Link href="/learn" hrefLang="en">{text.learn}</Link>
      <Link href={home}>{text.home}</Link>
    </footer>
  </main>;
}
