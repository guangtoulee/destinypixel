export type ZodiacRankingLang = "zh" | "en";
export const zodiacRankingCategories = ["overall", "career", "love", "wealth"] as const;
export type ZodiacRankingCategory = typeof zodiacRankingCategories[number];
type Copy = Record<ZodiacRankingLang, string>;
type StarValue = 1 | 2 | 3 | 4 | 5;
export type ZodiacRating = { stars: StarValue; note: Copy };
export type ZodiacRankingEntry = {
  id: string; branch: string; name: Copy; relation: Copy; basis: Copy;
  ratings: Record<ZodiacRankingCategory, ZodiacRating>;
};
const rating = (stars: StarValue, zh: string, en: string): ZodiacRating => ({ stars, note: { zh, en } });

/** Original editorial prompts, not a traditional algorithm, probability or personal-chart result. */
export const zodiacRankingEntries: ZodiacRankingEntry[] = [
  {
    id: "rat", branch: "子", name: { zh: "鼠", en: "Rat" },
    relation: { zh: "子未害", en: "Zi–Wei harm" },
    basis: { zh: "子未相害主暗流掣肘与预期错位，重点在核对信息差与留痕，不以此臆断有人暗中加害。", en: "We use “harm” as a prompt to check misunderstandings, never as evidence that someone intends harm." },
    ratings: { overall: rating(3, "先核对口径再落子", "Check that you mean the same thing"), career: rating(3, "关键需求白纸黑字", "Put expectations in writing"), love: rating(2, "直说诉求少猜哑谜", "Ask instead of assuming"), wealth: rating(3, "共同账目当面厘清", "Review shared expenses") },
  },
  {
    id: "ox", branch: "丑", name: { zh: "牛", en: "Ox" },
    relation: { zh: "丑未冲 · 三刑口径另看", en: "Chou–Wei clash · punishment caveat" },
    basis: { zh: "丑未相冲主库门逢动、阵地腾挪，逢冲宜主动求变；丑未戌三刑须见戌且依流派，单凭属牛不定吉凶。", en: "“Clash” prompts room for adjustments. Chou–Wei–Xu punishment depends on the reading convention and chart context; Ox alone settles nothing." },
    ratings: { overall: rating(3, "动中求变忌死守", "Leave room for change"), career: rating(2, "先定换岗权责分工", "Clarify changing responsibilities"), love: rating(3, "换套相处节奏磨合", "Agree on a new rhythm"), wealth: rating(3, "留足现金应对腾挪", "Keep a budget buffer") },
  },
  {
    id: "tiger", branch: "寅", name: { zh: "虎", en: "Tiger" },
    relation: { zh: "此简表无直接关系标签", en: "No direct label in this short list" },
    basis: { zh: "未见本表所列与未的直接关系，不额外加减分；建议是现代日常练习。", en: "No direct relationship with Wei in this limited list earns a bonus or penalty. These are original everyday exercises." },
    ratings: { overall: rating(3, "收拢锋芒主攻一项", "Follow through on one priority"), career: rating(3, "先拿实绩再谈扩张", "Define what done looks like"), love: rating(3, "少画大饼多给实陪伴", "Make time to be present"), wealth: rating(3, "砍掉低效固定支出", "Review recurring costs") },
  },
  {
    id: "rabbit", branch: "卯", name: { zh: "兔", en: "Rabbit" },
    relation: { zh: "亥卯未三合中的卯未", en: "Mao–Wei within Hai–Mao–Wei" },
    basis: { zh: "借三合组的联系鼓励合作；仅有卯未不等于三支齐全，更不自动化局。", en: "The three-harmony grouping inspires collaboration. Mao and Wei alone are not the complete three-branch set or an automatic transformation." },
    ratings: { overall: rating(4, "借势合拢留住主见", "Connect people and resources"), career: rating(4, "主动串联靠谱盟友", "Reach out to a collaborator"), love: rating(4, "共办一事升温默契", "Plan a shared experience"), wealth: rating(3, "合伙分润写进条款", "Agree on terms before teaming up") },
  },
  {
    id: "dragon", branch: "辰", name: { zh: "龙", en: "Dragon" },
    relation: { zh: "此简表无直接关系标签", en: "No direct label in this short list" },
    basis: { zh: "没有本表列出的直接关系，不代表没有机遇或挑战；维持中性编辑星级。", en: "The absence of a direct label says nothing about opportunities or difficulties. We keep a neutral editorial rating." },
    ratings: { overall: rating(3, "先稳底盘再定拍板", "Give your plan a place in the diary"), career: rating(3, "大目标拆成硬节点", "Break down one big goal"), love: rating(3, "听清对方真实卡点", "Listen for specific needs"), wealth: rating(3, "按月盘点现金流向", "Check income and spending") },
  },
  {
    id: "snake", branch: "巳", name: { zh: "蛇", en: "Snake" },
    relation: { zh: "此简表无直接关系标签", en: "No direct label in this short list" },
    basis: { zh: "本表只看与未的指定关系，不把其他组合或神煞偷加成分数。", en: "This list considers only the stated relationships with Wei. It does not quietly add other groupings or symbolic stars to the score." },
    ratings: { overall: rating(3, "借势外拓戒急戒躁", "Turn an observation into a small action"), career: rating(3, "拿一线反馈快改方案", "Use feedback to revise a plan"), love: rating(3, "少嘴硬多给正向回馈", "Say what you appreciate"), wealth: rating(3, "看清风控条款再出手", "Read the terms before deciding") },
  },
  {
    id: "horse", branch: "午", name: { zh: "马", en: "Horse" },
    relation: { zh: "午未六合", en: "Wu–Wei six harmony" },
    basis: { zh: "以六合的联结意象鼓励主动协作；“合”不保证事情顺利，也不等于合化成立。", en: "The pairing in six harmony inspires active cooperation. Harmony does not guarantee an easy outcome or establish a transformation." },
    ratings: { overall: rating(4, "卸下紧绷落袋战果", "Build a useful connection"), career: rating(4, "敲定务实合作项目", "Propose a practical collaboration"), love: rating(4, "用实际分担换回温", "Show support through action"), wealth: rating(3, "人情往来与账目分清", "Keep generosity and accounts clear") },
  },
  {
    id: "goat", branch: "未", name: { zh: "羊", en: "Goat" },
    relation: { zh: "值太岁 · 本命年", en: "Same branch · ben ming nian" },
    basis: { zh: "年支同为未，只表示重复；本命年不扣分。未不在辰午酉亥的常见自刑表中。", en: "A repeated Wei year branch is not a penalty. Wei is not in the common Chen–Wu–You–Hai list of self-punishment branches." },
    ratings: { overall: rating(3, "主动破局忌闷头硬扛", "Make time for a personal review"), career: rating(3, "砍掉内耗聚焦主线", "Choose what deserves your effort"), love: rating(3, "底线亮明少委屈求全", "Express your boundaries"), wealth: rating(3, "为自己的目标留预算", "Budget for a goal of your own") },
  },
  {
    id: "monkey", branch: "申", name: { zh: "猴", en: "Monkey" },
    relation: { zh: "此简表无直接关系标签", en: "No direct label in this short list" },
    basis: { zh: "不靠生肖补写个人运势；中性星级配合可执行的小练习。", en: "A year animal cannot fill in a personal forecast. Neutral stars accompany small, practical exercises." },
    ratings: { overall: rating(3, "收窄战线稳扎稳打", "Keep fewer projects open"), career: rating(3, "先交付闭环再拓新版", "Finish before expanding"), love: rating(3, "留出无干扰相处时段", "Agree on time without distractions"), wealth: rating(3, "清退闲置订阅与暗扣", "Tidy up unused subscriptions") },
  },
  {
    id: "rooster", branch: "酉", name: { zh: "鸡", en: "Rooster" },
    relation: { zh: "此简表无直接关系标签", en: "No direct label in this short list" },
    basis: { zh: "本表没有直接关系标签，因此不编造额外吉凶依据。", en: "With no direct label in this list, we do not invent an extra auspicious or inauspicious explanation." },
    ratings: { overall: rating(3, "留白蓄力打磨核心艺", "Make room for what matters"), career: rating(3, "理顺流程降返工率", "Make a process clearer"), love: rating(3, "听完原委再给解法", "Listen before offering solutions"), wealth: rating(3, "定一个可复核的储蓄线", "Set a goal you can review") },
  },
  {
    id: "dog", branch: "戌", name: { zh: "狗", en: "Dog" },
    relation: { zh: "未戌破 · 三刑口径另看", en: "Wei–Xu break · punishment caveat" },
    basis: { zh: "未戌相破主因权责模糊或好心越界生摩擦，借作检修契约之提醒；三刑条件另论，标签多不等于坏事多。", en: "“Break” becomes a prompt to review agreements. Punishment requires its own context; more labels do not mean more bad events." },
    ratings: { overall: rating(3, "退半步守住条款本分", "Check whether an agreement still fits"), career: rating(3, "提前对齐交接与权责", "Review team handovers early"), love: rating(3, "重谈旧约少争一口气", "Revisit an old agreement kindly"), wealth: rating(2, "大额承诺先核实兜底", "Check spending commitments first") },
  },
  {
    id: "pig", branch: "亥", name: { zh: "猪", en: "Pig" },
    relation: { zh: "亥卯未三合中的亥未", en: "Hai–Wei within Hai–Mao–Wei" },
    basis: { zh: "以同属三合组的联系鼓励资源交流；亥未两支不等于完整三合或自动化局。", en: "Membership of the three-harmony grouping inspires an exchange of resources. Hai and Wei alone are not a complete grouping or automatic transformation." },
    ratings: { overall: rating(4, "好点子拿去跨界变现", "Share a useful idea"), career: rating(4, "互换资源补齐短板", "Exchange resources and experience"), love: rating(4, "一起做成一件小实事", "Do something small together"), wealth: rating(3, "热心慷慨先卡死预算", "Keep generosity within a budget") },
  },
];

/** Competition ranks retain equal places, with traditional cycle order as a stable display order. */
export function rankedZodiacEntries(category: ZodiacRankingCategory) {
  const sorted = [...zodiacRankingEntries].sort((a, b) => b.ratings[category].stars - a.ratings[category].stars);
  return sorted.map((entry, index) => ({
    ...entry,
    rank: sorted.findIndex(other => other.ratings[category].stars === entry.ratings[category].stars) + 1,
    tied: sorted.filter(other => other.ratings[category].stars === entry.ratings[category].stars).length > 1,
    order: index + 1,
  }));
}
