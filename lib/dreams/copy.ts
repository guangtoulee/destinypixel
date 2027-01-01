import "server-only";
import type { DreamCategory, DreamLocale, DreamSlug } from "./types";
import { simplify } from "./simplify";

const en = {
  title: "Dream Dictionary & Chinese Dream Meanings | DestinyPixel",
  description:
    "Look up a dream symbol, compare scenes from Chinese classics and explore how you felt. Ask a personal question with one free AI reading, no sign-up needed.",
  home: "Home",
  byline: "DestinyPixel Editorial Team",
  updated: "Updated",
  faq: "Frequently asked questions",
  tradition: "Through a Chinese lens",
  modern: "What stayed with you?",
  scenes: "Which scene feels familiar?",
  source: "Read the original in Chinese",
  elements: "Five Elements",
  notes: "Our method",
  related: "Related dreams",
  next: "Another way to reflect",
  onPage: "In this guide",
  back: "Start with this dream in the dictionary",
  method:
    "We link to the original passage behind each cultural reference. The Five Elements connection, possible readings and questions are our editorial interpretations.",
  disclaimer:
    "For cultural exploration and personal reflection. Dreams cannot predict the future or diagnose a condition. If a dream keeps troubling you or disrupts your sleep, consider speaking with a qualified professional.",
  faqs: [
    {
      question: "How do I look up a dream?",
      answer:
        "Start with one detail you remember, such as a snake or a loose tooth. Compare what happened in each scene. Then ask what you felt when the scene changed.",
    },
    {
      question: "What does Zhou Gong mean here?",
      answer:
        "Zhou Gong is the Duke of Zhou, the name associated with a traditional Chinese dream book. Where a guide draws on a different classic, we name that text and link to it. The modern reflections are ours.",
    },
    {
      question: "Does the same symbol always mean the same thing?",
      answer:
        "No. Flying away from danger can feel very different from floating above a familiar street. Who was there, what you could control and how you woke up can all change your reading.",
    },
    {
      question: "Do I need an account or an AI reading?",
      answer:
        "All guides are free to read. An optional AI reading is available once per browser or IP address. A signed-in account has three additional free readings in total, across all languages.",
    },
    {
      question: "What happens to my dream?",
      answer:
        "Dictionary searches stay in this tab. Only when you request a reading do we send your dream, question and selected details to DeepSeek. DestinyPixel does not save the text or reading to your account. Leave out names and private details.",
    },
  ],
  browse: {
    eyebrow: "Chinese dream interpretation",
    heading: "Dream dictionary",
    intro:
      "Start with one image from last night. Compare the scene you remember with Chinese traditions and your own feelings.",
    placeholder: "Try snakes or falling",
    search: "Search dreams",
    clear: "Clear search",
    jump: "Ask about my own dream",
    label: "Browse by theme",
    all: "All",
    guides: "Common dreams",
    matches: "Search results",
    empty: "No matching guide yet",
    fallback:
      "Describe what you remember and add a question. You can edit everything before asking for a reading.",
    use: "Use this in my dream",
    categories: {
      animals: "Animals",
      "people-relationships": "People",
      "nature-elements": "Nature",
      "body-signs": "Body",
      "actions-scenarios": "Actions",
      "objects-wealth": "Objects & money",
      "symbols-omens": "Symbols",
      "folklore-spirits": "Folklore",
    } satisfies Record<DreamCategory, string>,
    suggestions: {
      "objects-wealth": ["I found a key in my old home.", "I lost my wallet in a crowd."],
      "folklore-spirits": ["I saw a dragon above a river.", "Someone called my name in a temple."],
    },
    examples: "Choose a starting point for your own dream",
    hints: {
      snake: "A bite, a chase or a shed skin",
      "teeth-falling-out": "One loose tooth or a handful of teeth",
      "being-chased": "Hiding, freezing or turning around",
      falling: "A sudden drop or a slow descent",
      flying: "Taking off, drifting or losing height",
      "ex-partner": "Meeting again or saying goodbye",
      "water-drowning": "Rising water, swimming or going under",
      fire: "A burning house or a single candle",
      death: "Saying goodbye or seeing someone again",
      pregnant: "A surprise, a test or a birth",
      dog: "A familiar companion or a warning bark",
      cat: "Coming close or keeping a distance",
    } satisfies Record<DreamSlug, string>,
  },
  form: {
    label: "Personal reading",
    title: "What happened in your dream?",
    jump: "Ask about my dream",
    guest:
      "One free reading per browser or IP address. Sign in for three more per account, across all languages.",
    member: "Free account readings left",
    signIn: "Sign in",
    join: "Create account",
    refresh: "Check balance",
    text: "Your dream",
    example: "I was swimming through my childhood home. I could breathe underwater…",
    question: "Your question (optional)",
    questionHint: "Why did the water make me feel so calm?",
    details: "Add details (optional)",
    emotion: "Feelings",
    who: "People",
    color: "Colours",
    recurring: "I’ve had this dream before",
    tags: {
      anxious: "Anxious",
      calm: "Calm",
      scared: "Scared",
      sad: "Sad",
      curious: "Curious",
      relieved: "Relieved",
      self: "Me",
      family: "Family",
      partner: "Partner",
      "ex-partner": "Ex",
      stranger: "Stranger",
      friend: "Friend",
      black: "Black",
      white: "White",
      red: "Red",
      gold: "Gold",
      blue: "Blue",
      green: "Green",
      unclear: "Unclear",
    },
    privacy:
      "Submitting sends these details to DeepSeek for an AI reading. Omit names and sensitive details. We don’t save the dream or reading to your account.",
    submit: "Interpret my dream",
    busy: "Reading your dream…",
    reset: "Clear dream and reading",
    result: "Your dream reflection",
    symbols: "Core images",
    questions: "Questions to consider",
    explore: "Explore further",
    exhaustedGuest: "This browser or IP has used its free reading. Sign in to use your account readings.",
    exhaustedMember: "Your three free readings have been used. You can still browse all the guides.",
    errors: {
      UNAVAILABLE: "The reading service is unavailable. Please try again in a moment.",
      BUSY: "A reading is in progress. Check back shortly.",
      DUPLICATE: "This request was already processed. Please check your balance.",
      LIMITED: "Too many requests. Please try again later.",
      INVALID_INPUT: "Describe a dream in your own words, using up to 1,500 characters.",
      SAFETY:
        "Let’s pause the interpretation. Reach out to someone you trust or a qualified professional. If you’re in immediate danger, contact local emergency services now.",
    },
  },
  tools: { "/tarot": "Tarot", "/sticks": "Chinese fortune sticks", "/atelier": "Bracelet atelier" },
};

