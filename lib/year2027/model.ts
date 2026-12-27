import { Temporal } from "@js-temporal/polyfill";
import { Solar } from "lunar-javascript";
import { stemElements, stemPolarity, type ElementName, type HeavenlyStem } from "@/lib/core/mappings";
import { calculateBaziEngine, baziCalculationConvention } from "@/lib/engines/bazi";
import { planetaryPositionsAt } from "@/lib/engines/astrology";
import { BirthTimeValidationError, resolveBirthInstant, type BirthInput } from "@/lib/engines/time";

export type Year2027Input = BirthInput & { unknownTime?: boolean };
export type TenGodReading = { name: string; nameEn: string; themeZh: string; themeEn: string; questionZh: string; questionEn: string };
export type Year2027Segment = {
  startUtc: string;
  endUtc: string;
  yearPillar: string;
  monthPillar: string;
  jie?: string;
  jieEn?: string;
  tenGod?: TenGodReading;
  yearTenGod?: TenGodReading;
};
export type Year2027Transit = {
  body: "Jupiter" | "Saturn";
  bodyCn: string;
  longitude: number;
  sign: string;
  signCn: string;
  aspect: "conjunction" | "sextile" | "square" | "trine" | "opposition";
  angle: number;
  orb: number;
  orbRange?: [number, number];
  themeZh: string;
  themeEn: string;
};
export type Year2027Month = {
  month: number;
  startUtc: string;
  endUtc: string;
  snapshotUtc: string;
  baziSegments: Year2027Segment[];
  transits: Year2027Transit[];
  reflection: { zh: string; en: string };
};
export type Year2027Result = {
  year: 2027;
  timeKnown: boolean;
  birth: {
    pillars: { year?: string; month?: string; day?: string; hour?: string };
    dayMaster?: HeavenlyStem;
    sun?: { sign: string; signCn: string; longitude?: number; longitudeRange: [number, number] };
    solarTime?: { date: string; time: string; totalCorrectionMinutes: number };
    utc?: string;
    utcWindow?: [string, string];
    sampleCount?: number;
  };
  months: Year2027Month[];
  method: typeof year2027Method;
  limitations: string[];
};

export const year2027Method = {
  version: "2027-free-v1",
  calendarTimeZone: "UTC",
  termDisplayTimeZone: "Asia/Hong_Kong",
  solarTermPrecision: "minute",
  liChunUtc: "2027-02-04T01:46:18.000Z",
  liChunPublishedMinute: "2027-02-04 09:46 UTC+08:00",
  liChunAlgorithmNote: "lunar-javascript returns 09:46:18 UTC+08; HKO publishes 09:46 to the minute. Library seconds are algorithm output, not published observational precision.",
  bazi: baziCalculationConvention,
  astrology: "Astronomy Engine 2.1.19; geocentric apparent tropical ecliptic longitudes of date; Jupiter and Saturn to natal Sun only.",
  aspects: [0, 60, 90, 120, 180],
  orbDegrees: 3,
  snapshot: "Each Gregorian month's 15th at 12:00 UTC; isolated samples, not a search for transit windows or exact aspects.",
  unknownTime: "Birthplace civil-day UTC interval, including historical IANA/DST rules. Thirty-minute samples and both boundaries; no hour pillar, Moon, angles, houses, or precise natal longitude. Unstable day master or Sun sign is omitted. Unknown-time transit matches require all sampled Sun positions to match within the stated orb.",
  interpretation: "Original symbolic reading rules. BaZi and Western astrology are interpreted independently; reflection prompts are a modern editorial synthesis, not mutual validation or scientific prediction.",
  sources: [
    { label: "Hong Kong Observatory · February 2027", url: "https://www.hko.gov.hk/tc/gts/astron2027/files/2027cal02.pdf" },
    { label: "Hong Kong Observatory · 24 solar terms", url: "https://www.hko.gov.hk/tc/gts/time/24solarterms.htm" },
    { label: "lunar-javascript · exact GanZhi boundaries", url: "https://6tail.cn/calendar/lunar.ganzhi.html" },
    { label: "Astronomy Engine · MIT license and documentation", url: "https://github.com/cosinekitty/astronomy" },
    { label: "IANA Time Zone Database", url: "https://www.iana.org/time-zones" },
  ],
} as const;

const jieNames = [
  ["小寒", "Minor Cold"], ["立春", "Beginning of Spring"], ["惊蛰", "Awakening of Insects"],
  ["清明", "Clear and Bright"], ["立夏", "Beginning of Summer"], ["芒种", "Grain in Ear"],
  ["小暑", "Minor Heat"], ["立秋", "Beginning of Autumn"], ["白露", "White Dew"],
  ["寒露", "Cold Dew"], ["立冬", "Beginning of Winter"], ["大雪", "Major Snow"],
] as const;

