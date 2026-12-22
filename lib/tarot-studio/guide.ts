import "server-only";

import { tarotCards } from "@/lib/celestial/tarot-meanings";
import { toTraditional } from "@/lib/journal-locales";
import catalog from "@/lib/tarot-learning/catalog.json";
import type { TarotLearningId } from "@/lib/tarot-learning/paths";

export type StudioCard = {
  id: string;
  number: string;
  name: string;
  image: string;
  imageNote: string;
  symbols: string[];
  upright: string;
  reversed: string;
  love: string;
  work: string;
  reflection: string;
};

type Locale = "zh" | "zh-TW" | "en";
type Lens = Pick<StudioCard, "symbols" | "love" | "work" | "reflection">;

// The site catalog already contains the localized artwork notes and both readings.
// Only project the short keyword lists from content/tarot/{zh,en}/<id>.json here
// so a table request never needs to import 78 complete articles. The parity test
// checks these labels against all 234 originals, including the Traditional edition.
// The three prompts adapt each article’s practice to relationships, work and
// journaling. They are contemporary questions for either orientation.
const lenses: Record<TarotLearningId, { zh: Lens; en: Lens }> = {
  fool: {
    zh: {
      symbols: ["出发", "好奇", "未知"],
      love: "一次轻松的邀约，能不能给彼此留点临时改变计划的余地？",
      work: "这周能不能花一点时间，先试一次新点子？",
      reflection: "走到崖边时，我看到的是事实，还是自己的猜想？",
    },
    en: {
      symbols: ["Beginnings", "Curiosity", "The unknown"],
      love: "Could you suggest a low-key date with room to change plans?",
      work: "What small experiment would let you try the idea this week?",
      reflection: "At the cliff edge, what can I see and what am I guessing?",
    },
  },
  magician: {
    zh: {
      symbols: ["主动", "整合", "表达"],
      love: "与其等对方猜，能否把希望得到的回应说清楚？",
      work: "把手边的工具交给同事，还差哪一步说明？",
      reflection: "桌上的四件器物里，哪一件像我闲置的本领？",
    },
    en: {
      symbols: ["Initiative", "Coordination", "Expression"],
      love: "What response could you ask for instead of waiting for a hint to land?",
      work: "What instruction is missing if a colleague takes over your tools?",
      reflection: "Which object on the table reminds me of a skill I rarely use?",
    },
  },
  "high-priestess": {
    zh: {
      symbols: ["观察", "直觉", "保留"],
      love: "哪些事需要问清，哪些是对方可以保留的隐私？",
      work: "哪条尚未核实的消息会改变你的决定？",
      reflection: "卷轴还没展开，我能先让哪个问题悬着？",
    },
    en: {
      symbols: ["Observation", "Intuition", "Reserve"],
      love: "What do you need to ask about, and what can stay private?",
      work: "Which unverified detail would change your decision?",
      reflection: "Like the partly hidden scroll, what can I leave unread for now?",
    },
  },
  empress: {
    zh: {
      symbols: ["滋养", "创造", "丰盛"],
      love: "最近哪份照顾让彼此都感到轻松？",
      work: "想让创意成熟，还缺时间、材料，还是帮手？",
      reflection: "照料别人之余，什么也在滋养我？",
    },
    en: {
      symbols: ["Nurture", "Creativity", "Abundance"],
      love: "What kind of care has made life easier for both of you lately?",
      work: "Does your idea need more time, materials or another pair of hands?",
      reflection: "What replenishes me while I look after others?",
    },
  },
  emperor: {
    zh: {
      symbols: ["秩序", "责任", "边界"],
      love: "哪条共同约定能保护双方的个人空间？",
      work: "遇到例外时，谁有权决定，又由谁负责？",
      reflection: "我坚持的规矩还在保护谁？",
    },
    en: {
      symbols: ["Order", "Responsibility", "Boundaries"],
      love: "What agreement would protect personal space for both of you?",
      work: "Who can make an exception and take responsibility for it?",
      reflection: "Who still benefits from the rule I insist on?",
    },
  },
  hierophant: {
    zh: {
      symbols: ["传承", "学习", "共同规范"],
      love: "家里传下来的相处习惯，哪些适合你们？",
      work: "能否请前辈示范一次，再问哪一步不能省？",
      reflection: "我遵循的惯例，最初是为了解决什么？",
    },
    en: {
      symbols: ["Tradition", "Learning", "Shared standards"],
      love: "Which customs from your families suit you as a couple?",
      work: "Could a mentor show you the process and explain which step you can’t skip?",
      reflection: "What problem was the custom I follow meant to solve?",
    },
  },
  lovers: {
    zh: {
      symbols: ["吸引", "坦诚", "选择"],
      love: "哪些事已经说定，哪些只是你以为对方也愿意？",
      work: "选择其中一个机会，得放下哪些你看重的东西？",
      reflection: "这次选择最能体现我珍惜的哪种价值？",
    },
    en: {
      symbols: ["Attraction", "Openness", "Choice"],
      love: "What have you both agreed to, and what are you assuming?",
      work: "What would you have to give up to take each offer?",
      reflection: "Which value do I want this choice to reflect?",
    },
  },
  chariot: {
    zh: {
      symbols: ["方向", "协调", "推进"],
      love: "步调不同时，能否先定一个共同目的地？",
      work: "对照这周的目标，你可以从日程里划掉哪件事？",
      reflection: "哪两股力量正把我拉向不同方向？",
    },
    en: {
      symbols: ["Direction", "Coordination", "Progress"],
      love: "If your paces differ, can you agree on a destination first?",
      work: "Which task could you strike off this week’s schedule without losing ground?",
      reflection: "What pulls me in two directions right now?",
    },
  },
  strength: {
    zh: {
      symbols: ["勇气", "耐心", "自我调节"],
      love: "怎样温和而坚定地说出自己不能接受的事？",
      work: "遇到挑衅，能否先停一下再回应具体问题？",
      reflection: "上次差点发火时，我想保护什么？",
    },
    en: {
      symbols: ["Courage", "Patience", "Self-regulation"],
      love: "How could you set a firm limit in a gentle voice?",
      work: "When challenged, could you pause and respond only to the issue at hand?",
      reflection: "What was I trying to protect the last time I nearly lost my temper?",
    },
  },
  hermit: {
    zh: {
      symbols: ["独处", "探究", "指引"],
      love: "独处之前，能否告诉对方什么时候再联系？",
      work: "关掉消息二十分钟，你最想查清哪件事？",
      reflection: "走到灯光的边缘，我愿意向谁请教？",
    },
    en: {
      symbols: ["Solitude", "Inquiry", "Guidance"],
      love: "Before taking time alone, can you say when you’ll reconnect?",
      work: "What would you investigate with twenty minutes free of messages?",
      reflection: "When my lantern reaches its limit, whose guidance would I welcome?",
    },
  },
  wheel: {
    zh: {
      symbols: ["转折", "周期", "应变"],
      love: "反复出现的分歧，这次可以在哪一步换个回应？",
      work: "原计划的前提变了，哪条备用路线还能走？",
      reflection: "变化中，有哪一件小事仍由我决定？",
    },
    en: {
      symbols: ["Turning points", "Cycles", "Adaptability"],
      love: "Where in a familiar disagreement could you respond differently this time?",
      work: "If the original assumptions change, which backup plan still works?",
      reflection: "Amid this change, what small choice is still mine?",
    },
  },
  justice: {
    zh: {
      symbols: ["公平", "证据", "责任"],
      love: "把“你总是……”换成一件具体发生的事，会怎么说？",
      work: "同一套评判标准对每个人都适用吗？",
      reflection: "我做的决定带来了哪些需要我承担的后果？",
    },
    en: {
      symbols: ["Fairness", "Evidence", "Responsibility"],
      love: "How could you replace “you always” with one thing you observed?",
      work: "Are you applying the same criteria to everyone?",
      reflection: "Which consequences of my decision are mine to address?",
    },
  },
  "hanged-man": {
    zh: {
      symbols: ["暂停", "换位", "取舍"],
      love: "站在对方的位置，这段等待意味着什么？",
      work: "暂缓决定要等什么信息，何时再议？",
      reflection: "如果是初学者，我会怎样重提这个问题？",
    },
    en: {
      symbols: ["Pause", "Perspective", "Trade-offs"],
      love: "What might this wait feel like from your partner’s side?",
      work: "What information warrants a pause, and when will you revisit the decision?",
      reflection: "How would I frame this question as a beginner?",
    },
  },
  death: {
    zh: {
      symbols: ["结束", "转变", "告别"],
      love: "哪种旧的相处方式已经不再适合你们？",
      work: "一项工作结束后，还有什么交接没做完？",
      reflection: "告别这个阶段时，我想留下什么？",
    },
    en: {
      symbols: ["Endings", "Transformation", "Farewell"],
      love: "Which old way of relating have you outgrown together?",
      work: "What still needs handing over now that the project has ended?",
      reflection: "What do I want to keep as I say goodbye to this chapter?",
    },
  },
  temperance: {
    zh: {
      symbols: ["调和", "分寸", "整合"],
      love: "怎样分配相处和独处的时间，让双方都自在？",
      work: "试着固定回复消息的时段，能否兼顾协作与专注？",
      reflection: "哪种习惯只需微调分量，就能持续得更久？",
    },
    en: {
      symbols: ["Harmony", "Proportion", "Integration"],
      love: "What mix of time together and apart would suit you both?",
      work: "Could set times for replies protect both teamwork and focus?",
      reflection: "Which habit might last if I adjust its intensity a little?",
    },
  },
  devil: {
    zh: {
      symbols: ["欲望", "依赖", "代价"],
      love: "哪种看似亲密的习惯，让你越来越难说不？",
      work: "这份即时奖励要用多少休息时间来换？",
      reflection: "它现在给我什么，之后又拿走什么？",
    },
    en: {
      symbols: ["Desire", "Dependence", "Cost"],
      love: "Which habit feels intimate but makes it harder to say no?",
      work: "How much rest are you giving up for an immediate reward?",
      reflection: "What does this give me now, and what does it take away later?",
    },
  },
  tower: {
    zh: {
      symbols: ["突变", "暴露", "重建"],
      love: "意外发生后，你们原先的哪项共识需要重谈？",
      work: "新情况推翻了哪个假设？先稳住哪一环？",
      reflection: "原先的想法动摇后，我还可以依靠什么？",
    },
    en: {
      symbols: ["Disruption", "Exposure", "Rebuilding"],
      love: "After a surprise, which agreement needs a fresh conversation?",
      work: "Which assumption fell apart, and what needs stabilizing first?",
      reflection: "What can I still rely on now that an old belief has fallen away?",
    },
  },
  star: {
    zh: {
      symbols: ["希望", "滋养", "坦诚"],
      love: "什么样的小举动能让你重新安心地说真话？",
      work: "受挫后能向谁请教一条具体的改进建议？",
      reflection: "今天有什么微小的事让我愿意再试一次？",
    },
    en: {
      symbols: ["Hope", "Nourishment", "Honesty"],
      love: "What small gesture would make it feel safe to speak honestly again?",
      work: "After a setback, who could offer one specific suggestion for improvement?",
      reflection: "What small thing today makes me want to try again?",
    },
  },
  moon: {
    zh: {
      symbols: ["不确定", "想象", "辨认"],
      love: "对方没回消息，你替这段沉默填了什么故事？",
      work: "面对模糊的消息，谁能帮你核实原话？",
      reflection: "担忧里哪一部分是我亲眼见过的？",
    },
    en: {
      symbols: ["Uncertainty", "Imagination", "Discernment"],
      love: "What story are you telling yourself about an unanswered message?",
      work: "Who can confirm the original wording of an ambiguous update?",
      reflection: "Which part of this worry have I witnessed myself?",
    },
  },
  sun: {
    zh: {
      symbols: ["明朗", "活力", "喜悦"],
      love: "最近一起做什么事时，你们都笑出了声？",
      work: "怎样把看得见的进展分享给团队？",
      reflection: "今天什么让我开心？还有什么值得看清？",
    },
    en: {
      symbols: ["Clarity", "Vitality", "Joy"],
      love: "What small thing made you laugh together recently?",
      work: "How could you show the team the progress they’ve made?",
      reflection: "What delighted me today, and what still needs a closer look?",
    },
  },
  judgement: {
    zh: {
      symbols: ["觉醒", "回应", "更新"],
      love: "一次迟来的道歉，后面需要跟上什么行动？",
      work: "回看上个项目，哪种做法值得认真修正？",
      reflection: "哪件事我不愿再找借口了？第一步该怎么改？",
    },
    en: {
      symbols: ["Awakening", "Response", "Renewal"],
      love: "What action could follow an overdue apology?",
      work: "Looking back at the last project, which practice deserves a rethink?",
      reflection: "What am I ready to stop excusing, and how can I make amends?",
    },
  },
  world: {
    zh: {
      symbols: ["完成", "整合", "衔接"],
      love: "共同走完一段路后，想怎样纪念这段经历？",
      work: "成果交付后，还有谁需要收到收尾通知？",
      reflection: "这段经历里，我最想带走哪条经验？",
    },
    en: {
      symbols: ["Completion", "Integration", "Transition"],
      love: "How would you like to mark a milestone you reached together?",
      work: "Once the work is delivered, who still needs a closing note?",
      reflection: "What lesson from this chapter do I want to take into the next?",
    },
  },
  "ace-of-wands": {
    zh: {
      symbols: ["起念", "活力", "试做"],
      love: "最近哪件新鲜事让你很想约对方一起试试？",
      work: "给新点子二十分钟，能先做出什么？",
      reflection: "刚才的尝试里，哪一刻最让我来劲？",
    },
    en: {
      symbols: ["Spark", "Energy", "Experiment"],
      love: "What new experience would you love to invite someone to try?",
      work: "What could you make with a fresh idea and twenty minutes?",
      reflection: "Which moment in that first attempt gave me a burst of energy?",
    },
  },
  "two-of-wands": {
    zh: {
      symbols: ["选择", "视野", "筹划"],
      love: "两种未来安排中，各自最期待和最犹豫的是什么？",
      work: "比较两条发展路线，还缺哪条关键信息？",
      reflection: "手握地球仪时，我最想去哪个陌生的地方？",
    },
    en: {
      symbols: ["Choice", "Perspective", "Planning"],
      love: "What excites each of you about the two plans, and what gives you pause?",
      work: "What detail would help you choose between two career paths?",
      reflection: "With the world in my hand, which unfamiliar place draws my eye?",
    },
  },
  "three-of-wands": {
    zh: {
      symbols: ["展开", "反馈", "协作"],
      love: "发出邀请之后，愿意给对方多久考虑？",
      work: "提案送出后，期待谁在何时给出哪种反馈？",
      reflection: "等待回音时，还有什么可以先准备好？",
    },
    en: {
      symbols: ["Expansion", "Feedback", "Cooperation"],
      love: "After extending an invitation, how long can you give them to consider it?",
      work: "Who should respond to your proposal, by when, and with what feedback?",
      reflection: "What can I prepare while I wait for a reply?",
    },
  },
  "four-of-wands": {
    zh: {
      symbols: ["安定", "庆祝", "归属"],
      love: "怎样的小小庆祝能让彼此都有回家的感觉？",
      work: "阶段完成了，庆祝时最容易漏掉哪位帮手？",
      reflection: "在哪些人身边，我可以自在地做自己？",
    },
    en: {
      symbols: ["Stability", "Celebration", "Belonging"],
      love: "What small celebration would make you both feel at home?",
      work: "Who might be overlooked when the team celebrates this milestone?",
      reflection: "Whose company makes it easy to be myself?",
    },
  },
  "five-of-wands": {
    zh: {
      symbols: ["分歧", "竞争", "磨合"],
      love: "争执中，你们是否在解决两个不同的问题？",
      work: "能否让竞争的方案按同一标准各试一次？",
      reflection: "我坚持的方案背后，其实想满足什么需要？",
    },
    en: {
      symbols: ["Disagreement", "Competition", "Adjustment"],
      love: "In this argument, could you be trying to solve two different problems?",
      work: "Could competing proposals each get a trial under the same conditions?",
      reflection: "What need lies beneath the solution I keep defending?",
    },
  },
  "six-of-wands": {
    zh: {
      symbols: ["认可", "成果", "声誉"],
      love: "最近对方做的哪件事，值得你当面说一句谢谢？",
      work: "汇报成果时，如何说清自己的贡献，也提到帮忙的人？",
      reflection: "即使没人鼓掌，哪件事也值得我骄傲？",
    },
    en: {
      symbols: ["Recognition", "Achievement", "Reputation"],
      love: "What did your partner do recently that deserves a personal thank-you?",
      work: "How can you describe your contribution and credit those who helped?",
      reflection: "Which achievement would I be proud of even without applause?",
    },
  },
  "seven-of-wands": {
    zh: {
      symbols: ["立场", "边界", "应对"],
      love: "面对外界意见，你们想一起守住哪条边界？",
      work: "新要求来了，你能配合到哪一步，之后需要什么支持？",
      reflection: "我能否撤回一句为了讨好而许下的承诺？",
    },
    en: {
      symbols: ["Position", "Boundaries", "Response"],
      love: "Which boundary do you want to defend together against outside pressure?",
      work: "How far can you meet this new request before you need support?",
      reflection: "Can I revisit a promise I made just to please someone?",
    },
  },
  "eight-of-wands": {
    zh: {
      symbols: ["速度", "消息", "衔接"],
      love: "越聊越快时，哪句话值得停下来确认意思？",
      work: "加速之前，接手的人清楚交付标准吗？",
      reflection: "面对一连串消息，我真正需要马上回应哪条？",
    },
    en: {
      symbols: ["Speed", "Messages", "Coordination"],
      love: "In a rapid exchange, which line is worth pausing to clarify?",
      work: "Before you speed up, does the next person know what counts as done?",
      reflection: "Of all these messages, which one really needs a reply now?",
    },
  },
  "nine-of-wands": {
    zh: {
      symbols: ["坚持", "警觉", "恢复"],
      love: "过去的受伤，让你对眼前哪件小事格外警觉？",
      work: "再坚持一轮之前，先定好哪些信号意味着要暂停？",
      reflection: "目前的防备里，哪一项已经可以稍稍放松？",
    },
    en: {
      symbols: ["Persistence", "Vigilance", "Recovery"],
      love: "Which small incident puts you on guard because of an old hurt?",
      work: "Before another push, which warning signs should trigger a break?",
      reflection: "Where could I let my guard down just a little?",
    },
  },
  "ten-of-wands": {
    zh: {
      symbols: ["负荷", "责任", "分配"],
      love: "哪件一直由一人包办的家务可以重新分工？",
      work: "这周如果少接一项任务，会有什么实际影响？",
      reflection: "怀里这捆木杖中，哪一根原本就不该我扛？",
    },
    en: {
      symbols: ["Workload", "Responsibility", "Allocation"],
      love: "Which household task could you share instead of leaving it to one person?",
      work: "What would actually happen if you took on one less task this week?",
      reflection: "Which wand in this bundle was never mine to carry?",
    },
  },
  "page-of-wands": {
    zh: {
      symbols: ["探索", "学习", "表达"],
      love: "试着说出一个新奇的约会点子，听听对方怎么想。",
      work: "请同事复述你的创意，哪部分和原意有出入？",
      reflection: "最近有什么新芽刚刚勾起我的好奇心？",
    },
    en: {
      symbols: ["Exploration", "Learning", "Expression"],
      love: "Float an unusual date idea and listen to what catches their interest.",
      work: "When a colleague repeats your idea back, what comes out differently?",
      reflection: "What tiny sign of growth has caught my curiosity lately?",
    },
  },
  "knight-of-wands": {
    zh: {
      symbols: ["行动", "冒险", "节奏"],
      love: "临时起意的旅行，双方都喜欢这样的节奏吗？",
      work: "冲劲正足时，先定好投入上限和收尾办法了吗？",
      reflection: "热情退去之后，我还愿意做完哪部分？",
    },
    en: {
      symbols: ["Action", "Adventure", "Pace"],
      love: "Would a spontaneous trip suit both your rhythms?",
      work: "Before rushing in, can you cap your commitment and plan the finish?",
      reflection: "Which part will I still want to finish when the excitement fades?",
    },
  },
  "queen-of-wands": {
    zh: {
      symbols: ["自信", "温暖", "自主"],
      love: "表达喜欢的同时，能否也保留自己的兴趣和日程？",
      work: "怎样让新同事敢开口，又不替他们发言？",
      reflection: "不看别人的反应，我自己到底喜欢什么？",
    },
    en: {
      symbols: ["Confidence", "Warmth", "Autonomy"],
      love: "How can you show affection and still make time for your own interests?",
      work: "How could you welcome a new colleague’s voice without speaking for them?",
      reflection: "What do I genuinely enjoy before I check anyone else’s reaction?",
    },
  },
  "king-of-wands": {
    zh: {
      symbols: ["方向", "担当", "带领"],
      love: "提出共同计划时，你为对方留下了哪些决定权？",
      work: "你带领的团队知道什么情况下该调整方向吗？",
      reflection: "我希望别人跟我往前走，自己愿意承担什么责任？",
    },
    en: {
      symbols: ["Direction", "Responsibility", "Leadership"],
      love: "When you propose a shared plan, what does your partner get to decide?",
      work: "Does your team know what would make you change course?",
      reflection: "What responsibility will I take for the direction I ask others to follow?",
    },
  },
  "ace-of-cups": {
    zh: {
      symbols: ["敞开", "滋养", "情感萌芽"],
      love: "刚萌生的好感，想用怎样一句话轻轻表达？",
      work: "同事倾诉时，能否先问一句，你想听建议，还是想让我听你说？",
      reflection: "这次触动里，我感受到了什么，又确实发生了什么？",
    },
    en: {
      symbols: ["Openness", "Nourishment", "Emerging feelings"],
      love: "What gentle words might express a feeling that’s just beginning?",
      work: "Could you ask a colleague whether they want a listener or advice?",
      reflection: "What did I feel in that moment, and what actually happened?",
    },
  },
  "two-of-cups": {
    zh: {
      symbols: ["互惠", "相遇", "共识"],
      love: "关于下一次见面，双方明确答应了哪些细节？",
      work: "合作开头，双方各能提供什么，又需要什么？",
      reflection: "我期待的互相回应，自己也做到了吗？",
    },
    en: {
      symbols: ["Reciprocity", "Meeting", "Agreement"],
      love: "Which details of your next meeting have you both confirmed?",
      work: "At the start of this partnership, what can each side offer and ask for?",
      reflection: "Do I give the kind of response I hope to receive?",
    },
  },
  "three-of-cups": {
    zh: {
      symbols: ["庆祝", "友谊", "群体支持"],
      love: "哪些朋友让你们在一起时感到被支持？",
      work: "团队聚会的筹备工作落在谁身上？谁可以自在地缺席？",
      reflection: "有什么好消息，我想先跟朋友分享？",
    },
    en: {
      symbols: ["Celebration", "Friendship", "Group support"],
      love: "Which friends make the two of you feel supported?",
      work: "Who organizes the team gathering, and who can comfortably opt out?",
      reflection: "What good news would I like to share with a friend first?",
    },
  },
  "four-of-cups": {
    zh: {
      symbols: ["停顿", "倦怠", "重新留意"],
      love: "迟迟没答应邀约，是累了、没兴趣，还是想多了解一点？",
      work: "暂时搁置的机会，改变哪个条件会让你重新考虑？",
      reflection: "闷闷不乐时，我可能漏看了哪只递来的杯子？",
    },
    en: {
      symbols: ["Pause", "Weariness", "Renewed attention"],
      love: "Are you putting off a reply because you’re tired, uninterested or unsure of the details?",
      work: "What change would make you reconsider the offer you put on hold?",
      reflection: "When my mood dips, what offer of kindness might I miss?",
    },
  },
  "five-of-cups": {
    zh: {
      symbols: ["失落", "遗憾", "余留"],
      love: "面对遗憾，你希望对方怎样陪伴你？",
      work: "项目落空之后，哪些资料和联系仍值得保留？",
      reflection: "除了倒下的杯子，我身后还立着什么？",
    },
    en: {
      symbols: ["Loss", "Regret", "What remains"],
      love: "What kind of company would you welcome as you sit with disappointment?",
      work: "Which files and contacts are worth keeping from the project that fell through?",
      reflection: "Beyond the spilled cups, what is still standing behind me?",
    },
  },
  "six-of-cups": {
    zh: {
      symbols: ["回忆", "善意", "熟悉感"],
      love: "过去让你感到被在乎的小事，今天还适合重温吗？",
      work: "沿用熟悉的做法之前，先看看哪些条件变了。",
      reflection: "记忆里那份善意，当时具体是什么动作？",
    },
    en: {
      symbols: ["Memory", "Kindness", "Familiarity"],
      love: "Would an old gesture of affection still feel welcome today?",
      work: "Before reusing a familiar approach, check which conditions have changed.",
      reflection: "What did someone actually do in that memory of kindness?",
    },
  },
  "seven-of-cups": {
    zh: {
      symbols: ["想象", "诱惑", "筛选"],
      love: "你喜欢的是眼前这个人，还是想象中共同的生活？",
      work: "诱人的选项这么多，哪一项最经得起查证？",
      reflection: "七只杯子里，哪个画面让我最想编一个故事？",
    },
    en: {
      symbols: ["Imagination", "Temptation", "Selection"],
      love: "What draws you more, the person you know or the life you imagine together?",
      work: "Of these tempting options, which holds up best under scrutiny?",
      reflection: "Which of the seven visions makes me want to tell a story?",
    },
  },
  "eight-of-cups": {
    zh: {
      symbols: ["离开", "重新衡量", "寻找"],
      love: "拉开距离之前，还有哪件事值得坦诚谈一谈？",
      work: "如果再调整一次仍无改善，你会怎样减少投入？",
      reflection: "离开熟悉的环境，我希望找到什么？",
    },
    en: {
      symbols: ["Leaving", "Reassessment", "Searching"],
      love: "Before taking some distance, what still deserves an honest conversation?",
      work: "If one more adjustment changes little, how might you scale back?",
      reflection: "What do I hope to find beyond familiar surroundings?",
    },
  },
  "nine-of-cups": {
    zh: {
      symbols: ["满足", "享受", "自我认可"],
      love: "平时独自享受的乐趣，哪一种想和对方分享？",
      work: "哪项成果真正带来了当初期待的满足感？",
      reflection: "现在拥有的一切中，哪些已经让我心满意足？",
    },
    en: {
      symbols: ["Satisfaction", "Enjoyment", "Self-recognition"],
      love: "Which pleasure you usually enjoy alone would you like to share?",
      work: "Which achievement actually felt as satisfying as you hoped?",
      reflection: "What do I already have that feels like enough?",
    },
  },
  "ten-of-cups": {
    zh: {
      symbols: ["归属", "共享幸福", "共同生活"],
      love: "说起理想中的家，每个人都希望保留什么、改变什么？",
      work: "团队口中的“我们”，还漏听了谁的声音？",
      reflection: "幸福的图景里，我最想长期保留哪个日常片段？",
    },
    en: {
      symbols: ["Belonging", "Shared happiness", "Life together"],
      love: "In your idea of home, what would each person keep or change?",
      work: "When the team says “we”, whose voice might be missing?",
      reflection: "In my picture of happiness, which daily moment would I keep?",
    },
  },
  "page-of-cups": {
    zh: {
      symbols: ["好奇", "灵感", "初次表达"],
      love: "一句出乎意料的关心，你想怎样回应？",
      work: "意外冒出的灵感，能不能先画下来再讨论？",
      reflection: "看见杯里的鱼，我的第一反应是什么？",
    },
    en: {
      symbols: ["Curiosity", "Inspiration", "First expression"],
      love: "How would you like to respond to an unexpected sign of care?",
      work: "Could you sketch that surprising idea before discussing it?",
      reflection: "What is my first reaction to the fish in the cup?",
    },
  },
  "knight-of-cups": {
    zh: {
      symbols: ["邀请", "理想", "主动表达"],
      love: "浪漫的邀请里，给对方留了多少选择空间？",
      work: "为了兑现动人的提案，哪些具体工作由你承担？",
      reflection: "愿景里哪些承诺超出了我能做到的范围？",
    },
    en: {
      symbols: ["Invitation", "Ideals", "Active expression"],
      love: "How much choice does your romantic invitation leave the other person?",
      work: "What work will you personally do to deliver on a compelling pitch?",
      reflection: "Which promises in my vision go beyond what I can deliver?",
    },
  },
  "queen-of-cups": {
    zh: {
      symbols: ["体察", "关怀", "内在回应"],
      love: "你准备提供的照顾，是对方亲口提出的吗？",
      work: "支持同事时，哪些决定仍要留给他们自己做？",
      reflection: "听完别人的心事，我内心还回荡着什么？",
    },
    en: {
      symbols: ["Attunement", "Care", "Inner response"],
      love: "Is the care you’re about to offer something your partner asked for?",
      work: "As you support a colleague, which choices should stay in their hands?",
      reflection: "What stays with me after I listen to someone else’s troubles?",
    },
  },
  "king-of-cups": {
    zh: {
      symbols: ["情绪稳重", "公平", "责任"],
      love: "情绪起伏时，怎样既说出感受，也听完另一半的话？",
      work: "换成不熟的同事提出相同请求，你的判断会变吗？",
      reflection: "刚才的决定里，感受、事实和原则各占多少？",
    },
    en: {
      symbols: ["Emotional steadiness", "Fairness", "Responsibility"],
      love: "When emotions run high, how can you speak honestly and hear your partner out?",
      work: "Would the same request from a less familiar colleague change your judgment?",
      reflection: "How did feelings, facts and principles shape my last decision?",
    },
  },
  "ace-of-swords": {
    zh: {
      symbols: ["清晰", "决断", "分辨"],
      love: "能否用一句清楚的话，说出你希望彼此谈的核心问题？",
      work: "作决定前，先分清已知事实和据此作出的判断。",
      reflection: "什么新信息会让我改变主意？",
    },
    en: {
      symbols: ["Clarity", "Decision", "Discernment"],
      love: "Can you name in one sentence the issue you want to discuss together?",
      work: "Before deciding, separate what you know from what you infer.",
      reflection: "What new information would change my mind?",
    },
  },
  "two-of-swords": {
    zh: {
      symbols: ["僵持", "权衡", "暂缓"],
      love: "暂时休战后，还有哪些分歧需要找时间再谈？",
      work: "两种方案僵持不下时，能先推进哪项共识？",
      reflection: "蒙住双眼时，我暂时不想面对什么？",
    },
    en: {
      symbols: ["Stalemate", "Weighing options", "A pause"],
      love: "After a truce, which differences still need time to be heard?",
      work: "While two plans are deadlocked, what agreed step could go ahead?",
      reflection: "Behind the blindfold, what am I reluctant to face?",
    },
  },
  "three-of-swords": {
    zh: {
      symbols: ["失望", "分离", "承认"],
      love: "说出受伤的感受时，能否暂时放下对动机的猜测？",
      work: "听到令人失望的反馈后，你的哪份期待落空了？",
      reflection: "承认难过之后，我现在最需要什么？",
    },
    en: {
      symbols: ["Disappointment", "Separation", "Acknowledgment"],
      love: "Can you describe the hurt without guessing at the other person’s motives?",
      work: "Which hope did this disappointing feedback put to rest?",
      reflection: "Now that I’ve acknowledged the hurt, what do I need?",
    },
  },
  "four-of-swords": {
    zh: {
      symbols: ["休整", "退后", "静观"],
      love: "暂停争论休息一下，什么时候回来接着谈？",
      work: "留出一段不被打扰的时间，临时事务可以交给谁？",
      reflection: "减少哪种干扰，最能让我找回专注？",
    },
    en: {
      symbols: ["Rest", "Stepping back", "Quiet observation"],
      love: "When would you like to return to this conversation after a rest?",
      work: "Who could cover interruptions during a protected break?",
      reflection: "Which distraction could I reduce to help my attention return?",
    },
  },
  "five-of-swords": {
    zh: {
      symbols: ["争胜", "代价", "撤离"],
      love: "赢下这次争论，可能要付出怎样的关系代价？",
      work: "准备发送的回复中，有哪句话只会让人难堪？",
      reflection: "这场较量继续下去，还能达成我最初的目的吗？",
    },
    en: {
      symbols: ["Winning", "Cost", "Withdrawal"],
      love: "What might winning this argument cost your relationship?",
      work: "Which sentence in your draft reply would only embarrass someone?",
      reflection: "Can continuing this contest still achieve my original aim?",
    },
  },
  "six-of-swords": {
    zh: {
      symbols: ["过渡", "同行", "缓行"],
      love: "共同经历变化时，你们各自带着哪些未解的心事？",
      work: "过渡到新岗位，下一次交接最需要谁到场？",
      reflection: "驶向下一站时，我希望谁能同船？",
    },
    en: {
      symbols: ["Transition", "Companionship", "Steady movement"],
      love: "As you move through change together, what worries is each of you carrying?",
      work: "Whose presence would help most at the next handover into your new role?",
      reflection: "Who would I welcome in my boat on the way to the next shore?",
    },
  },
  "seven-of-swords": {
    zh: {
      symbols: ["策略", "隐瞒", "取舍"],
      love: "哪些信息关系到双方的选择，需要主动说明？",
      work: "这个捷径若要公开解释，你最想跳过哪一步？",
      reflection: "为求方便，我省略了谁的意见？",
    },
    en: {
      symbols: ["Strategy", "Concealment", "Trade-offs"],
      love: "What information affects both your choices and needs to be shared?",
      work: "If you had to explain this shortcut openly, which step would you want to skip?",
      reflection: "Whose input have I set aside for convenience?",
    },
  },
  "eight-of-swords": {
    zh: {
      symbols: ["限制", "受困", "辨路"],
      love: "“我不能开口”背后，是现实阻碍，还是对回应的担心？",
      work: "卡住你的限制中，哪些有明确规定，哪些仍可商量？",
      reflection: "剑与剑之间，我能看见哪一道小缝隙？",
    },
    en: {
      symbols: ["Restriction", "Feeling trapped", "Finding a route"],
      love: "What makes speaking up difficult, an actual barrier or fear of the response?",
      work: "Which constraints are written rules, and which are still negotiable?",
      reflection: "What small opening can I see between the swords?",
    },
  },
  "nine-of-swords": {
    zh: {
      symbols: ["忧虑", "反刍", "求助"],
      love: "反复猜想的那件事，能否选个合适的时间直接问？",
      work: "下次能核实进展是什么时候？今晚哪些事可以先放下？",
      reflection: "哪句担心在脑海里打转？我可以找谁聊聊？",
    },
    en: {
      symbols: ["Worry", "Rumination", "Seeking support"],
      love: "Could you find a good moment to ask about the worry you keep replaying?",
      work: "When can you verify progress next, and what can wait until then?",
      reflection: "What worry keeps looping in my mind, and who could I talk to?",
    },
  },
  "ten-of-swords": {
    zh: {
      symbols: ["终点", "耗尽", "收尾"],
      love: "哪一种让彼此疲惫的争执方式可以到此为止？",
      work: "停止一项耗尽精力的工作前，最后需要归档什么？",
      reflection: "走到这一步，哪些能力和经验仍在我手里？",
    },
    en: {
      symbols: ["An ending", "Exhaustion", "Closure"],
      love: "Which exhausting way of arguing could you both retire?",
      work: "What needs archiving as you close a draining project?",
      reflection: "At this ending, which skills and experiences are still mine?",
    },
  },
  "page-of-swords": {
    zh: {
      symbols: ["好奇", "警觉", "查证"],
      love: "听见关于对方的传言，哪些部分值得直接核实？",
      work: "转发消息之前，能否回到原文读一遍上下文？",
      reflection: "我能分清亲见、转述和猜想吗？",
    },
    en: {
      symbols: ["Curiosity", "Alertness", "Verification"],
      love: "If you hear a rumor about your partner, what is worth checking directly?",
      work: "Before forwarding the news, can you reread the original in context?",
      reflection: "Can I tell firsthand knowledge from hearsay and speculation?",
    },
  },
  "knight-of-swords": {
    zh: {
      symbols: ["迅速", "直进", "校正"],
      love: "急着解释时，能给对方留出把话说完的时间吗？",
      work: "马上行动之前，哪两项事实必须确认？",
      reflection: "一路向前时，出现什么信号我会停下来校正？",
    },
    en: {
      symbols: ["Speed", "Direct action", "Course correction"],
      love: "In your hurry to explain, could you give the other person time to finish?",
      work: "Which two facts must you confirm before acting at speed?",
      reflection: "What signal would make me pause and correct course mid-charge?",
    },
  },
  "queen-of-swords": {
    zh: {
      symbols: ["明辨", "边界", "坦诚"],
      love: "怎样把指责改成清楚的边界和具体请求？",
      work: "婉拒额外工作时，能否说清再合作需要的条件？",
      reflection: "我想说的那句重话，删掉评价后还剩什么？",
    },
    en: {
      symbols: ["Discernment", "Boundaries", "Candour"],
      love: "Can you turn a criticism into a clear boundary and a specific request?",
      work: "When declining extra work, can you explain what would make it possible later?",
      reflection: "If I remove the judgment from my sharp words, what remains?",
    },
  },
  "king-of-swords": {
    zh: {
      symbols: ["判断", "标准", "责任"],
      love: "作出影响双方的决定前，彼此都能补充依据吗？",
      work: "评审结论依据哪些标准，又允许谁提出异议？",
      reflection: "我作出的判断，在哪种情况下值得重审？",
    },
    en: {
      symbols: ["Judgment", "Standards", "Responsibility"],
      love: "Can you both add relevant facts before a decision that affects you together?",
      work: "Which standards guided this review, and who can challenge the result?",
      reflection: "Under what conditions should I revisit my judgment?",
    },
  },
  "ace-of-pentacles": {
    zh: {
      symbols: ["机会", "资源", "落地"],
      love: "一个许久没兑现的约定，能先定下时间和地点吗？",
      work: "手边哪项闲置资源能让新项目真正起步？",
      reflection: "把机会握在手里后，我还缺什么才能行动？",
    },
    en: {
      symbols: ["Opportunity", "Resources", "Putting into practice"],
      love: "Could you set a time and place for a plan you keep putting off?",
      work: "Which unused resource could get your new project off the ground?",
      reflection: "With this opportunity in hand, what else do I need to act?",
    },
  },
  "two-of-pentacles": {
    zh: {
      symbols: ["调度", "弹性", "负荷"],
      love: "两个人都忙时，怎样安排见面还能保留一点轻松？",
      work: "任务来回切换，哪项期限最需要重新协商？",
      reflection: "同时兼顾几件事时，我是在享受节奏还是勉强支撑？",
    },
    en: {
      symbols: ["Coordination", "Flexibility", "Workload"],
      love: "How could you keep dates fun when both schedules are full?",
      work: "As you juggle tasks, which deadline most needs renegotiating?",
      reflection: "Am I enjoying this rhythm or struggling to keep everything in the air?",
    },
  },
  "three-of-pentacles": {
    zh: {
      symbols: ["技艺", "协作", "标准"],
      love: "一起完成一件家里的事，各自的长处怎么搭配？",
      work: "交接标准够清楚吗？接手的人能直接用上成果吗？",
      reflection: "作品还在打磨时，我最需要谁的专业意见？",
    },
    en: {
      symbols: ["Craft", "Collaboration", "Standards"],
      love: "How could your different strengths fit together on a home project?",
      work: "Can the next person use your work as delivered, or do they need clearer criteria?",
      reflection: "Whose expertise would help me refine this work in progress?",
    },
  },
  "four-of-pentacles": {
    zh: {
      symbols: ["守成", "边界", "紧握"],
      love: "什么想留给自己，什么可以安心分享给对方？",
      work: "总由你一个人把关的步骤，在哪些条件下可以放手？",
      reflection: "我紧紧握住的东西，给了我怎样的安全感？",
    },
    en: {
      symbols: ["Preservation", "Boundaries", "Holding tight"],
      love: "What would you like to keep private, and what feels safe to share?",
      work: "Under what conditions could someone else take over a check only you perform?",
      reflection: "What sense of security do I get from holding on so tightly?",
    },
  },
  "five-of-pentacles": {
    zh: {
      symbols: ["匮乏", "排斥", "支援"],
      love: "感觉被冷落时，你最希望对方提供怎样的陪伴？",
      work: "资源不足时，能否提出一项有明确期限的支援请求？",
      reflection: "眼下最缺什么？我可以先敲哪扇门？",
    },
    en: {
      symbols: ["Lack", "Exclusion", "Support"],
      love: "When you feel left out, what kind of company would you welcome most?",
      work: "If resources are short, could you request specific help for a set period?",
      reflection: "What am I missing most, and whose door could I knock on first?",
    },
  },
  "six-of-pentacles": {
    zh: {
      symbols: ["给予", "接受", "分配"],
      love: "一方提供帮助时，彼此对回报的期待一致吗？",
      work: "分配有限的时间和人手时，谁有发言权？",
      reflection: "接受这份帮助后，我仍能自己决定什么？",
    },
    en: {
      symbols: ["Giving", "Receiving", "Distribution"],
      love: "When one of you offers help, do you agree on what’s expected in return?",
      work: "Who has a say in how limited time and staff are allocated?",
      reflection: "After accepting this help, what choices are still mine?",
    },
  },
  "seven-of-pentacles": {
    zh: {
      symbols: ["投入", "评估", "耐心"],
      love: "花心思改善相处之后，有哪些细微变化值得留意？",
      work: "成果看得见了，还差什么才达到交付标准？",
      reflection: "下次回头看时，我要凭什么判断是否值得继续投入？",
    },
    en: {
      symbols: ["Investment of effort", "Assessment", "Patience"],
      love: "What small changes can you see after working on how you relate?",
      work: "The results are visible, but what still needs doing before delivery?",
      reflection: "At my next check-in, how will I decide whether to keep investing effort?",
    },
  },
  "eight-of-pentacles": {
    zh: {
      symbols: ["练习", "工艺", "专注"],
      love: "想练习更认真地倾听，下次谈话可以只改哪一点？",
      work: "保留第一份样品，只改一个细节再比较，差别在哪？",
      reflection: "今天我愿意专心重复哪个小动作？",
    },
    en: {
      symbols: ["Practice", "Craft", "Focus"],
      love: "What one change could help you listen more closely next time?",
      work: "Keep the first sample, change one detail and compare the two. What improved?",
      reflection: "Which small movement am I willing to practice with care today?",
    },
  },
  "nine-of-pentacles": {
    zh: {
      symbols: ["自持", "成果", "品味"],
      love: "关系再亲近，你仍想保留哪段属于自己的时间？",
      work: "辛苦换来的工作条件，你有机会好好享用吗？",
      reflection: "如果不再追求升级，现在的花园要怎样照料？",
    },
    en: {
      symbols: ["Self-possession", "Achievement", "Taste"],
      love: "Even in a close relationship, which hours would you keep for yourself?",
      work: "Do you get to enjoy the working conditions you worked so hard to create?",
      reflection: "If I stopped trying to improve my garden, what care would it still need?",
    },
  },
  "ten-of-pentacles": {
    zh: {
      symbols: ["延续", "共同体", "传承"],
      love: "希望多年以后，家里还保留怎样的共同习惯？",
      work: "只有你熟悉的流程，换个人照着记录能做完吗？",
      reflection: "我想把哪些实用的经验传给后来的人？",
    },
    en: {
      symbols: ["Continuity", "Community", "Legacy"],
      love: "Which shared ritual would you like your household to keep years from now?",
      work: "Could someone else follow your notes to complete a task only you know?",
      reflection: "What practical knowledge would I like to pass on?",
    },
  },
  "page-of-pentacles": {
    zh: {
      symbols: ["求知", "专注", "起步"],
      love: "对方在意的一件小事，你愿意从哪里开始了解？",
      work: "今天学到的内容里，明天最想弄懂哪个细节？",
      reflection: "这次尝试让我发现自己还不懂什么？",
    },
    en: {
      symbols: ["Learning", "Attention", "Beginning"],
      love: "How might you start learning about a small thing your partner cares about?",
      work: "Of all you studied today, which detail will you tackle first tomorrow?",
      reflection: "What did this attempt reveal about what I still don’t understand?",
    },
  },
  "knight-of-pentacles": {
    zh: {
      symbols: ["可靠", "责任", "节律"],
      love: "再忙也能兑现的一个小承诺是什么？",
      work: "长期任务在忙碌时的最低可行进度是多少？",
      reflection: "哪些每日习惯真的有用，哪些只是在走过场？",
    },
    en: {
      symbols: ["Reliability", "Responsibility", "Rhythm"],
      love: "What small promise could you keep even on a packed day?",
      work: "What pace could you sustain on a long project during your busiest week?",
      reflection: "Which daily habits still help me, and where am I just going through the motions?",
    },
  },
  "queen-of-pentacles": {
    zh: {
      symbols: ["照料", "舒适", "安顿"],
      love: "问问对方，家里改动哪一个小地方会让生活更舒服？",
      work: "工作环境中，怎样的小调整可以减少每天的麻烦？",
      reflection: "忙着安顿别人时，我还能做什么让自己舒服一点？",
    },
    en: {
      symbols: ["Care", "Comfort", "A secure base"],
      love: "Ask your partner which small change at home would make life more comfortable.",
      work: "What small change to your workspace could ease a daily frustration?",
      reflection: "What comfort do I need before I make everyone else comfortable?",
    },
  },
  "king-of-pentacles": {
    zh: {
      symbols: ["经营", "责任", "稳健"],
      love: "长远的共同计划里，谁负责照管日常资源？",
      work: "维持这项成果，长期需要哪些人手和维护成本？",
      reflection: "在哪些事上我经验丰富，又在哪些事上仍是新手？",
    },
    en: {
      symbols: ["Stewardship", "Responsibility", "Steadiness"],
      love: "Who will look after everyday resources as you build a future together?",
      work: "What staffing and upkeep will this result need over time?",
      reflection: "Where am I experienced, and where am I still a beginner?",
    },
  },
};

