import { toTraditional } from "@/lib/journal-locales";
import { readingCopy } from "./reading";
import type { ReplayLocale } from "./paths";

export function replayCopy(locale: ReplayLocale) {
  const t = (cn: string, en: string) => (locale === "en" ? en : locale === "zh" ? cn : toTraditional(cn));
  return {
    text: readingCopy(t),
    terms: Object.fromEntries(
      [
        ..."白羊 金牛 双子 巨蟹 狮子 处女 天秤 天蝎 射手 摩羯 水瓶 双鱼".split(" ").flatMap((n) => [n, n + "座"]),
        ..."正财 偏财 食神 伤官 正官 七杀 比肩 劫财 正印 偏印".split(" "),
      ]
        .map((n) => [n, t(n, n)])
        .concat(
          Object.entries({ Sun: "太阳", Venus: "金星", Mars: "火星", Jupiter: "木星", Saturn: "土星" }).map(
            ([k, v]) => [k, t(v, k)],
          ),
        ),
    ) as Record<string, string>,
    title: t("回看 2026 年的财运、事业与感情｜八字与星盘", "Your 2026 in review · BaZi and astrology"),
    description: t(
      "用八字和星盘回看 2026 年，在十二个月的曲线上找出手头宽紧、工作和关系的变化，再和自己的经历对照。",
      "Revisit 2026 month by month with BaZi and a birth chart. Explore the ups and downs of money, work and relationships and compare them with your memories.",
    ),
    heading: t("回看你的年运", "Your year in review"),
    intro: t(
      "有些月份忙得脚不沾地，等到钱真正进了口袋，可能已经换了个季节。",
      "The month when work picked up may have been a long way from the month the money came in.",
    ),
    lead: t(
      "从八字和星盘看这一年的财运、事业和感情，跟你记得的日子对一对。",
      "Read the year through BaZi and astrology, then compare it with what you remember about money, work and love.",
    ),
    form: t("从你的生日开始", "Start with your birthday"),
    date: t("出生日期", "Date of birth"),
    time: t("当地出生时间", "Local birth time"),
    unknown: t("不清楚时间", "Time unknown"),
    city: t("出生城市", "City of birth"),
    select: t("请从列表中选一个出生城市。", "Choose your birth city from the list."),
    invalid: t("请核对一下出生日期、时间和地点。", "Check your birth date, time and place."),
    go: t("回看我的 2026", "Revisit my 2026"),
    loading: t("正在排盘…", "Reading your charts…"),
    privacy: t(
      "在此设备排盘。搜索城市时只查询地名。年运总览和十二个月都能直接看。",
      "Charts stay on this device. City search uses the place name. The overview and all twelve months are free to read.",
    ),
    limited: t(
      "不补出生时辰。只用全天能确定的干支与星座，不算时柱和精确相位。",
      "Only stable pillars and signs are used. No assumed birth hour, hour pillar or exact aspects.",
    ),
    full: t("按出生地当时的时区排盘。", "Using the local time zone at birth."),
    new: t("重新排盘", "Start over"),
    plot: t("年运回顾", "Year in review"),
    overview: t("年度总览", "The year at a glance"),
    context: t("八字流年 × 行星过境", "BaZi & planetary transits"),
    timeline: t("十二个月的年运", "Month by month"),
    jump: t("回到总览", "Overview"),
    after: t("起", "begins"),
    compare: t("对照我的经历", "Compare with my memories"),

    axes: [t("财运", "Money"), t("事业", "Work"), t("感情", "Love")],
    ends: [
      [t("偏紧", "Tighter"), t("平常", "Steady"), t("宽裕", "Easier")],
      [t("费力", "Effort"), t("平稳", "Steady"), t("顺手", "Flow")],
      [t("疏远", "Distance"), t("平常", "Steady"), t("亲近", "Closer")],
    ],
    help: t(
      "点月份读详解。曲线表示相对强弱，不代表实际收入。",
      "Choose a month to read it. The lines show relative emphasis, not earnings.",
    ),
    months: Array.from({ length: 12 }, (_, i) =>
      t(i + 1 + "月", new Date(Date.UTC(2026, i, 1)).toLocaleString("en-GB", { month: "long", timeZone: "UTC" })),
    ),
    names: Array.from({ length: 12 }, (_, i) =>
      t(
        "2026 年 " + (i + 1) + " 月",
        new Date(Date.UTC(2026, i, 1)).toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }),
      ),
    ),
    answers: [t("很像", "Close"), t("有点像", "Partly"), t("不像", "Off"), t("记不清", "Unsure")],
    read: t("已对照", "Reviewed"),
    memory: t("仅本页可见。", "Only on this page."),
    ai: t("免费生成逐月详批", "Get my free monthly reading"),
    signIn:
      locale === "zh-TW" ? "登入或註冊，免費看詳批" : t("登录或注册，免费读详批", "Sign in or register for free"),
    aiTitle: t("逐月详批", "A closer look at each month"),
    aiHelp: t(
      "DeepSeek 只收到语言和每月走势标签，不含出生资料和对照结果。",
      "DeepSeek receives the language and monthly trends only. Birth details and feedback stay here.",
    ),
    aiWait: t("正在撰写逐月详批…", "Preparing your monthly reading…"),
    aiFailed: t(
      "详批暂时没写完，原来的解读还在。请稍后再试。",
      "Your original reading is still here. Try again in a moment.",
    ),
    aiPartial: t(
      "已补充逐月详批，未生成的月份仍显示本站解读。",
      "Your reading is ready. Where a month is missing, the original chart reading is shown.",
    ),
    aiDone: t("十二个月的详批已排在下方。", "All twelve monthly readings are below."),
    why: t("这条曲线怎么算？", "How do the curves work?"),
    basis: t("这个月的盘面", "This month’s chart"),
    season: t("节气月柱", "Solar month pillars"),
    transit: t("月中行星", "Mid-month planets"),
    natal: t("出生太阳星座", "Natal Sun sign"),
    angles: t("与本命行星的相位", "Natal aspects"),
    none: t("无稳定结果", "Uncertain"),
    empty: t("无符合条件的相位", "No matches"),
    method: t(
      "按公历月看，节气交界用北京时间。按每段所占时间综合月干十神、流年十神和地支的合冲，流年十神的权重为月干的四分之一。日主不确定时不算十神。",
      "Months use the Gregorian calendar and Beijing time for solar terms. We weight each segment by duration and consider branch pairs and clashes. Annual Ten Gods count a quarter as much as monthly ones. Both drop out without a stable Day Master.",
    ),
    sky: t(
      "每月 15 日 12:00 UTC 取木星、土星的位置，和出生时的太阳、金星、火星比较五种主要相位，容许度 3°。未知时辰只比较星座，太阳跨座就跳过。",
      "On the 15th at 12:00 UTC we check Jupiter and Saturn against the natal Sun, Venus and Mars for five major aspects within 3°. With no birth time, only signs are compared and an uncertain Sun sign is skipped.",
    ),
    limits: t(
      "年运是按盘面所作的文化解读。哪里对不上，以你的亲身经历为准。请勿据此做投资决定。",
      "This is a cultural reading of your chart. Trust your memories where they differ. Please don’t use the chart for financial decisions.",
    ),
    beyond: t("翻到下一年 · 2027 手册", "Turn the page to 2027"),
  };
}
export type ReplayCopy = ReturnType<typeof replayCopy>;
