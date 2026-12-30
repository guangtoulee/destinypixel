import { Solar } from "lunar-javascript";
import { castBeijingTime, type CastResult, type LineValue, type TrigramKey } from "./cast";

const elements = ["木", "火", "土", "金", "水"] as const;
const kinByDistance = ["兄弟", "子孙", "妻财", "官鬼", "父母"] as const;
const shiYingByDistance = ["same", "shi-generates", "shi-controls", "ying-controls", "ying-generates"] as const;
const spirits = ["青龙", "朱雀", "勾陈", "螣蛇", "白虎", "玄武"] as const;

export type Element = (typeof elements)[number];
export type NajiaSign = {
  ganzhi: string;
  element: Element;
  kin: (typeof kinByDistance)[number];
  empty: boolean;
  monthBreak: boolean;
  dayClash: boolean;
  /** Day branch has the same element or generates this one. Independent of clash. */
  daySupport: boolean;
};

export type NajiaLine = NajiaSign & {
  index: number;
  value: LineValue;
  moving: boolean;
  spirit: (typeof spirits)[number];
  role: "世" | "应" | null;
  hidden: NajiaSign | null;
  changed: NajiaSign | null;
};

export type NajiaChart = {
  beijingTime: string;
  pillars: { year: string; month: string; day: string; hour: string };
  xunkong: string;
  palace: string;
  palaceElement: Element;
  generation: string;
  shi: number;
  ying: number;
  shiYing: (typeof shiYingByDistance)[number];
  /** In cast order, from the first (bottom) line to the sixth. */
  lines: NajiaLine[];
};

const stems = "甲乙丙丁戊己庚辛壬癸";
const branches = "子丑寅卯辰巳午未申酉戌亥";
const branchElement: readonly Element[] = ["水", "土", "木", "木", "土", "火", "火", "土", "金", "金", "土", "水"];
const firstSpiritByStem = [0, 0, 1, 1, 2, 3, 4, 4, 5, 5];

// 《增删卜易》卷一，八宫图、浑天甲子、六亲歌、世应、动变诸章。
// Each trigram has an inner and outer stem, with branches in bottom-up order.
const trigrams = {
  qian: { name: "乾", element: "金", stems: "甲壬", branches: "子寅辰午申戌" },
  dui:  { name: "兑", element: "金", stems: "丁丁", branches: "巳卯丑亥酉未" },
  li:   { name: "离", element: "火", stems: "己己", branches: "卯丑亥酉未巳" },
  zhen: { name: "震", element: "木", stems: "庚庚", branches: "子寅辰午申戌" },
  xun:  { name: "巽", element: "木", stems: "辛辛", branches: "丑亥酉未巳卯" },
  kan:  { name: "坎", element: "水", stems: "戊戊", branches: "寅辰午申戌子" },
  gen:  { name: "艮", element: "土", stems: "丙丙", branches: "辰午申戌子寅" },
  kun:  { name: "坤", element: "土", stems: "乙癸", branches: "未巳卯丑亥酉" },
} as const satisfies Record<TrigramKey, { name: string; element: Element; stems: string; branches: string }>;

// Strings are read bottom-up. Each palace starts with a doubled trigram.
// Flip 1 through 5 in turn, flip 4 back for 游魂, then restore the lower three for 归魂.
const generations = [
  { name: "本宫", flipped: "000000", shi: 6 },
  { name: "一世", flipped: "100000", shi: 1 },
  { name: "二世", flipped: "110000", shi: 2 },
  { name: "三世", flipped: "111000", shi: 3 },
  { name: "四世", flipped: "111100", shi: 4 },
  { name: "五世", flipped: "111110", shi: 5 },
  { name: "游魂", flipped: "111010", shi: 4 },
  { name: "归魂", flipped: "000010", shi: 3 },
] as const;