type EphemerisSolar = {
  getYear(): number; getMonth(): number; getDay(): number;
  getHour(): number; getMinute(): number; getSecond(): number;
};

function termUtc(solar: EphemerisSolar): number {
  return Date.UTC(solar.getYear(), solar.getMonth() - 1, solar.getDay(), solar.getHour(), solar.getMinute(), solar.getSecond()) - 8 * 3600_000;
}

/** Solar terms are global instants. Longitude and civil time zones never shift them. */
export function year2027SolarTerms(year:2026|2027=2027) {
  const lunar = Solar.fromYmdHms(year, 6, 15, 12, 0, 0).getLunar() as ReturnType<ReturnType<typeof Solar.fromYmdHms>["getLunar"]> & { getJieQiTable(): Record<string, EphemerisSolar> };
  const table = lunar.getJieQiTable();
  return jieNames.map(([name, nameEn]) => ({ name, nameEn, utc: new Date(termUtc(table[name])).toISOString() }));
}

/** Fixed UTC+08 library ephemeris clock, shared with the existing BaZi engine. */
export function year2027PillarsAt(utc: string | number | Date) {
  const instant = new Date(utc);
  if (!Number.isFinite(+instant)) throw new Error("INVALID_INSTANT");
  const clock = new Date(+instant + 8 * 3600_000);
  const lunar = Solar.fromYmdHms(clock.getUTCFullYear(), clock.getUTCMonth() + 1, clock.getUTCDate(), clock.getUTCHours(), clock.getUTCMinutes(), clock.getUTCSeconds()).getLunar();
  return { yearPillar: lunar.getYearInGanZhiExact(), monthPillar: lunar.getMonthInGanZhiExact() };
}

export const tenGodCopy: Record<string, Omit<TenGodReading, "name">> = {
  比肩: { nameEn: "Peer", themeZh: "自主拍板与同侪分工", themeEn: "Autonomy and equal collaboration", questionZh: "哪块核心阵地必须自己拍板，哪块适合找平级战友分工？", questionEn: "Where do you need autonomy, and where would a peer partnership help?" },
  劫财: { nameEn: "Companion", themeZh: "资源共担与利益分明", themeEn: "Shared resources and boundaries", questionZh: "真金白银和精力入局前，最容易扯皮的权责在哪一栏？", questionEn: "Which boundaries should be clear before sharing time, energy, or resources?" },
  食神: { nameEn: "Expression", themeZh: "慢火手艺与长效产出", themeEn: "Steady expression and everyday rhythm", questionZh: "哪件顺手的小功夫，坚持做下去能直接变成拿得出手的作品？", questionEn: "What small, repeatable practice could turn an idea into something tangible?" },
  伤官: { nameEn: "Challenging expression", themeZh: "锐利发声与破旧立新", themeEn: "Voice and questioning conventions", questionZh: "怎么亮出尖锐看法的同时，把实锤证据和落地台阶一并递出去？", questionEn: "How can you express a different view while making room for evidence and dialogue?" },
  偏财: { nameEn: "Flexible resources", themeZh: "机会筛选与试错止损", themeEn: "Options and resource budgeting", questionZh: "新风口摆在眼前，能承受的最高时间与资金试错线是多少？", questionEn: "Before exploring an option, what time and resource budget can you set?" },
  正财: { nameEn: "Steady resources", themeZh: "主业深耕与稳健留存", themeEn: "Stewardship and sustainable effort", questionZh: "哪项每天都在做的实务，理顺一环就能让现金流更稳？", questionEn: "Which everyday commitment would benefit from clearer, more sustainable management?" },
  七杀: { nameEn: "Challenge", themeZh: "高压破局与借力扛责", themeEn: "Choices and support under pressure", questionZh: "硬指标压顶时，哪一步能先拆解止血，哪路外援可以果断调用？", questionEn: "Which demanding task can you break down, and what support can you seek?" },
  正官: { nameEn: "Responsibility", themeZh: "规则契约与履约口碑", themeEn: "Responsibility and clear agreements", questionZh: "眼下扛着的责任里，哪一项的交付标准、期限和权责还含糊着？", questionEn: "Which responsibility needs a clearer scope, deadline, or agreement?" },
  偏印: { nameEn: "Exploratory learning", themeZh: "冷门切口与认知重塑", themeEn: "Learning from another angle", questionZh: "跳出惯常套路、换一套底层参照系后，手头的死结会怎么松动？", questionEn: "How might another source or perspective change your understanding?" },
  正印: { nameEn: "Supportive learning", themeZh: "系统沉淀与善用靠山", themeEn: "Learning, support, and integration", questionZh: "哪些零散经验该收编成方法论，哪位前辈或平台的支持该坦然接住？", questionEn: "What knowledge needs organizing, and what support could you accept?" },
};

