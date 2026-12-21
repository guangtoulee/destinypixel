import { useId } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Flower2,
  Heart,
  Landmark,
  ShieldCheck,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { contentLocale, type ReportLocale } from "@/lib/report-i18n";
import type { StickType } from "@/lib/sticks/catalog";
import styles from "./oracle-sanctuary.module.css";

export const oracleSymbols: Record<StickType, LucideIcon> = {
  guanyin: Flower2,
  guandi: ShieldCheck,
  yuelao: Heart,
  wealth: Landmark,
  huangdaxian: Sun,
};

function Incense() {
  const id = useId();
  const bronze = `url(#${id}-bronze)`;
  const smoke = `url(#${id}-smoke)`;
  return (
    <svg className={styles.incense} viewBox="0 0 90 270" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-bronze`}>
          <stop stopColor="#775438" /><stop offset=".23" stopColor="#d2a869" />
          <stop offset=".34" stopColor="#fff0b7" /><stop offset=".54" stopColor="#bf9458" />
          <stop offset=".8" stopColor="#785739" /><stop offset="1" stopColor="#b78b52" />
        </linearGradient>
        <linearGradient id={`${id}-smoke`} x1="0" y1="1" x2="0" y2="0">
          <stop stopColor="#ab754a" stopOpacity=".7" />
          <stop offset=".36" stopColor="#91a492" stopOpacity=".49" />
          <stop offset="1" stopColor="#90a38a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="46" cy="251" rx="41" ry="5" fill="#855426" opacity=".13" />
      <path d="M45 140v78" stroke="#875634" strokeWidth="2" />
      <path className={styles.smokeWispA} d="M45 140C43 115 70 112 46 80S15 40 56 4" stroke={smoke} strokeWidth="3" />
      <path className={styles.smokeWispB} d="M45 140C44 112 19 105 44 79S65 34 46 7" stroke={smoke} strokeWidth="1.5" />
      <circle className={styles.ember} cx="45" cy="140" r="10" fill="#ffaf38" opacity=".27" />
      <circle cx="45" cy="140" r="2" fill="#f4783f" />
      <path d="M24 224Q6 216 13 208T21 217M66 224Q84 216 77 208T69 217" stroke={bronze} strokeWidth="4" />
      <path d="M30 237L25 250Q32 253 38 238M60 237L65 250Q58 253 52 238" fill={bronze} />
      <path d="M22 216C-10 250 100 250 68 216Z" fill={bronze} />
      <ellipse cx="45" cy="215" rx="26" ry="5" fill="#735435" stroke={bronze} strokeWidth="4" />
      <path d="M17 225Q42 233 73 225M19 232Q45 240 71 232" stroke="#ffe8ad" opacity=".75" />
    </svg>
  );
}

const vesselArt = {
  src: "/shrine/oracle-vessel-20260917.webp",
  width: 960,
  height: 1280,
  sizes: "(max-width: 640px) 215px, 320px",
};

const vesselLabels = {
  en: { cup: "Bamboo fortune sticks in a jade-green vessel with gold clouds", tray: "A single stick and two crescent-shaped divination blocks on the tray" },
  zh: { cup: "浅玉色描金祥云签筒中的竹签", tray: "托盘上摆着一支竹签和一对月牙形筊杯" },
  "zh-TW": { cup: "淺玉色描金祥雲籤筒中的竹籤", tray: "托盤上擺著一支竹籤和一對月牙形筊杯" },
  ru: { cup: "Бамбуковые палочки в нефритово-зелёном сосуде с золотыми облаками", tray: "На подносе одна палочка и две деревянные полукруглые плашки для гадания" },
};

export function OracleStage({
  locale,
  name,
  caption,
  drawId = 0,
  number,
  level,
  count = 100,
  compact = false,
  readLabel,
}: {
  locale: ReportLocale;
  name: string;
  caption: string;
  drawId?: number;
  number?: number;
  level?: string;
  count?: number;
  compact?: boolean;
  readLabel?: string;
}) {
  return (
    <div
      id={compact ? undefined : "oracle-vessel"}
      className={styles.stage}
      data-drawn={Boolean(drawId && number)}
      data-compact={compact}
      data-revealed={Boolean(number)}
    >
      <div className={styles.stageHalo} aria-hidden="true" />
      <div className={styles.stageJadeRing} aria-hidden="true" />
      <div className={styles.stageArch} aria-hidden="true" />


      <div className={styles.stageTop}>
        <span>{name}</span>
        <span>
          {!compact && String(count).padStart(3, "0")} <i>✦</i>
        </span>
      </div>

      <div className={styles.stageArtwork} key={drawId}>
        <div className={styles.vessel}>
          {/* Split the existing artwork at the foot of the cup so the tray stays on the altar. */}
          {drawId > 0 && <Image {...vesselArt} alt={vesselLabels[locale].tray} className={styles.tray} />}
          <Image {...vesselArt} alt={vesselLabels[locale].cup} className={styles.cup} />
        </div>
        <Incense />
        {number && (
          <a className={styles.revealSlip} href="#oracle-reading" aria-label={`${readLabel} · ${name} ${number} · ${level}`}>
            <small>{name}</small>
            <strong>{String(number).padStart(2, "0")}</strong>
            <em>{level}</em>
            <span aria-hidden="true">✦</span>
          </a>
        )}
      </div>

      <p className={styles.stageCaption} role="status">
        {caption}
      </p>
      {number && readLabel && (
        <a className={styles.stageReadLink} href="#oracle-reading">
          {readLabel}
          <ArrowRight size={14} aria-hidden="true" />
        </a>
      )}
      <span className={styles.stageCorner} aria-hidden="true">
        ✦
      </span>
    </div>
  );
}

const homeCopy = {
  en: {
    kicker: "THE ORACLE SANCTUARY",
    title: "A quiet moment. A question. A sign.",
    lead: "When you keep circling the same question, pause with a Chinese fortune-stick ritual. Read a verse and its meaning, and notice what it brings to mind about your situation.",
    stage: "One question at a time",
    caption: "Pause. Breathe. Let your question settle.",
    label: "MAKE SPACE FOR CLARITY",
    invitation: "What’s on your mind?",
    body: "Try a specific question: “What am I overlooking in this decision?” You will receive a randomly selected stick and its reading, with optional AI interpretation. No birth details needed.",
    enter: "Draw your first stick",
    steps: ["Choose a tradition", "Hold a question", "Read your sign"],
    names: ["Guanyin", "Guandi", "Yuelao", "Wealth Gods", "Wong Tai Sin"],
    domains: [
      "Peace & family",
      "Work & decisions",
      "Love & connection",
      "Money & business",
      "Timing & change",
    ],
  },
  zh: {
    kicker: "一念一签 · 求签小殿",
    title: "把心事放慢，让一支签轻轻回应。",
    lead: "当一件事在心里绕了很久，不妨先慢下来。带着问题求一支签，读签文与解意，也留意自己被哪句话触动。",
    stage: "心有所问 · 签有所应",
    caption: "静心片刻，只为心中这一问。",
    label: "此刻，你想问些什么？",
    invitation: "所念之事，慢慢有回响。",
    body: "比如：“这个决定里，有什么是我还没看见的？”选一处签堂，随机抽取一支签，查看签文与解读，也可选择 AI 解签。不需要出生资料。",
    enter: "入殿求一签",
    steps: ["选择签系", "默念心事", "抽签解意"],
    names: ["观音灵签", "关帝灵签", "月老灵签", "五路财神", "黄大仙签"],
    domains: ["平安 · 家宅", "事业 · 决断", "姻缘 · 相伴", "财运 · 生意", "时机 · 转折"],
  },
  "zh-TW": {
    kicker: "一念一籤 · 求籤小殿",
    title: "把心事放慢，讓一支籤輕輕回應。",
    lead: "當一件事在心裡繞了很久，不妨先慢下來。帶著問題求一支籤，讀籤文與解意，也留意自己被哪句話觸動。",
    stage: "心有所問 · 籤有所應",
    caption: "靜心片刻，只為心中這一問。",
    label: "此刻，你想問些什麼？",
    invitation: "所念之事，慢慢有回響。",
    body: "比如：「這個決定裡，有什麼是我還沒看見的？」選一處籤堂，隨機抽取一支籤，查看籤文與解讀，也可選擇 AI 解籤。不需要出生資料。",
    enter: "入殿求一籤",
    steps: ["選擇籤系", "默念心事", "抽籤解意"],
    names: ["觀音靈籤", "關帝靈籤", "月老靈籤", "五路財神", "黃大仙籤"],
    domains: ["平安 · 家宅", "事業 · 決斷", "姻緣 · 相伴", "財運 · 生意", "時機 · 转折".replace("转", "轉")],
  },
  ru: {
    kicker: "ХРАМ ЖРЕБИЕВ",
    title: "Момент тишины. Вопрос. Знак.",
    lead: "Если мысли снова возвращаются к одному вопросу, сделайте паузу с китайским храмовым жребием. Прочтите текст и толкование, замечая, что они напоминают о вашей ситуации.",
    stage: "Один вопрос за раз",
    caption: "Остановитесь. Вдохните. Подумайте о важном.",
    label: "ПРОСТРАНСТВО ДЛЯ ЯСНОСТИ",
    invitation: "Что у вас на душе?",
    body: "Например: «Что я упускаю в этом решении?» Вы получите случайно выбранный жребий и толкование; разбор ИИ доступен по желанию. Данные рождения не нужны.",
    enter: "Вытянуть жребий",
    steps: ["Выберите традицию", "Задайте вопрос", "Прочтите знак"],
    names: ["Гуаньинь", "Гуаньди", "Юэлао", "Боги богатства", "Вонг Тай Син"],
    domains: [
      "Покой и семья",
      "Работа и решения",
      "Любовь и близость",
      "Деньги и бизнес",
      "Время перемен",
    ],
  },
};

const types: StickType[] = ["guanyin", "guandi", "yuelao", "wealth", "huangdaxian"];

export function OracleHome({ locale }: { locale: ReportLocale }) {
  const text = homeCopy[locale] ?? homeCopy[contentLocale(locale)];
  return (
    <section className={styles.home} id="sticks">
      <div className={styles.container}>
        <div className={styles.homeHeading}>
          <p className={styles.eyebrow}>{text.kicker}</p>
          <h2>{text.title}</h2>
          <p>{text.lead}</p>
        </div>
        <div className={styles.homeSanctuary}>
          <OracleStage locale={locale} name={text.stage} caption={text.caption} compact />
          <div className={styles.homeInvitation}>
            <p className={styles.eyebrow}>{text.label}</p>
            <h3>{text.invitation}</h3>
            <p>{text.body}</p>
            <ol className={styles.steps}>
              {text.steps.map((step, i) => (
                <li key={step}>
                  <span>0{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <a className={styles.primary} href={`/sticks?locale=${locale}`}>
              {text.enter}
              <ArrowRight size={18} />
            </a>
          </div>
        </div>
        <div className={styles.homeTraditions}>
          {types.map((type, i) => {
            const Icon = oracleSymbols[type];
            return (
              <a key={type} href={`/sticks?type=${type}&locale=${locale}`} data-tradition={type}>
                <span className={styles.symbol}>
                  <Icon size={23} strokeWidth={1.35} />
                </span>
                <span>
                  <strong>{text.names[i]}</strong>
                  <small>{text.domains[i]}</small>
                </span>
                <ArrowRight className={styles.traditionArrow} size={15} />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
