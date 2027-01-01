import { dreamHref, libraryLabel } from "./dreams/paths";
import type { ReportLocale } from "./report-i18n";
import type { HomeReportOffer } from "./home-offer";
import { toTraditional } from "./journal-locales";
import { studioEntry, studioPath } from "./tarot-studio/entry";

export type DirectoryLocale = ReportLocale;
export type ToolGroup = "question" | "birth" | "relationships" | "observe" | "gallery";
type Summary = [name: string, input: string, outcome: string];
export type DirectoryTool = {
  key: string;
  path: string;
  group: ToolGroup;
  en: Summary;
  zh: Summary;
  ru: Summary;
  "zh-TW"?: Summary;
};

// The same short descriptions appear in the directory and its search index.
// Keep the result distinct from the input so visitors can compare two tools.
export const directoryTools: DirectoryTool[] = [
  {
    key: "tarot", path: "/tarot", group: "question",
    en: ["Tarot reading", "No details needed", "Shuffle 78 cards, choose a spread or arrange your own, then turn each card over."],
    zh: ["山湖塔罗", "问题选填", "亲手洗牌、选牌。可选五种排阵，也能自由摆牌，翻开看正逆位。"],
    ru: ["Карты Таро", "Вопрос по желанию", "Перетасуйте 78 карт. Выберите расклад или разложите карты свободно и откройте значения."],
  },
  {
    key: "tarot-studio", path: studioPath, group: "question",
    en: ["Tarot Studio", "No account needed", "Arrange cards by touch, compare upright and reversed meanings and save spreads on this device."],
    zh: ["塔罗工作室", "无需注册，日记保存在本机", "拖动摆牌，查阅 78 张牌的正逆位解读，把每次牌阵和笔记存进日记。"],
    ru: ["Студия Таро", "Без регистрации", "Раскладывайте карты, сравнивайте прямые и перевёрнутые значения и сохраняйте заметки на устройстве."],
  },
  {
    key: "sticks", path: "/sticks", group: "question",
    en: ["Chinese fortune sticks", "A question or a stick number", "Draw from five traditions or look up a verse by number."],
    zh: ["抽签与解签", "心中一问，或一个签号", "选观音、关帝、月老、财神或黄大仙。可以在线抽签，也能查手中的签。"],
    "zh-TW": ["抽籤與解籤", "心中一問，或一個籤號", "選觀音、關帝、月老、財神或黃大仙。可以線上抽籤，也能查手中的籤。"],
    ru: ["Храмовые жребии", "Вопрос или номер", "Выберите одну из пяти традиций. Вытяните жребий или найдите стих по номеру."],
  },
  {
    key: "iching", path: "/iching", group: "question",
    en: ["I Ching", "Coins, time or two numbers", "Cast six lines or enter your own to explore the hexagram and its changes."],
    zh: ["易经六爻", "铜钱、时间或两组数", "模拟投币或手动录入，逐爻读懂本卦、变爻和之卦。"],
    ru: ["И цзин", "Монеты, время или два числа", "Составьте шесть черт или введите свои. Изучите гексаграмму и меняющиеся черты."],
  },
  {
    key: "oracle", path: "/oracle", group: "question",
    en: ["One-question oracle", "A question, time and topic", "Look at one decision through images inspired by Tarot and the I Ching."],
    zh: ["一事一问", "具体问题、提问时间与主题", "用塔罗意象与六爻的时间线索，一起梳理眼前的选择。"],
    ru: ["Оракул одного вопроса", "Вопрос, время и тема", "Посмотрите на один выбор через образы Таро и И цзин."],
  },
  {
    key: "astrology", path: "/astrology", group: "birth",
    en: ["Interactive birth chart", "Birth date, local time and place", "See your Sun, Moon and rising sign. Select a planet or aspect to explore the chart."],
    zh: ["本命星盘", "生日、当地出生时间与地点", "查太阳、月亮和上升星座，点开星体与相位线，读懂落宫和夹角。"],
    ru: ["Натальная карта", "Дата, местное время и место рождения", "Узнайте знаки Солнца, Луны и асцендент. Выберите планету или аспект на карте."],
  },
  {
    key: "day-pillar", path: "/day-pillar", group: "birth",
    en: ["Quick Day Pillar card", "Birth date", "A birthday card using a civil midnight day boundary."],
    zh: ["生日卡速查", "公历生日", "按公历午夜换日，快速查日柱意象卡。"],
    ru: ["Карточка столпа дня", "Дата рождения", "Быстрый расчёт с началом суток в полночь."],
  },
  {
    key: "birth-map", path: "/", group: "birth",
    en: ["BaZi and astrology report", "Name, date, time, city and gender option", "Preview your Four Pillars and birth chart together for free."],
    zh: ["八字与星盘报告", "姓名、生日、时间、城市和性别选项", "免费预览八字四柱、五行和星盘。"],
    ru: ["Ба-цзы и натальная карта", "Имя, дата, время, город и пол", "Бесплатно сравните четыре столпа с натальной картой."],
  },
  {
    key: "compatibility", path: "/compatibility", group: "relationships",
    en: ["Relationship compatibility", "Two dates and cities. Birth times optional.", "Compare BaZi animals and elements. Add both birth times for planetary aspects."],
    zh: ["双人关系合盘", "双方生日与出生城市，时辰可分别选未知", "先看两人的日柱动物与五行。双方时间都确定时，再比较星盘相位。"],
    ru: ["Совместимость пары", "Две даты и города, время по желанию", "Сравните животных дня и пять стихий. Если оба времени известны, добавятся аспекты планет."],
  },
  {
    key: "year_2027", path: "/2027", group: "relationships",
    en: ["Your 2027 guide", "Birth date and place, time optional", "Explore all twelve months through BaZi and planetary transits."],
    zh: ["2027 丁未流年手册", "生日与出生地点，时辰可未知", "分开看八字流年与星盘行运，按月浏览一整年的提示。"],
    ru: ["Ваш 2027 год", "Дата и место рождения, время по желанию", "Изучите год по месяцам с точки зрения Ба-цзы и транзитов планет."],
  },
  {
    key: "tuteng", path: "/tuteng", group: "observe",
    en: ["Birth totem", "Birth date, time, city and gender option", "Open each layer of a geometric BaZi portrait and export it as PNG or SVG."],
    zh: ["本命灵构", "生日、时间、城市与性别选项", "逐层拆解由八字和五行生成的几何图腾，可导出 PNG 或 SVG。"],
    ru: ["Тотем рождения", "Дата, время, город и пол", "Изучите геометрические слои Ба-цзы и сохраните рисунок в PNG или SVG."],
  },
  {
    key: "palm", path: "/palm", group: "observe",
    en: ["Palm reading", "Your own observations", "Trace the lines on your hand. An optional reference photo stays on this device."],
    zh: ["手相观察", "左右手与掌纹细节", "对照自己的掌纹作记录，可选照片仅供本地参考。"],
    ru: ["Линии ладони", "Ваши наблюдения", "Рассмотрите линии на ладони. Необязательное фото остаётся на устройстве."],
  },
  {
    key: "face", path: "/face", group: "observe",
    en: ["Facial observations", "Your own observations", "Reflect on features and expressions you describe. Optional photos stay on this device."],
    zh: ["面相观察", "自己描述五官和神态", "从传统意象观察面部表情，可选照片仅供本地参考。"],
    ru: ["Черты лица", "Ваши наблюдения", "Опишите черты и выражение лица. Необязательное фото остаётся на устройстве."],
  },
];