// Imported by the route's Server Component. Only the requested language crosses
// the RSC boundary. Client modules should import StudioCard as a type only.
export async function getStudioGuide(locale: Locale): Promise<StudioCard[]> {
  const articles = new Map(catalog[locale].map((entry) => [entry.cardId, entry]));
  const localize = (value: string) =>
    locale !== "zh-TW"
      ? value
      : toTraditional(value)
          .replaceAll("這周", "這週")
          .replaceAll("計劃", "計畫")
          .replaceAll("信息", "資訊")
          .replaceAll("項目", "專案")
          .replaceAll("“", "「")
          .replaceAll("”", "」");
  return tarotCards(locale).map((card) => {
    const article = articles.get(card.id);
    const lens = lenses[card.id as TarotLearningId]?.[locale === "en" ? "en" : "zh"];
    if (!article || !lens) throw new Error(`Missing studio guide for ${locale}/${card.id}`);

    return {
      id: card.id,
      number: card.number,
      name: article.nameLocalized,
      image: card.image,
      imageNote: article.hook,
      symbols: lens.symbols.map(localize),
      upright: article.quickTake.upright,
      reversed: article.quickTake.reversed,
      love: localize(lens.love),
      work: localize(lens.work),
      reflection: localize(lens.reflection),
    };
  });
}
