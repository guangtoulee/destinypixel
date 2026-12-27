import { toTraditional } from "@/lib/journal-locales";
import type { ReplayLocale } from "./paths";

export function replayCopy(locale: ReplayLocale) {
  const t = (cn: string, en: string) => (locale === "en" ? en : locale === "zh" ? cn : toTraditional(cn));
  return {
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
    heading: t("这一年，你过得好吗？", "How was your year?"),
    intro: t(
      "哪几个月手头有点紧，哪一天终于松了口气？也许你还记得，有人正好在那天给你打了个电话。",
      "When did money feel tight? When could you finally breathe a little easier? Maybe you still remember who called that day.",
    ),
    lead: t(
      "用八字和星盘，陪你从一月慢慢翻到十二月。",
      "Look back through twelve months with BaZi and your birth chart.",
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
      "在此设备排盘。搜索城市时只查询地名。生成 AI 手记由你选择。",
      "Charts stay on this device. City search uses the place name. AI notes are optional.",
    ),
    limited: t(
      "不补出生时辰。只用全天能确定的干支与星座，不算时柱和精确相位。",
      "Only stable pillars and signs are used. No assumed birth hour, hour pillar or exact aspects.",
    ),
    full: t("按出生地当时的时区排盘。", "Using the local time zone at birth."),
    new: t("重新排盘", "Start over"),
    plot: t("这一年的起落", "The shape of your year"),
    axes: [t("财运", "Money"), t("事业", "Work"), t("感情", "Love")],
    ends: [
      [t("偏紧", "Tighter"), t("平常", "Steady"), t("宽裕", "Easier")],
      [t("费力", "Effort"), t("平稳", "Steady"), t("顺手", "Flow")],
      [t("疏远", "Distance"), t("平常", "Steady"), t("亲近", "Closer")],
    ],
    help: t(
      "点选月份，看当时的财运、工作和感情。曲线高低只表示盘面中相对的松紧，不代表实际收入、收益或概率。",
      "Choose a month to explore all three themes. Height reflects relative ease in this reading, never income, returns or odds.",
    ),
    peak: t("相对舒展", "Most ease"),
    dip: t("相对吃力", "Most strain"),
    up: t("回升明显", "Biggest rise"),
    down: t("回落明显", "Biggest dip"),
    flat: t(
      "这一项各月差别不大，挑个你记得的月份看看吧。",
      "There’s little variation here. Pick a month that stands out in your memory.",
    ),
    months: Array.from({ length: 12 }, (_, i) =>
      t(i + 1 + "月", ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i]),
    ),
    names: Array.from({ length: 12 }, (_, i) =>
      t(
        "2026 年 " + (i + 1) + " 月",
        new Date(Date.UTC(2026, i, 1)).toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }),
      ),
    ),
    back: t("上个月", "Previous month"),
    next: t("下个月", "Next month"),
    notes: t("写给这一个月", "A note for the month"),
    ask: t("还记得那个月吗？", "Does this sound like that month?"),
    answers: [t("很像", "A lot"), t("有点像", "A little"), t("不像", "No"), t("记不清", "Unsure")],
    read: t("已对照", "Reviewed"),
    memory: t("选择只留在这次浏览里，不参与生成。", "Your answers stay on this page and never shape the reading."),
    ai: t("请 DeepSeek 写十二封月笺", "Ask DeepSeek for twelve notes"),
    aiHelp: t(
      "只发送语言和每月的松紧、转折标签。生日、出生地和反馈都不发送。",
      "Only your language and monthly theme labels are sent. No birth details or answers.",
    ),
    aiWait: t("正在写十二个月的回忆…", "Writing your twelve notes…"),
    aiFailed: t(
      "月笺暂时没写完。曲线和每月解读都还在，可以稍后再试。",
      "The notes couldn’t be completed. You can still browse each reading and try later.",
    ),
    aiPartial: t(
      "有些月份没生成合适的月笺，保留了原来的解读。",
      "Some notes didn’t fit. The original readings are still here for those months.",
    ),
    aiDone: t("十二封月笺已写好，切换月份就能读。", "Twelve notes are ready. Choose a month to read one."),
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
      "三条曲线的权重和文字是本站的文化解读，月笺由 AI 另写。哪一段和你记得的不一样，以你的经历为准。请勿据此做投资决定。",
      "These weights and interpretations are our own cultural reading. AI writes the optional notes. Trust your memories where they differ. Please don’t use the chart for financial decisions.",
    ),
    beyond: t("翻到下一年 · 2027 手册", "Turn the page to 2027"),
    further: [
      [
        t(
          "月底再回想，有哪一笔钱花得比自己预计的多？又有哪一笔，直到今天还觉得挺值？",
          "What cost more than you expected? What still feels worth every penny?",
        ),
        t(
          "有没有一顿饭，结账的时候你和对方都抢着买单？也可能那一回，你特别感谢有人请客。",
          "Did you both reach for a dinner bill, or were you quietly grateful someone else picked it up?",
        ),
        t(
          "那阵子，你对一笔钱最深的印象，是它什么时候到账，还是后来用在了哪儿？",
          "What stays with you about one payment, the day it arrived or where it went?",
        ),
        t(
          "如果翻出那个月的购物记录，哪样东西买的时候犹豫，后来却天天都在用？",
          "What did you hesitate to buy and then end up using every day?",
        ),
        t(
          "有一笔原本给自己留的钱，最后花在了家人或朋友身上吗？",
          "Did any money you had set aside for yourself end up going toward someone you love?",
        ),
        t(
          "再看那个月的开销，日常里哪样东西悄悄变贵了，你是从什么时候开始留意的？",
          "Was there an everyday item whose price you found yourself noticing more often?",
        ),
        t(
          "当时想给自己添的那件东西，后来买了吗？想起来，等的那段日子也挺有意思。",
          "Did you ever get the thing you had your eye on? What do you remember about the wait?",
        ),
        t(
          "那个月有没有人跟你谈起钱？如果还记得那次聊天，你们俩最后是怎么说定的？",
          "Did you talk money with anyone that month? What, if anything, did you settle on?",
        ),
        t(
          "如果只留下一张收据，哪一张最能让你想起那时的生活？",
          "If you could keep just one receipt to remember that month by, which would you choose?",
        ),
      ],
      [
        t(
          "还记得有哪天一抬头，才发现已经到了吃饭的点吗？当时在忙什么？",
          "Was there a day you looked up and it was already lunchtime? What had your attention?",
        ),
        t(
          "那个时候，有谁随口说的一句话，你后来做事时常常想起？",
          "Whose passing remark kept coming back to you as you worked?",
        ),
        t(
          "哪件事情，月初列在计划里，后来却让另一件事挤到了后面？",
          "What got nudged down the list when something else came along?",
        ),
        t(
          "那阵子，你是自己做事更顺手，还是和人商量着来更轻松？",
          "Did it feel easier to work alone or to talk things through together?",
        ),
        t(
          "有没有哪件小事，别人没怎么留意，你却知道花了多少工夫？",
          "What took more care than anyone looking at the result would guess?",
        ),
        t(
          "那个月，早上醒来最先想起的待办，和睡前惦记的是同一件吗？",
          "Was the first task on your mind in the morning still there at bedtime?",
        ),
        t(
          "还记得那个月哪天收工最早吗？多出来的时间，你拿去做什么了？",
          "What did you do with the time on the day you finished earliest?",
        ),
        t(
          "如果翻一翻那几周的日历，哪一次碰面后来影响了你的安排？",
          "Was there a meeting that changed the shape of the next few weeks?",
        ),
        t(
          "那会儿手上的事，如今哪一件已经可以划掉了？",
          "Which thing on your plate then can you finally cross off now?",
        ),
      ],
      [
        t(
          "那个月的通话记录里，最长的那通电话，你还记得聊了些什么吗？",
          "What did you talk about on your longest call that month?",
        ),
        t(
          "那时走在路上看见好玩的东西，你会拍下来发给谁？",
          "Who got the photos of funny things you spotted on your way home?",
        ),
        t(
          "有没有一个人，你们很久没联系了，却突然在那阵子又说上了话？",
          "Did you hear from someone after a long silence?",
        ),
        t(
          "想想你当时常去的地方，有没有哪一处，总让你连带着想起一个人？",
          "Which familiar place brings someone to mind when you think of that month?",
        ),
        t(
          "如果那个月有一天让你觉得特别累，你最想听见谁的声音？",
          "On a long day that month, whose voice would you have liked to hear?",
        ),
        t(
          "那阵子有没有一顿饭，菜都记不清了，有句话却记到了现在？",
          "Is there a conversation you remember better than the meal you shared?",
        ),
        t(
          "当时心里那件小事，后来跟想说的人说了吗？",
          "Did you ever tell the person you had in mind what was on your mind?",
        ),
        t("那个月，谁还记得你早就忘了的一件小事？", "Who remembered a small detail you had forgotten yourself?"),
        t(
          "如果再回到那个月的一个周末，你还想和谁一起过？",
          "If you could revisit one weekend that month, who would you spend it with?",
        ),
      ],
    ],
    prompts: [
      [
        [
          t(
            "还记得那阵子，钱够不够周转？有时让人发愁的，就是该进账的日子比交费的日子晚了几天。",
            "Did the timing of bills and pay leave you counting days? Sometimes the gap is only a few days long.",
          ),
          t(
            "那个月，什么东西你每周都买，连价格都记得？",
            "What did you buy often enough that you still remember the price?",
          ),
          t(
            "有没有一天，看完账户里的余额，你觉得这个月可以稍微松一口气了？",
            "Was there a day when you checked your balance and felt a little relief?",
          ),
        ],
        [
          t(
            "那阵子，收入是不是有点赶不上开销？几笔钱赶在一起要付的时候，有没有哪件想买的东西，你想了想又放了回去？",
            "Did expenses seem a step ahead of your pay? When several bills came close together, was there something you quietly put back on the shelf?",
          ),
          t(
            "翻到这个月的账单，最先想起哪一笔？也许只是一顿平常的饭，直到现在还记得对面坐着谁。",
            "Which small expense brings you right back? It might be a perfectly ordinary meal and the person across the table.",
          ),
          t(
            "手头有没有宽松一点？想想那时，有没有一笔钱，轮到自己花的时候，终于不用掂量那么久了？",
            "Was there a little more to spare? Think of something you could finally get for yourself without doing the sums twice.",
          ),
        ],
        [
          t(
            "那个月有没有过这样的几天，明明和平时挣得差不多，钱却格外不禁花？回头看，最让你惦记的是哪笔开销？",
            "Were there days when the usual amount of money didn’t stretch quite as far? Which expense stayed on your mind?",
          ),
          t(
            "如果把那个月的日常开销排一排，有没有一笔花得不多，却让你念叨了很久？",
            "Which little purchase did you keep talking about long after you paid for it?",
          ),
          t(
            "那个月有没有一笔盼了好久的钱，终于有了着落？又或者，原先担心的一项开销，临到头并没有那么多？",
            "Did a payment you’d been waiting for come through, or did something turn out to cost less than you’d put aside?",
          ),
        ],
      ],
      [
        [
          t(
            "有没有人问你最近忙什么，你想了半天都不知道从哪件说起？",
            "If someone asked what was keeping you busy, was it hard to know where to start?",
          ),
          t("再想起那个时候，你常跟谁一起吃午饭？", "Who did you usually eat lunch with back then?"),
          t("有没有一次，你比预计早了不少把事情做完了？", "Did you finish something with time to spare?"),
        ],
        [
          t(
            "有没有一件事改了好几回，还是得等一句准话？",
            "Did a piece of work keep coming back for changes while you waited for a clear answer?",
          ),
          t("哪件原本生疏的事，到那时已经能顺手做完了？", "What could you do almost by heart by then?"),
          t(
            "那阵子，有没有人主动把重要的事托付给你？",
            "Was there a moment when someone trusted you with a little more responsibility?",
          ),
        ],
        [
          t("那几天忙完回家，有没有哪件没做完的事还惦记着？", "Which unfinished task followed you into the evening?"),
          t("有没有谁和你搭把手，分走了一点琐事？", "Who helped take care of the small jobs?"),
          t(
            "有没有哪次聊完天，一个卡了很久的地方忽然就想通了？",
            "Did an ordinary conversation unlock a problem you’d been sitting with?",
          ),
        ],
      ],
      [
        [
          t("想见的人，那个月是不是总和你凑不到一起？", "Was it hard to find a time when you were both free?"),
          t("翻翻那个月的照片，谁出现的次数最多？", "Who turns up most often in your photos from that month?"),
          t(
            "还记得哪一次，明明都要道别了，两个人又站在门口聊了半天？",
            "Did a goodbye turn into a long conversation at the door?",
          ),
        ],
        [
          t("有没有一条消息，打了又删，到最后也没发出去？", "Was there a message you typed and erased?"),
          t("那阵子，最常跟你聊些家长里短的是谁？", "Who did you share the everyday details with?"),
          t(
            "有没有一个人，你遇到件小事也想第一个讲给对方听？",
            "Who did you want to tell first, even about the little things?",
          ),
        ],
        [
          t(
            "有过坐得很近，心里的话却不太好开口的时候吗？",
            "Did you ever sit close to someone and still find it hard to speak?",
          ),
          t("哪一次很平常的见面，现在还记得？", "Which ordinary visit do you still remember?"),
          t(
            "有没有人记得你随口说过的喜好，让你偷偷高兴了半天？",
            "Did someone remember a small thing you liked and quietly make your day?",
          ),
        ],
      ],
    ],
  };
}
export type ReplayCopy = ReturnType<typeof replayCopy>;
