import { contentLocale } from "@/lib/report-i18n";
import type { ContentLocale, ReportLocale } from "@/lib/report-i18n";
import { guanyinSign } from "./guanyin";
import { classicStickSeeds, classicRenderings } from "@/lib/sticks/classic-source";

export type StickType = "guanyin" | "guandi" | "yuelao" | "wealth" | "huangdaxian";

export type StickSign = {
  type: StickType;
  number: number;
  total: number;
  level: string;
  title: string;
  poem: string;
  plain: string;
  advice: string;
  sourceNote: string;
  isSeeded: boolean;
  reflectionOnly?: boolean;
};

export const stickTypeOrder: StickType[] = [
  "guanyin",
  "guandi",
  "yuelao",
  "wealth",
  "huangdaxian",
];

export const stickTypeTotals: Record<StickType, number> = {
  guanyin: 100,
  guandi: 100,
  yuelao: 60,
  wealth: 60,
  huangdaxian: 100,
};

type LocalizedSeed = Record<
  ContentLocale,
  {
    level: string;
    title: string;
    poem: string;
    plain: string;
    advice: string;
    sourceNote: string;
  }
>;

const guandi33: LocalizedSeed = {
  zh: {
    level: "中吉",
    title: "庄子慕道",
    poem:
      "不分南北与西东，眼底昏昏耳似聋。熟读黄庭经一卷，不论贵贱与穷通。",
    plain:
      "庄子埋头读一卷《黄庭经》，外头谁得意、谁失意，暂且都听不见了。身边的人各有各的说法，安静下来，反而容易听清自己的主意。",
    advice:
      "假如没有人会知道你的选择，你还会选眼前这条路吗？",
    sourceNote: "关帝灵签第 33 签“庄子慕道”传统签诗样本；庙本可能略有差异。",
  },
  en: {
    level: "Favorable",
    title: "Zhuangzi Seeks The Way",
    poem:
      "North and south, east and west run together.\nMy eyes grow dim, my ears fall silent.\nI read a scroll of the Yellow Court Scripture,\nUntroubled by rank or a turn in fortune.",
    plain:
      "Zhuangzi is so absorbed in his book that all the talk of who’s up and who’s down fades away. In that quiet, it’s easier to hear your own thoughts.",
    advice:
      "If nobody would ever hear about your decision, would you still choose the same path?",
    sourceNote:
      "Guandi lot 33. Free English rendering and reflection by DestinyPixel.",
  },
  ru: {
    level: "Добрый знак",
    title: "Чжуан-цзы ищет путь",
    poem:
      "Север, юг, восток и запад смешались; глаза мутны, уши словно глухи. Читая «Канон Жёлтого двора», забудь о званиях и удаче.",
    plain:
      "Знак не поддерживает спешную победу. Поле шумное, а суждение легко искажают статус, гордость или нетерпение.",
    advice:
      "Перед вложением ресурсов проясните правила, ответственность и границы. Одного энтузиазма мало.",
    sourceNote:
      "Традиционная тема 33-го жребия Гуаньди; храмовые тексты могут отличаться.",
  },
};

type OtherCollection = Exclude<StickType, "guanyin">;

// Guandi lots without a translation keep their existing reflection prompts.
const guandiThemes = {
  en: [
    { image: "The blade rests; power is strongest before release.", focus: "Strength works only when restrained.", action: "Decide in advance what would make you step in." },
    { image: "Officers gather around a lamp to hear their orders.", focus: "Responsibility must be assigned clearly.", action: "Put duties and authority in writing." },
    { image: "The road of duty is a thin straight line.", focus: "Principle matters more than favor.", action: "Would you give the same answer to someone you barely know?" },
    { image: "A horse lifts its hoof over a stone.", focus: "The obstacle is specific and solvable.", action: "What small obstacle could you clear today?" },
    { image: "A guard reads an order by candlelight.", focus: "Information needs verification.", action: "Check contract, numbers, and identity." },
    { image: "The banner is rolled while morale steadies.", focus: "The troops have a moment to catch their breath.", action: "What would you most like to protect?" },
    { image: "A reader studies a worn book late at night.", focus: "Judgment must return to fairness.", action: "Ask someone outside the dispute to hear both sides." },
    { image: "The guard waits for permission to open the pass.", focus: "Wait for authorization and conditions.", action: "Confirm permission before moving." },
  ],
  ru: [
    { image: "Клинок спит; сила держится до нужного часа.", focus: "Сила полезна, когда сдержана.", action: "Сначала установите правила." },
    { image: "Лампа у шатра освещает строй.", focus: "Ответственность нужна явно.", action: "Запишите роли и полномочия." },
    { image: "Путь долга тонок и прям.", focus: "Принцип важнее личной услуги.", action: "Проверяйте союз по границам." },
    { image: "Конь готов, но камень у копыта.", focus: "Препятствие конкретно и решаемо.", action: "Исправьте самый малый узел." },
    { image: "Свеча освещает письменный приказ.", focus: "Информацию надо проверять.", action: "Проверьте договор, цифры и личность." },
    { image: "Знамя свернуто, войско успокаивается.", focus: "Оборона сейчас устойчивее атаки.", action: "Ограничьте возможный ущерб." },
    { image: "Старая книга становится весами сердца.", focus: "Судить надо честно.", action: "Привлеките данные или третью сторону." },
    { image: "Перевал откроется после приказа.", focus: "Ждите полномочий и условий.", action: "Подтвердите разрешение." },
  ],
};