const portrait: DirectoryTool = {
  key: "discover", path: "/discover", group: "birth",
  en: ["Find your BaZi Day Pillar", "Gregorian birth date", "Look up your Day Master, element and one of 60 original animal portraits."],
  zh: ["日柱与日主五行", "公历生日", "查日柱、日主与日支生肖，找到对应的动物卡和性格画像。"],
  ru: ["Столп дня Ба-цзы", "Дата рождения", "Найдите Господина дня, стихию и свой портрет среди 60 животных."],
};

// Galleries and design studios stay separate from the reading recommendations.
const galleries: DirectoryTool[] = [
  {
    key: "motion", path: "/motion", group: "gallery",
    en: ["Living portraits", "No birth details", "Watch the 60 Day Pillar animals in motion."],
    zh: ["六十意象动画馆", "无需出生资料", "翻看六十张会动的日柱动物卡。"],
    ru: ["Живые портреты", "Без даты рождения", "Посмотрите анимации 60 животных столпов дня."],
  },
  {
    key: "xingpan", path: "/xingpan", group: "gallery",
    en: ["Celestial instrument", "Interactive demo", "Rotate the sky and choose a pillar to see its symbolic planet."],
    zh: ["星命仪", "互动演示", "转动星空，切换四柱，看对应的星体亮起。"],
    ru: ["Звёздный инструмент", "Интерактивный пример", "Вращайте небо и выбирайте столп, чтобы увидеть связанную с ним планету."],
  },
  {
    key: "atelier", path: "/atelier", group: "gallery",
    en: ["Bracelet studio", "Choose colours and materials", "Arrange beads into a five-element design."],
    zh: ["五行手串工坊", "选择颜色与材质", "搭配珠子，试做一条自己的五行手串。"],
    ru: ["Мастерская браслетов", "Цвета и материалы", "Соберите узор из бусин по пяти стихиям."],
  },
];

