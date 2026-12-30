import type { ReportLocale } from "@/lib/report-i18n";
import type { CastResult } from "./cast";

// For each hexagram, index 0 is its judgment, 1–6 are bottom to top.
// Index 7 is reserved for Qian/Kun's special text, never a seventh line.
export type FocusLibrary = {
  locale: ReportLocale;
  entries: { name: string; originals: string[]; plain: string[] }[];
};

export type FocusPassage = {
  source: "base" | "changed";
  kind: "judgment" | "line" | "special";
  number: number;
  name: string;
  label: string;
  position?: number;
  classical: string;
  plain: string;
};

export type ReadingFocus = {
  rule: string;
  /** Principal passage first, followed by a second point of reference if applicable. */
  passages: FocusPassage[];
};

const rules = {
  zh: [
    "六爻都没动，先读本卦的卦辞，看事情的全貌。",
    "从下往上数，只有{line}动了。先读本卦这一爻，再看变卦。",
    "本卦有两爻动，以上面那一爻为主，下面那一爻作对照。",
    "三爻动，两卦的卦辞放在一起读。本卦看眼前，变卦看走向。",
    "四爻动，看变卦里没有动的两爻，以下面那一爻为主。",
    "五爻动，重点看变卦里唯一没动的那一爻。",
    "六爻都动，转看变卦的卦辞。",
    "乾卦六爻都动，读六爻之后的“用九”。",
    "坤卦六爻都动，读六爻之后的“用六”。",
  ],
  "zh-TW": [
    "六爻都沒動，先讀本卦的卦辭，看事情的全貌。",
    "從下往上數，只有{line}動了。先讀本卦這一爻，再看變卦。",
    "本卦有兩爻動，以上面那一爻為主，下面那一爻作對照。",
    "三爻動，兩卦的卦辭放在一起讀。本卦看眼前，變卦看走向。",
    "四爻動，看變卦裡沒有動的兩爻，以下面那一爻為主。",
    "五爻動，重點看變卦裡唯一沒動的那一爻。",
    "六爻都動，轉看變卦的卦辭。",
    "乾卦六爻都動，讀六爻之後的「用九」。",
    "坤卦六爻都動，讀六爻之後的「用六」。",
  ],
  en: [
    "No lines change. Read the primary hexagram’s judgment for the bigger picture.",
    "Counting from the bottom, only line {line} changes. Start there, then look at the changed hexagram.",
    "Two lines change. Start with the higher one in the primary hexagram and compare it with the lower one.",
    "Three lines change. Read both judgments together, the first for the situation now and the second for where it might lead.",
    "Four lines change. Read the two steady lines in the changed hexagram, giving more weight to the lower one.",
    "Five lines change. Read the only steady line in the changed hexagram.",
    "All six lines change. Read the judgment of the changed hexagram.",
    "All six lines of Qian change. Read the special passage on using the nines.",
    "All six lines of Kun change. Read the special passage on using the sixes.",
  ],
  ru: [
    "Ни одна черта не меняется. Прочитайте изречение исходной гексаграммы, чтобы увидеть картину в целом.",
    "Меняется только {line}-я черта снизу. Сначала прочитайте её в исходной гексаграмме. Затем посмотрите, какое направление подсказывает новая гексаграмма.",
    "Меняются две черты. В исходной гексаграмме главная из них — верхняя. Сопоставьте её с нижней.",
    "Меняются три черты. Прочитайте оба изречения. Первое описывает нынешнюю ситуацию, второе — возможное развитие событий.",
    "Меняются четыре черты. В новой гексаграмме найдите две неизменные черты. Главная из них — нижняя.",
    "Меняются пять черт. В новой гексаграмме прочитайте единственную неизменную черту.",
    "Меняются все шесть черт. Прочитайте изречение новой гексаграммы.",
    "Меняются все шесть черт Цянь. Прочитайте особый текст о применении девяток.",
    "Меняются все шесть черт Кунь. Прочитайте особый текст о применении шестёрок.",
  ],
};

function passageLabel(locale: ReportLocale, index: number, number: number, yang: boolean) {
  if (index === 0) return { zh: "卦辞", "zh-TW": "卦辭", en: "Judgment", ru: "Изречение" }[locale];
  if (index === 7) {
    if (locale === "en") return number === 1 ? "Use of Nines" : "Use of Sixes";
    if (locale === "ru") return number === 1 ? "Применение девяток" : "Применение шестёрок";
    return number === 1 ? "用九" : "用六";
  }
  if (locale === "en") return `Line ${index}`;
  if (locale === "ru") return `Черта ${index}`;
  const value = yang ? "九" : "六";
  if (index === 1) return "初" + value;
  if (index === 6) return "上" + value;
  return value + "一二三四五六"[index - 1];
}

/**
 * Select by moving-line count, following the conventions of 《易学启蒙·考变占》.
 * For one change the second judgment provides context only. For three we
 * show both judgments as present and direction, without ranking the pair.
 */
export function resolveFocus(cast: CastResult, library: FocusLibrary): ReadingFocus {
  const { locale, entries } = library;
  function read(source: FocusPassage["source"], index = 0): FocusPassage {
    const hex = cast[source];
    const entry = entries[hex.number - 1];
    if (!entry?.originals[index] || !entry.plain[index]) throw new Error("Missing I Ching passage");
    const line = index >= 1 && index <= 6;
    return {
      source,
      kind: line ? "line" : index === 0 ? "judgment" : "special",
      number: hex.number,
      name: entry.name,
      label: passageLabel(locale, index, hex.number, hex.bitsBottomUp[index - 1] === 1),
      ...(line && { position: index }),
      classical: entry.originals[index],
      plain: entry.plain[index],
    };
  }

  const moving = cast.movingLines;
  const rule = rules[locale][moving.length];
  switch (moving.length) {
    case 0:
      return { rule, passages: [read("base")] };
    case 1: {
      const n = moving[0];
      const line = locale.startsWith("zh")
        ? ["最下面的第一爻", "第二爻", "第三爻", "第四爻", "第五爻", "最上面的第六爻"][n - 1]
        : String(n);
      return { rule: rule.replace("{line}", line), passages: [read("base", n), read("changed")] };
    }
    case 2:
      return { rule, passages: [read("base", moving[1]), read("base", moving[0])] };
    case 3:
      return { rule, passages: [read("base"), read("changed")] };
    case 4:
    case 5:
      return { rule, passages: cast.lines.filter(l => !l.moving).map(l => read("changed", l.index)) };
    case 6:
      if (cast.base.number === 1 || cast.base.number === 2) {
        return { rule: rules[locale][6 + cast.base.number], passages: [read("base", 7)] };
      }
      return { rule, passages: [read("changed")] };
    default:
      throw new RangeError("Unexpected changing line count");
  }
}