function palaceOf(base: CastResult["base"]) {
  const bits = base.bitsBottomUp;
  const generation = generations.find(({ flipped }) =>
    base.lowerTrigram.bitsBottomUp.every((bit, i) =>
      (bit === bits[i + 3]) === (flipped[i] === flipped[i + 3]),
    ),
  );
  if (!generation) throw new RangeError("Invalid six-line figure");
  // After 三世 the upper trigram can change. The lower is then inverted
  // (四世、五世、游魂) or restored (归魂), so recover its original key.
  const lower = generation.flipped.slice(0, 3);
  const key = lower === "000" ? base.lowerTrigram.key :
    lower === "111" ? opposite[base.lowerTrigram.key] : base.upperTrigram.key;
  return { palace: trigrams[key], generation };
}

const opposite: Record<TrigramKey, TrigramKey> = {
  qian: "kun", kun: "qian", dui: "gen", gen: "dui",
  li: "kan", kan: "li", zhen: "xun", xun: "zhen",
};

// 0 同行, 1 我生, 2 我克, 3 克我, 4 生我.
function distance(from: Element, to: Element) {
  return (elements.indexOf(to) - elements.indexOf(from) + 5) % 5;
}

function pillarsAt(time: string) {
  // Reuse the workbench's strict Beijing civil-time validation, including leap days.
  const { calendar: { solarDateTime } } = castBeijingTime(time);
  const [year, month, day, hour, minute, second] = solarDateTime.split(/[-T:]/).map(Number);
  const lunar = Solar.fromYmdHms(year, month, day, hour, minute, second).getLunar();
  const bazi = lunar.getEightChar();
  // Match the site's solar-term year/month and midnight day rollover.
  // Late Zi (23:00) shares the next 00:00 hour pillar but retains today's day.
  bazi.setSect(2);
  return {
    beijingTime: solarDateTime,
    pillars: {
      year: lunar.getYearInGanZhiExact(), month: lunar.getMonthInGanZhiExact(),
      day: bazi.getDay(), hour: bazi.getTime(),
    },
  };
}

export function buildNajia(cast: CastResult, beijingTime: string): NajiaChart {
  const clock = pillarsAt(beijingTime);
  const { day, month } = clock.pillars;
  const dayStem = stems.indexOf(day[0]);
  const dayBranch = branches.indexOf(day[1]);
  const monthBranch = branches.indexOf(month[1]);
  // Count back to the 甲 that starts this ten-day period. The two branches
  // immediately preceding that branch are not used in this period.
  const firstEmpty = (dayBranch - dayStem + 10) % 12;
  const xunkong = branches[firstEmpty] + branches[(firstEmpty + 1) % 12];
  const { palace, generation } = palaceOf(cast.base);
  const shi = generation.shi;
  const ying = shi > 3 ? shi - 3 : shi + 3;

  // Changed lines and hidden relatives also take their kin from the original palace.
  function sign(trigram: (typeof trigrams)[TrigramKey], i: number): NajiaSign {
    const zhi = trigram.branches[i];
    const branch = branches.indexOf(zhi);
    const element = branchElement[branch];
    return {
      ganzhi: trigram.stems[i < 3 ? 0 : 1] + zhi,
      element,
      kin: kinByDistance[distance(palace.element, element)],
      empty: xunkong.includes(zhi),
      monthBreak: Math.abs(branch - monthBranch) === 6,
      dayClash: Math.abs(branch - dayBranch) === 6,
      daySupport: distance(branchElement[dayBranch], element) <= 1,
    };
  }

  function signOf(figure: CastResult["base"], i: number) {
    return sign(trigrams[(i < 3 ? figure.lowerTrigram : figure.upperTrigram).key], i);
  }
  const main = cast.lines.map((_, i) => signOf(cast.base, i));
  const present = new Set(main.map(line => line.kin));
  const lines = cast.lines.map(({ index, value, moving }, i): NajiaLine => {
    const pure = sign(palace, i);
    return {
      index, value, moving,
      ...main[i],
      spirit: spirits[(firstSpiritByStem[dayStem] + i) % 6],
      role: index === shi ? "世" : index === ying ? "应" : null,
      hidden: present.has(pure.kin) ? null : pure,
      changed: moving ? signOf(cast.changed, i) : null,
    };
  });
  return {
    ...clock, xunkong, palace: palace.name, palaceElement: palace.element,
    generation: generation.name, shi, ying,
    shiYing: shiYingByDistance[distance(lines[shi - 1].element, lines[ying - 1].element)],
    lines,
  };
}