export type DreamCopy = typeof en;
const tw: DreamCopy = {
  title: "周公解夢｜夢境查詢與AI解讀 | DestinyPixel",
  description:
    "夢見蛇、掉牙或被追，醒來還記得哪個細節？免費查詢常見夢境，比對古籍出處、不同情境和醒來時的感受，也可以寫下自己的疑問，免註冊體驗一次 AI 解夢。",
  home: "首頁",
  byline: "DestinyPixel 編輯團隊",
  updated: "更新於",
  faq: "常見問題",
  tradition: "古人怎麼看這個意象",
  modern: "醒來後，什麼感受留了下來？",
  scenes: "哪個片段像你的夢？",
  source: "閱讀古籍原文",
  elements: "五行聯想",
  notes: "編輯說明",
  related: "你也可能夢見",
  next: "換個角度想一想",
  onPage: "本篇目錄",
  back: "帶著這個夢回到解夢首頁",
  method: "每篇都附上相關古籍出處。五行聯想、情境解讀與反思提問由編輯團隊整理，方便你對照自己的經驗。",
  disclaimer:
    "解夢僅供文化探索與自我反思，無法預測未來，也不能作為醫療或心理診斷。如果夢境持續讓你不安或影響睡眠，可以向合格的專業人士尋求協助。",
  faqs: [
    {
      question: "只記得一個片段，怎麼查夢？",
      answer:
        "先搜尋最清楚的細節，例如蛇或掉牙。再看看哪一種情境最接近你的夢，回想畫面改變時，你的心情有沒有跟著變。",
    },
    {
      question: "這裡的解讀都出自《周公解夢》嗎？",
      answer:
        "《周公解夢》是託名周公流傳的夢書。有些意象也能在《詩經》《莊子》等典籍中找到。每篇都會標明出處，另列現代的情緒反思，方便對照。",
    },
    {
      question: "夢見同一件事，意思都一樣嗎？",
      answer:
        "不一定。為了逃走而飛起來，和悠閒地飄過熟悉的街道，感受可能完全不同。可以從身邊有誰、自己能做什麼，以及醒來時的心情開始想。",
    },
    {
      question: "查夢需要註冊或使用 AI 嗎？",
      answer:
        "所有詞條都能免費閱讀。想進一步提問，同一瀏覽器或 IP 位址可免費體驗一次 AI 解夢，登入後每個帳號另有三次免費額度，各語言共用，累計計算。",
    },
    {
      question: "我的夢會被保存嗎？",
      answer:
        "搜尋詞條時，關鍵字留在這個分頁。只有你主動提交解夢時，才會把夢境、問題和選取的細節傳給 DeepSeek。DestinyPixel 不會把原文或解讀存入你的帳號，請略去真實姓名與隱私。",
    },
  ],
  browse: {
    eyebrow: "夢境辭典",
    heading: "周公解夢",
    intro: "從昨晚最清晰的一幕開始。看看古人怎麼寫，也想想同一個畫面，為什麼會讓你害怕或安心。",
    placeholder: "搜尋蛇、掉牙、被追",
    search: "搜尋夢境",
    clear: "清除搜尋",
    jump: "我想問自己的夢",
    label: "按主題瀏覽",
    all: "全部",
    guides: "常見夢境",
    matches: "搜尋結果",
    empty: "還沒有完全符合的詞條",
    fallback: "可以把記得的片段帶入下方，補充最想問的事。確認送出後才會開始解讀。",
    use: "帶入我的夢境",
    categories: {
      animals: "動物",
      "people-relationships": "人物與關係",
      "nature-elements": "自然",
      "body-signs": "身體",
      "actions-scenarios": "動作與情境",
      "objects-wealth": "物品與財富",
      "symbols-omens": "象徵",
      "folklore-spirits": "民俗傳說",
    },
    suggestions: {
      "objects-wealth": ["我在老家找到一把鑰匙。", "我在人群裡弄丟了錢包。"],
      "folklore-spirits": ["我看見一條龍從河面飛過。", "我在廟裡聽到有人喊我的名字。"],
    },
    examples: "選一個相似的片段，接著寫下你的夢",
    hints: {
      snake: "被咬、被追，或看見蛇蛻皮",
      "teeth-falling-out": "一顆牙鬆動，或掉了一把牙",
      "being-chased": "躲起來、跑不動，或轉身面對",
      falling: "突然踩空，或慢慢往下墜",
      flying: "騰空、漂浮，或越飛越低",
      "ex-partner": "久別重逢，或再次告別",
      "water-drowning": "水位上升、游泳，或沉入水中",
      fire: "老家失火，或風裡的一盞燭火",
      death: "與人告別，或再見已故的親人",
      pregnant: "突然有喜、驗孕，或迎來新生",
      dog: "熟悉的陪伴，或警戒的吠聲",
      cat: "主動靠近，或遠遠看著你",
    },
  },
  form: {
    label: "專屬解讀",
    title: "你的夢裡發生了什麼？",
    jump: "解讀我的夢",
    guest: "同一瀏覽器或 IP 位址可免費體驗一次。登入後每個帳號另有三次免費額度，各語言共用。",
    member: "帳號剩餘免費次數",
    signIn: "登入",
    join: "註冊帳號",
    refresh: "查詢剩餘次數",
    text: "你的夢境",
    example: "我在小時候的家裡游泳，竟然可以在水裡呼吸……",
    question: "你最想問什麼？（選填）",
    questionHint: "為什麼在水裡，我反而覺得安心？",
    details: "補充夢裡的細節（選填）",
    emotion: "感受",
    who: "人物",
    color: "顏色",
    recurring: "我曾經做過類似的夢",
    tags: {
      anxious: "焦慮",
      calm: "平靜",
      scared: "害怕",
      sad: "難過",
      curious: "好奇",
      relieved: "如釋重負",
      self: "自己",
      family: "家人",
      partner: "伴侶",
      "ex-partner": "前任",
      stranger: "陌生人",
      friend: "朋友",
      black: "黑",
      white: "白",
      red: "紅",
      gold: "金",
      blue: "藍",
      green: "綠",
      unclear: "記不清",
    },
    privacy:
      "送出後，以上內容會交由 DeepSeek 進行 AI 解讀。請略去姓名及敏感資訊。我們不會把夢境或結果存入你的帳號。",
    submit: "開始 AI 解夢",
    busy: "正在解讀你的夢……",
    reset: "清除夢境和結果",
    result: "你的夢境解讀",
    symbols: "核心意象",
    questions: "留給自己的問題",
    explore: "延伸探索",
    exhaustedGuest: "這個瀏覽器或 IP 已用過免費體驗。登入後可使用帳號額度。",
    exhaustedMember: "帳號的三次免費額度已用完。你仍可免費閱讀所有詞條。",
    errors: {
      UNAVAILABLE: "解夢服務暫時無法使用，請稍後再試。",
      BUSY: "解讀正在進行，請稍後再確認。",
      DUPLICATE: "這次請求已處理，請查詢剩餘次數。",
      LIMITED: "請求次數過多，請稍後再試。",
      INVALID_INPUT: "請用自己的話描述夢境，最多 1,500 字。",
      SAFETY:
        "先暫停解夢。請和信任的人或合格的專業人士談談。如果你正面臨緊急危險，請立即聯絡當地緊急救援服務。",
    },
  },
  tools: { "/tarot": "塔羅牌", "/sticks": "線上抽籤", "/atelier": "手串設計" },
};
const zh: DreamCopy = JSON.parse(
  JSON.stringify(tw, (_, value) =>
    typeof value === "string"
      ? simplify(value)
          .replaceAll("搜寻", "搜索")
          .replaceAll("帐号", "账号")
          .replaceAll("登入", "登录")
          .replaceAll("位址", "地址")
          .replaceAll("送出", "提交")
          .replaceAll("分页", "标签页")
          .replaceAll("资讯", "信息")
          .replaceAll("线上抽签", "在线抽签")
      : value,
  ),
);
export function dreamCopy(locale: DreamLocale) {
  return { en, zh, "zh-TW": tw }[locale];
}