const produces: Record<ElementName, ElementName> = { Wood: "Fire", Fire: "Earth", Earth: "Metal", Metal: "Water", Water: "Wood" };
const controls: Record<ElementName, ElementName> = { Wood: "Earth", Fire: "Metal", Earth: "Water", Metal: "Wood", Water: "Fire" };

/** Traditional relation of a displayed stem to the natal day stem; not an outcome forecast. */
export function year2027TenGod(dayMaster: HeavenlyStem, target: HeavenlyStem): TenGodReading {
  const a = stemElements[dayMaster], b = stemElements[target];
  const same = stemPolarity[dayMaster] === stemPolarity[target];
  const name = a === b ? (same ? "比肩" : "劫财")
    : produces[a] === b ? (same ? "食神" : "伤官")
      : controls[a] === b ? (same ? "偏财" : "正财")
        : controls[b] === a ? (same ? "七杀" : "正官")
          : (same ? "偏印" : "正印");
  return { name, ...tenGodCopy[name] };
}

export const seasonalQuestions = [
  ["回看正在延续的安排，选一件值得带入新年的事。", "Review what is already in motion and choose one commitment to carry forward."],
  ["把新开局的构想拆成可验证的小动作，看真实水花再加码。", "Break a new experiment into small steps you can review."],
  ["核对精力流向，把被琐事挤占的黄金时段抢回来给主业。", "Notice where your energy goes and make practical space for a priority."],
  ["汇总一线反馈，把双方含糊其辞的期待落成白纸黑字的约定。", "Review feedback and turn a vague expectation into a clear agreement."],
  ["在加码投入或接新活前，先算清自己能扛住的周转上限。", "Before adding commitments, identify a pace you can sustain."],
  ["从喧嚣里摘出一件能彻底收口的小成果，稳稳落袋展示。", "Choose one modest piece of work you can finish and share."],
  ["做一次年中硬核复盘，根据真实账面与体感果断调校下半年打法。", "Take stock halfway through and let your plans respond to reality."],
  ["理清核心合作里的分工死角，别让模糊地带继续消耗默契。", "Identify which collaboration needs clearer roles."],
  ["拿实战结果检验一条自己笃信已久的经验，不合时宜就换掉。", "Return to learning and practice; examine an assumption you often rely on."],
  ["清查一遍时间与资金账本，砍掉一项性价比最低的隐形漏损。", "Review time and resources and reduce one avoidable drain."],
  ["针对卡壳的难关，拟一个具体到人、具体到事的求助方案。", "Find a concrete way to ask for support with something that needs it."],
  ["把全年踩过的坑与攒下的经验归档封存，清仓迎接下一局。", "Record what changed this year and carry useful lessons into the next stage."],
] as const;

export function year2027Calendar(): Year2027Month[] {
  return annualCalendar(2027).map((month,index)=>({...month,transits:[],reflection:{zh:seasonalQuestions[index][0],en:seasonalQuestions[index][1]}}));
}

export function annualCalendar(year:2026|2027) {
  const terms = year2027SolarTerms(year);
  return Array.from({ length: 12 }, (_, index) => {
    const start = Date.UTC(year, index, 1), end = Date.UTC(year, index + 1, 1);
    const inside = terms.filter(term => +new Date(term.utc) > start && +new Date(term.utc) < end);
    const boundaries = [start, ...inside.map(term => +new Date(term.utc)), end];
    const baziSegments = boundaries.slice(0, -1).map((from, i): Year2027Segment => ({
      startUtc: new Date(from).toISOString(), endUtc: new Date(boundaries[i + 1]).toISOString(),
      ...year2027PillarsAt(from),
      ...(i > 0 ? { jie: inside[i - 1].name, jieEn: inside[i - 1].nameEn } : {}),
    }));
    return {
      month: index + 1, startUtc: new Date(start).toISOString(), endUtc: new Date(end).toISOString(),
      snapshotUtc: new Date(Date.UTC(year, index, 15, 12)).toISOString(),
      baziSegments,
    };
  });
}

