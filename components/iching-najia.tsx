"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { ReportLocale } from "@/lib/report-i18n";
import type { NajiaChart, NajiaLine, NajiaSign } from "@/lib/iching/najia";
import styles from "./iching-najia.module.css";

export { readingOutlook } from "@/lib/iching/outlook";

const zh = {
  open: "查看专业纳甲排盘", close: "收起纳甲排盘",
  pillars: ["年柱", "月柱", "日柱", "时柱"],
  timing: "按北京时间排盘。立春换年，交节换月，午夜换日。23 时起算子时。",
  void: "旬空", palace: "宫", self: "世", other: "应",
  guide: "世看自己，应看对方或外部条件。变爻的六亲仍按本卦所属宫来定。",
  hidden: "伏神", changed: "变", empty: "空", broken: "月破", clash: "日冲", support: "日扶",
  states: ["老阴", "少阳", "少阴", "老阳"],
  wander: "游魂", return: "归魂", pure: "本宫",
};
const labels: Record<ReportLocale, typeof zh> = {
  zh,
  "zh-TW": {
    open: "查看專業納甲排盤", close: "收起納甲排盤",
    pillars: ["年柱", "月柱", "日柱", "時柱"],
    timing: "按北京時間排盤。立春換年，交節換月，午夜換日。23 時起算子時。",
    void: "旬空", palace: "宮", self: "世", other: "應",
    guide: "世看自己，應看對方或外部條件。變爻的六親仍按本卦所屬宮來定。",
    hidden: "伏神", changed: "變", empty: "空", broken: "月破", clash: "日沖", support: "日扶",
    states: ["老陰", "少陽", "少陰", "老陽"],
    wander: "遊魂", return: "歸魂", pure: "本宮",
  },
  en: {
    open: "View the Na Jia chart", close: "Hide the Na Jia chart",
    pillars: ["Year", "Month", "Day", "Hour"],
    timing: "Beijing time. Solar terms mark the year and month. The day changes at midnight. Rat hour starts at 23:00.",
    void: "Void branches", palace: "House", self: "Self", other: "Other",
    guide: "Self represents you. Other represents another person or the situation. Changing lines keep the original house as the reference for their roles.",
    hidden: "Hidden", changed: "Becomes", empty: "Void", broken: "Month clash", clash: "Day clash", support: "Day support",
    states: ["Changing yin", "Yang", "Yin", "Changing yang"],
    wander: "Wandering soul", return: "Returning soul", pure: "Pure",
  },
  ru: {
    open: "Показать схему нацзя", close: "Скрыть схему нацзя",
    pillars: ["Год", "Месяц", "День", "Час"],
    timing: "Пекинское время. Год и месяц меняются по солнечным сезонам, день — в полночь. Час Крысы начинается в 23:00.",
    void: "Пустые ветви", palace: "Дом", self: "Я", other: "Отклик",
    guide: "«Я» обозначает вас, «Отклик» — другого человека или обстоятельства. Роли изменившихся черт определяются по исходному дому.",
    hidden: "Скрыто", changed: "Переход", empty: "Пустота", broken: "Конфликт месяца", clash: "Конфликт дня", support: "Поддержка дня",
    states: ["Инь меняется", "Ян", "Инь", "Ян меняется"],
    wander: "Странствующая душа", return: "Возвращение души", pure: "Чистая",
  },
};

const terms: Record<NajiaLine["spirit"] | NajiaSign["kin"] | NajiaSign["element"], string[]> = {
  青龙: ["青龍", "Azure Dragon", "Лазурный дракон"],
  朱雀: ["朱雀", "Vermilion Bird", "Алая птица"],
  勾陈: ["勾陳", "Hooked Array", "Гоучэнь"],
  螣蛇: ["螣蛇", "Flying Serpent", "Летучая змея"],
  白虎: ["白虎", "White Tiger", "Белый тигр"],
  玄武: ["玄武", "Black Tortoise", "Чёрная черепаха"],
  妻财: ["妻財", "Wealth", "Богатство"],
  官鬼: ["官鬼", "Authority", "Власть"],
  父母: ["父母", "Parents", "Родители"],
  子孙: ["子孫", "Children", "Дети"],
  兄弟: ["兄弟", "Siblings", "Братья и сёстры"],
  金: ["金", "Metal", "Металл"], 木: ["木", "Wood", "Дерево"], 水: ["水", "Water", "Вода"],
  火: ["火", "Fire", "Огонь"], 土: ["土", "Earth", "Земля"],
};

const animals = {
  en: ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"],
  ru: ["Крыса", "Бык", "Тигр", "Кролик", "Дракон", "Змея", "Лошадь", "Коза", "Обезьяна", "Петух", "Свинья"],
};
const houses = {
  en: ["Heaven", "Lake", "Fire", "Thunder", "Wind", "Water", "Mountain", "Earth"],
  ru: ["Небо", "Озеро", "Огонь", "Гром", "Ветер", "Вода", "Гора", "Земля"],
};

