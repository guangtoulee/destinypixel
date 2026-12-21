import { elementStyle, energyElements, gemstoneLibrary } from "./energy-style";
import { toTraditional } from "./journal-locales";
import { contentLocale, type ReportLocale } from "./report-i18n";

const atelierCopy = {
  en: {
    eyebrow: "Find a rhythm in colour.", title: "Design a Five Elements Crystal Bracelet",
    lead: "Tap a stone to add one bead. Tap a bead on the bracelet to remove it.",
    fit: "Adjust fit", gender: "Wrist style", female: "Smaller wrist", male: "Larger wrist",
    beadSize: "Bead size", beadCount: "Target count",
    hint: "Sizes are suggestions. Reducing the count trims beads from the end. Undo restores them.",
    filter: "Filter by element", all: "All", archive: "Gemstones", creation: "Bracelet board",
    analysis: "Your palette", start: "Add a bead to see your colours and the order of the stones.", balance: "Element proportions", selected: "Bead sequence",
    sample: "Try 9 beads", full: "Full. Tap a bead to remove it.", remove: "Remove", add: "Add",
    undo: "Undo", reset: "Clear board", download: "Download image", downloading: "Rendering…",
    failed: "Image unavailable. Please try again.", note: "Colours and element labels are design references. Percentages use only the beads you have placed.",
  },
  zh: {
    eyebrow: "一颗一颗，配出你的颜色。", title: "五行水晶手串设计工坊",
    lead: "点晶石加一颗，点手串上的珠子就能取下。",
    fit: "调整尺寸", gender: "佩戴风格", female: "偏细腕", male: "偏宽腕", beadSize: "珠径", beadCount: "目标颗数",
    hint: "尺寸仅供搭配参考。减少颗数会从末尾取下多余的珠子，可撤销。",
    filter: "按五行筛选", all: "全部", archive: "选晶石", creation: "配珠盘",
    analysis: "配色与珠序", start: "放入第一颗珠子，就能查看颜色占比和排列顺序。", balance: "五行占比", selected: "已排珠序",
    sample: "试配 9 颗", full: "已排满，点一颗珠子可以取下。", remove: "取下", add: "加一颗",
    undo: "撤销", reset: "清空重排", download: "下载图片", downloading: "生成中…",
    failed: "图片暂时无法生成，请重试。", note: "五行分类用于配色参考。占比只统计已经放入的珠子。",
  },
  ru: {
    eyebrow: "Подберите цвета для браслета.", title: "Браслет пяти стихий из натуральных камней",
    lead: "Нажмите на камень, чтобы добавить бусину. Нажмите на бусину в браслете, чтобы убрать её.",
    fit: "Размер", gender: "Посадка", female: "Уже", male: "Шире",
    beadSize: "Диаметр бусины", beadCount: "Число бусин",
    hint: "Размеры примерные. При уменьшении числа бусин лишние убираются с конца. Это можно отменить.",
    filter: "Фильтр по стихиям", all: "Все", archive: "Камни", creation: "Браслет",
    analysis: "Палитра и порядок", start: "Добавьте бусину, чтобы посмотреть цвета и порядок камней.", balance: "Доля стихий", selected: "Порядок бусин",
    sample: "Пример из 9 бусин", full: "Браслет собран. Нажмите на бусину, чтобы убрать её.",
    remove: "Убрать", add: "Добавить", undo: "Отменить", reset: "Очистить", download: "Скачать PNG",
    downloading: "Создание…", failed: "Не удалось создать изображение. Попробуйте ещё раз.",
    note: "Цвета и стихии помогают подобрать палитру. В расчёте учитываются только добавленные бусины.",
  },
};

// The studio edits bead IDs. Prepare only the selected language's labels for it.
export function atelierPanelCopy(locale: ReportLocale) {
  const lang = contentLocale(locale);
  const panel = {
    copy: atelierCopy[lang],
    stones: Object.fromEntries(gemstoneLibrary.map(s => [s.id, { name: s.name[lang], aura: s.aura[lang] }])),
    elements: Object.fromEntries(energyElements.map(key => [key, elementStyle[key].label[lang]])),
  };
  return locale === "zh-TW" ? JSON.parse(toTraditional(JSON.stringify(panel))) as typeof panel : panel;
}

export type AtelierPanelCopy = ReturnType<typeof atelierPanelCopy>;