function validateLocation(input: Year2027Input) {
  if (!Number.isFinite(input.city.latitude) || Math.abs(input.city.latitude) > 89.9 || !Number.isFinite(input.city.longitude) || Math.abs(input.city.longitude) > 180) {
    throw new BirthTimeValidationError("invalid-location", input.locale);
  }
  // A numeric offset cannot represent a birthplace's historical DST rules.
  if (typeof input.city.timezone !== "string" || input.city.timezone.length > 80 ||
    (input.city.timezone !== "UTC" && !/^[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+){1,2}$/.test(input.city.timezone))) {
    throw new BirthTimeValidationError("invalid-timezone", input.locale);
  }
}

function unknownBirth(input: Year2027Input): Year2027Result["birth"] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate)) throw new BirthTimeValidationError("invalid-date-time", input.locale);
  let date: Temporal.PlainDate;
  try { date = Temporal.PlainDate.from(input.birthDate, { overflow: "reject" }); }
  catch { throw new BirthTimeValidationError("invalid-date-time", input.locale); }
  if (date.year < 1800 || date.year > 2100) throw new BirthTimeValidationError("unsupported-year", input.locale);
  let start: Temporal.ZonedDateTime, end: Temporal.ZonedDateTime;
  try {
    start = date.toZonedDateTime(input.city.timezone);
    end = date.add({ days: 1 }).toZonedDateTime(input.city.timezone);
  } catch { throw new BirthTimeValidationError("invalid-timezone", input.locale); }
  // A skipped civil date is not silently replaced with the following day.
  if (!start.toPlainDate().equals(date) || end.epochMilliseconds <= start.epochMilliseconds) throw new BirthTimeValidationError("invalid-date-time", input.locale);
  const first = start.epochMilliseconds, last = end.epochMilliseconds - 1;
  const b = (2 * Math.PI * (date.dayOfYear - 81)) / 364;
  const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const samples: { pillars: ReturnType<typeof year2027PillarsAt>; day: string; sun: ReturnType<typeof planetaryPositionsAt>[number] }[] = [];
  for (let ms = first; ; ms = Math.min(ms + 30 * 60_000, last)) {
    // Same approximate apparent solar clock as calculateTrueSolarTime, directly
    // from an actual instant so a repeated DST hour is sampled twice correctly.
    const clock = new Date(ms + (input.city.longitude * 4 + eot) * 60_000);
    const ec = Solar.fromYmdHms(clock.getUTCFullYear(), clock.getUTCMonth() + 1, clock.getUTCDate(), clock.getUTCHours(), clock.getUTCMinutes(), clock.getUTCSeconds()).getLunar().getEightChar();
    ec.setSect(2);
    samples.push({ pillars: year2027PillarsAt(ms), day: ec.getDay(), sun: planetaryPositionsAt(new Date(ms), ["Sun"])[0] });
    if (ms === last) break;
  }
  const stable = (get: (s: typeof samples[number]) => string) => samples.every(s => get(s) === get(samples[0])) ? get(samples[0]) : undefined;
  const day = stable(s => s.day);
  const sign = stable(s => s.sun.sign);
  const sun = sign ? {
    sign, signCn: samples[0].sun.signCn,
    longitudeRange: [Math.min(...samples.map(s => s.sun.longitude)), Math.max(...samples.map(s => s.sun.longitude))] as [number, number],
  } : undefined;
  return {
    pillars: { year: stable(s => s.pillars.yearPillar), month: stable(s => s.pillars.monthPillar), ...(day ? { day } : {}) },
    ...(day ? { dayMaster: day[0] as HeavenlyStem } : {}), ...(sun ? { sun } : {}),
    utcWindow: [start.toInstant().toString(), end.toInstant().toString()], sampleCount: samples.length,
  };
}

const aspects = [
  ["conjunction", 0], ["sextile", 60], ["square", 90], ["trine", 120], ["opposition", 180],
] as const;
const separation = (a: number, b: number) => Math.abs((((a - b) % 360) + 540) % 360 - 180);

export function transitReading(body: "Jupiter" | "Saturn", aspect: Year2027Transit["aspect"]) {
  const challenging = aspect === "square" || aspect === "opposition";
  return body === "Jupiter"
    ? { themeZh: challenging ? "野心与现实承载力拉锯，防摊子铺太大导致资源稀释。" : "顺风扩圈的窗口，利学习升级、拓宽版图与放大既有优势。", themeEn: challenging ? "Adjusting ambition to practical capacity" : "A symbol for learning, exploration, and perspective" }
    : { themeZh: challenging ? "规则与承压大考，逼着你砍掉冗余、重新划定权责底线。" : "结构、耐心与长期练习的象征", themeEn: challenging ? "Reviewing responsibilities, limits, and sustainable pace" : "A symbol for structure, patience, and sustained practice" };
}

