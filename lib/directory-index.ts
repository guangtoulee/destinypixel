import "server-only";
import { journalTopicEntries } from "./journal-topic-catalog";
import { journalTopicLabels } from "./journal-topics";
import { type JournalLocale, journalUi } from "./journal-locales";
import { browseDirectory } from "./tool-directory";
import type { SearchItem } from "./directory-search";

// Alternative names are for filtering the visible index locally. No user terms,
// personal readings, images, or account pages belong in the index.
const aliases: Record<string, string> = {
  "tarot-studio": "tarot studio interactive table journal 塔罗工作室 塔羅工作室 牌桌 日记 日記 图鉴 圖鑑 Студия Таро",
  dreams: "dream dictionary dream meanings zhou gong dream interpretation 周公解梦 周公解夢 夢境 梦境",
  tarot: "tarot 塔罗 塔羅 塔罗牌 塔羅牌 抽牌 牌阵 牌陣 塔罗占卜 Таро расклад",
  astrology: "astrology natal chart birth chart ascendant rising sign horoscope sun moon 星盘 星盤 上升星座 星座 命盘 命盤 星象 натальная карта асцендент",
  "birth-map": "bazi birth chart report four pillars 八字排盘 八字排盤 出生图谱 出生圖譜 ба цзы бацзы",
  compatibility: "compatibility couple synastry love bazi 合婚 結婚 结婚 配对 配對 爱情 愛情 合盤 合盘 情感匹配 感情 姻缘 姻緣 любовь",
  sticks: "kau cim kau chim fortune sticks temple 抽签 抽籤 解签 解籤 求签 求籤 灵签 靈籤 签号 籤號 жребии",
  iching: "i ching yijing iching hexagram 易经 易經 周易 起卦 六爻 铜钱 銅錢",
  discover: "bazi day master day pillar birthday animal 干支 查询日柱 六十甲子 60 生日卡 动物卡 動物卡 八字",
  tuteng: "totem 本命图腾 圖騰 曼荼罗",
  motion: "gallery video animated 60 动画 動畫",
  xingpan: "orbit stars koi 星命仪 星命儀 双鲤 雙鯉",
  atelier: "bracelet crystal 五行 手串 五行手串 水晶 手链 手鍊",
  year_2027: "2027 annual 丁未 年运 年運 太岁 太歲",
  oracle: "oracle 问事 問事",
};
const traditions = [
  ["yuelao", "月老灵签", "月老靈籤", "Yuelao", "Юэлао", "月老签 月老籤 姻缘签 姻緣籤 yue lao"],
  ["guanyin", "观音灵签", "觀音靈籤", "Guanyin", "Гуаньинь", "观音签 觀音籤 觀音簽 观音灵签 觀音靈籤 kuan yin"],
  ["guandi", "关帝灵签", "關帝靈籤", "Guandi", "Гуань-ди", "关帝签 關帝籤 关公 關公 guan di"],
  ["wealth", "五路财神灵签", "五路財神靈籤", "Five Wealth Gods", "Боги богатства", "财运签 財運籤 财神签 財神籤"],
  ["huangdaxian", "黄大仙灵签", "黃大仙靈籤", "Wong Tai Sin", "Вон Тай Син", "黄大仙签 黃大仙籤 huang da xian"],
] as const;

export function publicSearchIndex(locale: JournalLocale): SearchItem[] {
  const tools = browseDirectory(locale);
  const sticks = tools.find(tool => tool.key === "sticks")!;
  const articles = journalTopicEntries(locale);
  const chinese = locale === "zh" || locale === "zh-TW";
  const otherEdition = chinese ? new Map(
    journalTopicEntries(locale === "zh" ? "zh-TW" : "zh").map(a => [a.slug, a.title]),
  ) : undefined;
  return [
    ...tools.map(({ key, name, result, href }) => ({
      href, title: name, section: journalUi[locale].tools, terms: `${aliases[key] || key} ${result}`, tool: key,
    })),
    ...traditions.map(([id, zh, traditional, en, ru, keywords]) => ({
      href: `${sticks.href}${sticks.href.includes("?") ? "&" : "?"}type=${id}`,
      title: { zh, "zh-TW": traditional, en, ru }[locale],
      section: sticks.name, terms: `${keywords} ${zh} ${traditional} ${en}`, tool: "sticks",
    })),
    ...articles.map(({ slug, title, href, topics }) => {
      const labels = topics.map(id => journalTopicLabels[locale][id]);
      return {
        href, title, topics, section: labels[0] || journalUi[locale].journal,
        terms: [slug, slug.startsWith("hexagram-") && "i ching 易经 易經 И цзин", ...labels.slice(1), otherEdition?.get(slug)].filter(Boolean).join(" "),
      };
    }),
  ];
}