export function toolLocale(tool: DirectoryTool, locale: DirectoryLocale) {
  return tool.key === "tarot-studio" ? studioEntry(locale).lang : locale;
}

export function directoryToolHref(tool: DirectoryTool, locale: DirectoryLocale) {
  const target = toolLocale(tool, locale);
  const path = target === "en" ? tool.path : `${tool.path}?locale=${target}`;
  return tool.key === "birth-map" ? `${path}#report` : path;
}

// Only the live directory receives an offer. Keep checkout terms out of the static search index.
function reportNote(locale: DirectoryLocale, offer: HomeReportOffer) {
  const gift = offer.firstFree;
  const price = offer.available && offer.amount;
  const notes = {
    en: [gift && "Your first full report is free, one per account.", price && (gift ? `Additional reports cost US$${price} each.` : `Full reports cost US$${price} each.`)],
    zh: [gift && "每个账号首份完整报告免费。", price && (gift ? `从第二份起，每份 ${price} 美元。` : `完整报告每份 ${price} 美元。`)],
    "zh-TW": [gift && "每個帳號首份完整報告免費。", price && (gift ? `從第二份起，每份 ${price} 美元。` : `完整報告每份 ${price} 美元。`)],
    ru: [gift && "Первый полный отчёт бесплатный, один на аккаунт.", price && (gift ? `Каждый следующий стоит US$${price}.` : `Полный отчёт стоит US$${price}.`)],
  };
  return notes[locale].filter(Boolean).join(locale.startsWith("zh") ? "" : " ");
}

export function directoryCopy(tool: DirectoryTool, locale: DirectoryLocale, offer?: HomeReportOffer) {
  const [label, prepare, result] = tool[locale] ?? tool.zh.map(toTraditional);
  const suffix = toolLocale(tool, locale) === locale ? "" : " (EN)";
  const note = tool.key === "birth-map" && offer ? reportNote(locale, offer) : "";
  return { name: label + suffix, prepare, result: [result, note].filter(Boolean).join(locale.startsWith("zh") ? "" : " ") };
}

export function browseDirectory(locale: DirectoryLocale, offer?: HomeReportOffer) {
  const cards = [portrait, ...directoryTools, ...galleries].map(tool => ({
    key: tool.key,
    group: tool.group,
    lang: toolLocale(tool, locale),
    href: directoryToolHref(tool, locale),
    ...directoryCopy(tool, locale, offer),
  }));
  if (locale !== "ru") {
    const [prepare, result] = {
      en: ["A detail from a dream", "Compare scenes, read Chinese sources and explore a question of your own."],
      zh: ["一个梦里的片段", "查找相似梦境，对照古籍和当下感受，也可以提出自己的问题。"],
      "zh-TW": ["一個夢裡的片段", "查找相似夢境，對照古籍和當下感受，也可以提出自己的問題。"],
    }[locale];
    cards.splice(cards.findIndex(c => c.key === "sticks") + 1, 0, {
      key: "dreams", group: "question", href: dreamHref(locale), lang: locale,
      name: libraryLabel[locale], prepare, result,
    });
  }
  return cards;
}