/** Compare one real transit snapshot with the known Sun or its date-only range. */
export function year2027Snapshot(utc: string, sun: NonNullable<Year2027Result["birth"]["sun"]>): Year2027Transit[] {
  return planetaryPositionsAt(new Date(utc), ["Jupiter", "Saturn"]).flatMap(p => {
    const [low, high] = sun.longitudeRange;
    const natalSamples = [low, (low + high) / 2, high];
    const matches = aspects.map(([aspect, angle]) => {
      const orbs = natalSamples.map(natal => Math.abs(separation(p.longitude, natal) - angle));
      // Absolute aspect error is piecewise linear. Include exact target crossings
      // so the reported minimum is not mistaken for the midpoint sample's error.
      let minimum = Math.min(...orbs);
      for (const direction of [-1, 1]) for (const turns of [-360, 0, 360]) {
        const target = p.longitude + direction * angle + turns;
        if (target >= low && target <= high) minimum = 0;
      }
      return { aspect, angle, minimum, maximum: Math.max(...orbs) };
    }).filter(match => match.maximum <= year2027Method.orbDegrees).sort((a, b) => a.maximum - b.maximum);
    if (!matches.length) return [];
    const match = matches[0];
    const body = p.body as "Jupiter" | "Saturn";
    const round = (n: number) => Number(n.toFixed(3));
    return [{ body, bodyCn: p.bodyCn, longitude: p.longitude, sign: p.sign, signCn: p.signCn,
      aspect: match.aspect, angle: match.angle, orb: round(match.maximum),
      ...(sun.longitude === undefined ? { orbRange: [round(match.minimum), round(match.maximum)] as [number, number] } : {}),
      ...transitReading(body, match.aspect) }];
  });
}

export function annualBirth(input: Year2027Input): Year2027Result["birth"] {
  validateLocation(input);
  let birth: Year2027Result["birth"];
  if (input.unknownTime) birth = unknownBirth(input);
  else {
    const instant = resolveBirthInstant(input);
    const bazi = calculateBaziEngine(input);
    const sun = planetaryPositionsAt(new Date(instant.epochMilliseconds), ["Sun"])[0];
    birth = {
      pillars: bazi.pillars, dayMaster: bazi.dayMaster,
      sun: { sign: sun.sign, signCn: sun.signCn, longitude: sun.longitude, longitudeRange: [sun.longitude, sun.longitude] },
      solarTime: { date: bazi.trueSolarTime.date, time: bazi.trueSolarTime.time, totalCorrectionMinutes: bazi.trueSolarTime.totalCorrectionMinutes },
      utc: instant.utcIso,
    };
  }
  return birth;
}

export function calculateYear2027(input: Year2027Input): Year2027Result {
  const birth=annualBirth(input);
  const months = year2027Calendar().map(month => {
    const dayMaster = birth.dayMaster;
    const baziSegments = month.baziSegments.map(segment => ({ ...segment,
      ...(dayMaster ? { tenGod: year2027TenGod(dayMaster, segment.monthPillar[0] as HeavenlyStem), yearTenGod: year2027TenGod(dayMaster, segment.yearPillar[0] as HeavenlyStem) } : {}),
    }));
    const transits = birth.sun ? year2027Snapshot(month.snapshotUtc, birth.sun) : [];
    const lens = baziSegments[baziSegments.length - 1].tenGod;
    const reflection = {
      zh: `${lens?.questionZh ?? month.reflection.zh}${transits.length ? " 另以星盘快照为一条独立视角，检查这次尝试的范围与可持续节奏。" : " 用一个月的小实验记录实际反馈，再调整下一步。"}`,
      en: `${lens?.questionEn ?? month.reflection.en}${transits.length ? " Separately, use the sky snapshot to consider the scope and sustainable pace of your experiment." : " Record the real feedback from a small monthly experiment and adjust your next step."}`,
    };
    return { ...month, baziSegments, transits, reflection };
  });
  return {
    year: 2027, timeKnown: !input.unknownTime, birth, months, method: year2027Method,
    limitations: ["cultural-reflection-only", "independent-traditions-modern-synthesis", "snapshot-not-transit-window", "no-houses-ascendant-or-moon", ...(input.unknownTime ? ["unknown-time-sampled-civil-day", ...(!birth.dayMaster ? ["unstable-day-master-omitted"] : []), ...(!birth.sun ? ["unstable-sun-sign-omitted"] : [])] : [])],
  };
}