function nameOf(word: keyof typeof terms, locale: ReportLocale) {
  if (locale === "zh") return word;
  return terms[word][locale === "zh-TW" ? 0 : locale === "en" ? 1 : 2];
}

function animal(branch: string, locale: "en" | "ru") {
  return animals[locale]["子丑寅卯辰巳午未申酉戌亥".indexOf(branch)];
}

function houseName(chart: NajiaChart, locale: ReportLocale) {
  const c = labels[locale];
  const home = chart.palace;
  const stage = chart.generation;
  const seq = ["一世", "二世", "三世", "四世", "五世"].indexOf(stage) + 1;
  const generation = stage === "游魂" ? c.wander : stage === "归魂" ? c.return : stage === "本宫" ? c.pure :
    locale === "en" ? `Generation ${seq}` : locale === "ru" ? `Поколение ${seq}` : stage;
  const label = locale === "zh" || locale === "zh-TW"
    ? (locale === "zh-TW" ? home.replace("离", "離").replace("兑", "兌") : home) + c.palace
    : `${c.palace} · ${houses[locale]["乾兑离震巽坎艮坤".indexOf(home)]} ${home}`;
  return [label, nameOf(chart.palaceElement, locale), generation].join(" · ");
}

function Sign({ sign, locale, prefix }: { sign: NajiaSign; locale: ReportLocale; prefix?: string }) {
  const c = labels[locale];
  const marks = [sign.empty && c.empty, sign.monthBreak && c.broken, sign.dayClash && c.clash, sign.daySupport && c.support];
  return (
    <div className={styles.sign}>
      {prefix && <span>{prefix}</span>}
      <b>{nameOf(sign.kin, locale)}</b>
      <span>{sign.ganzhi} {nameOf(sign.element, locale)}</span>
      {marks.map(mark => mark && <small key={mark}>{mark}</small>)}
    </div>
  );
}

function Line({ line, locale }: { line: NajiaLine; locale: ReportLocale }) {
  const c = labels[locale];
  const yang = line.value === 7 || line.value === 9;
  const position = line.index;
  const title = locale === "en" ? `Line ${position}` : locale === "ru" ? `Черта ${position}` :
    position === 1 ? (yang ? "初九" : "初六") : position === 6 ? (yang ? "上九" : "上六") :
    (yang ? "九" : "六") + "一二三四五六"[position - 1];
  return (
    <li className={styles.row} data-moving={line.moving}>
      <div className={styles.head}>
        <strong>{title}</strong>
        <span className={styles.mark} data-yang={yang} aria-hidden="true">
          {line.moving && <b>{yang ? "○" : "×"}</b>}
        </span>
        {line.role && <em>{line.role === "世" ? c.self : c.other}</em>}
      </div>
      <div className={styles.body}>
        <div className={styles.spirit}>{nameOf(line.spirit, locale)} · {line.value} {c.states[line.value - 6]}</div>
        <Sign sign={line} locale={locale} />
        {line.changed && <Sign sign={line.changed} locale={locale} prefix={c.changed} />}
        {line.hidden && <Sign sign={line.hidden} locale={locale} prefix={c.hidden} />}
      </div>
    </li>
  );
}

export function NajiaDetails({ chart, locale }: { chart: NajiaChart; locale: ReportLocale }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const c = labels[locale];
  const foreign = locale === "en" || locale === "ru";
  const { year, month, day, hour } = chart.pillars;
  return (
    <div className={styles.wrap} data-iching-najia="">
      <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span>{open ? c.close : c.open}</span>
        <ChevronDown size={17} aria-hidden="true" />
      </button>
      <div id={id} hidden={!open}>
        {open && (
          <div className={styles.panel}>
            <dl className={styles.pillars}>
              {[year, month, day, hour].map((pair, i) => (
                <div key={c.pillars[i]}>
                  <dt>{c.pillars[i]}</dt>
                  <dd>{pair}</dd>
                  {foreign && <dd className={styles.animal}>{animal(pair[1], locale)}</dd>}
                </div>
              ))}
            </dl>
            <p className={styles.note}>{c.timing}</p>
            <div className={styles.summary}>
              <strong>{houseName(chart, locale)}</strong>
              <span>{c.void} · {chart.xunkong}{foreign && ` (${[...chart.xunkong].map(branch => animal(branch, locale)).join(", ")})`}</span>
            </div>
            <ol reversed className={styles.lines}>
              {[...chart.lines].reverse().map(line => <Line key={line.index} line={line} locale={locale} />)}
            </ol>
            <p className={styles.note}>{c.guide}</p>
          </div>
        )}
      </div>
    </div>
  );
}