const renderingNotes = {
  huangdaxian: {
    en: "Traditional Wong Tai Sin lot. Story titles vary by edition. Free rendering and commentary by DestinyPixel.",
    ru: "Традиционный жребий Вонг Тай Сина. Вольный перевод и толкование DestinyPixel. Названия в разных сборниках могут отличаться.",
  },
  yuelao: {
    en: "Yuelao lot. Wording and numbering vary by collection. Free rendering and commentary by DestinyPixel.",
    ru: "Жребий Юэлао. Текст и нумерация в разных сборниках могут отличаться. Вольный перевод и толкование DestinyPixel.",
  },
  wealth: {
    en: "A Wealth Gods verse from the Sixty Jiazi collection. Titles and wording vary by edition. Free rendering and commentary by DestinyPixel.",
    ru: "Жребий богов богатства из собрания «Шестьдесят цзя-цзы». Названия и текст зависят от издания. Вольный перевод и толкование DestinyPixel.",
  },
};

const classicLevels: Record<string, Record<"en" | "ru", string>> = {
  上上: { en: "Supreme Blessing", ru: "Высшая удача" },
  大吉: { en: "Great Blessing", ru: "Большая удача" },
  上吉: { en: "Auspicious", ru: "Благоприятно" },
  中吉: { en: "Favorable", ru: "Добрый знак" },
  中平: { en: "Balanced", ru: "Ровно" },
  中下: { en: "Challenging", ru: "Препятствие" },
  下下: { en: "Adverse", ru: "Испытание" },
};

function classicText(type: OtherCollection, number: number, locale: ContentLocale) {
  const classic = classicStickSeeds[type]?.[number];
  if (!classic) throw new Error(`Missing lot: ${type} ${number}`);

  const custom = type === "guandi" && number === 33 ? guandi33[locale] : undefined;
  if (locale === "zh") {
    return custom ? { ...custom, poem: classic.poem, level: classic.level } : classic;
  }
  const level = classicLevels[classic.level][locale];
  if (custom) return { ...custom, level };
  if (type !== "guandi") {
    return {
      ...classicRenderings[type][number][locale],
      level,
      sourceNote: renderingNotes[type][locale],
    };
  }

  const themes = guandiThemes[locale];
  const theme = themes[(number - 1) % themes.length];
  const fallbackTitle = locale === "ru" ? `Гуаньди · Жребий ${number}` : `Guandi · Lot ${number}`;
  return {
    level,
    title: fallbackTitle,
    reflectionOnly: true,
    poem: theme.image,
    plain: theme.focus,
    advice: theme.action,
    sourceNote: locale === "ru"
      ? "Номер и оценка взяты из китайского сборника. Образ и совет — общие подсказки DestinyPixel, а не перевод стихотворения. Оригинал доступен на китайском языке."
      : "The number and grade follow the Chinese collection. The image and prompts are general reflections by DestinyPixel. Switch to Chinese to read the original verse.",
  };
}

export function getStickSign(
  type: StickType,
  number: number,
  locale: ReportLocale,
): StickSign {
  const total = stickTypeTotals[type];
  const safeNumber = Number.isFinite(number) ? Math.min(Math.max(Math.round(number), 1), total) : 1;
  if (type === "guanyin") return guanyinSign(safeNumber, locale);
  const lang = contentLocale(locale);
  const sign = classicText(type, safeNumber, lang);

  return {
    type,
    number: safeNumber,
    total,
    ...sign,
    isSeeded: true,
  };
}
