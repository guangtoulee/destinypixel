import { toTraditional } from "@/lib/journal-locales";
import type { ReportLocale } from "@/lib/report-i18n";

const en = {
  label: "BaZi  ·  Chinese astrology", labels: ["BaZi  ·  Compatibility", "Tarot  ·  Sticks  ·  I Ching"],
  birth: "My birthday", pair: "For two", ask: "A question", mode: "What would you like to explore?",
  birthTitle: ["Explore BaZi Day Pillars,", "Tarot & Chinese Fortune Sticks"],
  pairTitle: ["How do you", "fit together?"],
  askTitle: ["What’s on", "your mind?"],
  birthIntro: "Find your birth archetype. Enter your birthday to meet one of 60 animal portraits and discover the element behind yours.",
  pairIntro: "Compare your Five Elements. Enter both birthdays, then confirm your birth cities and any times you know.",
  askIntro: "Keep one question in mind. Choose a card spread, a single sign or a closer look at how things might change.",
  date: "Date of birth", today: "Try an example", todayCard: "Today’s example", enterBirth: "Use my birthday", sampleLink: "Explore this card", reveal: "Reveal my card", busy: "Finding your card…",
  privacy: "Free · Calculated on this device · No sign-up",
  invalid: "Enter a real date between 1 January 1800 and today.",
  offline: "Couldn’t load the calendar. Check your connection and try again.",
  edit: "Edit date", portrait: "Read my portrait", report: "Full birth map",
  date0: "Your birthday", date1: "Their birthday", compare: "Continue to compatibility",
  time: "Birth times optional", pairNote: "Review both dates before calculation.",
  questionTools: [
    ["Tarot", "Explore a situation card by card"],
    ["Fortune sticks", "Draw a sign or look up a number"],
    ["I Ching", "Follow the changes in six lines"],
  ],
  prompt: "How should I phrase my question?",
  prompts: [
    "Love · What do I need to say more plainly?",
    "Work · What would I give up by taking this offer?",
    "A decision · What might I be overlooking?",
  ],
  sample: "Example", yours: "Your card", back: "Back to my card", gallery: "See all 60 cards",
  previous: "Previous card", next: "Next card", pause: "Pause animation", play: "Play animation",
  pairCaption: "Two Day Pillars", pairExample: "Example pair", askCaption: "The Moon · The Star · The Sun",
  askExample: "Sample cards",
};

type Copy = typeof en;
const zh: Copy = {
  label: "八字日柱  ·  六十甲子", labels: ["八字合盘  ·  五行生克", "塔罗  ·  灵签  ·  六爻"],
  birth: "我的生日", pair: "两个人", ask: "问件事", mode: "你想先了解什么？",
  birthTitle: ["你的生日，", "藏着哪种意象？"],
  pairTitle: ["两个人，", "怎样相处更好？"],
  askTitle: ["心里那件事，", "换个角度看。"],
  birthIntro: "从公历生日，看你的八字日柱、五行和动物意象。",
  pairIntro: "用两个人的生日，看看你们在哪些地方合拍，又容易在哪些小事上有分歧。",
  askIntro: "从一个具体的问题开始，选择你想要的解读方式。",
  date: "公历出生日期", today: "看今日示例", todayCard: "今日示例", enterBirth: "用我的生日", sampleLink: "看这张卡", reveal: "免费测我的意象卡", busy: "正在查找…",
  privacy: "仅在本机计算，无需注册",
  invalid: "请选择从 1800 年 1 月 1 日到今天之间的有效日期。",
  offline: "暂时无法加载历法，请检查网络后重试。",
  edit: "修改生日", portrait: "看完整意象", report: "完整出生图谱",
  date0: "你的生日", date1: "对方的生日", compare: "继续合盘",
  time: "时辰可选未知", pairNote: "下一步确认城市。",
  questionTools: [
    ["塔罗牌", "从几张牌看清当下处境"],
    ["求签问事", "抽一支灵签，也可按签号查询"],
    ["易经六爻", "从本卦到变卦，看事情怎样变化"],
  ],
  prompt: "一时不知道怎么问？",
  prompts: [
    "感情 · 哪件事值得和对方坦白说清楚？",
    "工作 · 接下这个机会，我会放弃什么？",
    "选择 · 做决定前，我还忽略了什么？",
  ],
  sample: "示例", yours: "你的意象", back: "回到我的卡", gallery: "看全部 60 张动态卡",
  previous: "上一张", next: "下一张", pause: "暂停动画", play: "播放动画",
  pairCaption: "双人日柱意象", pairExample: "合盘示例", askCaption: "月亮 · 星星 · 太阳",
  askExample: "牌面示例",
};

const ru: Copy = {
  label: "Бацзы", labels: ["Бацзы  ·  Совместимость", "Таро  ·  Жребии  ·  И цзин"],
  birth: "Моя дата", pair: "Для двоих", ask: "Вопрос", mode: "С чего начать?",
  birthTitle: ["Ваш образ", "по дате рождения"],
  pairTitle: ["Что вас", "связывает?"],
  askTitle: ["Что вас", "волнует?"],
  birthIntro: "Каждой дате соответствует один из 60 столпов дня Бацзы. Узнайте свою стихию и животное.",
  pairIntro: "Сравните пять стихий в ваших картах. Введите две даты, а на следующем шаге укажите города и время рождения, если оно известно.",
  askIntro: "Сосредоточьтесь на одном вопросе. Выберите расклад, один знак или гексаграмму перемен.",
  date: "Дата рождения", today: "Пример", todayCard: "Пример на сегодня", enterBirth: "Моя дата", sampleLink: "Об этой карте", reveal: "Открыть карту", busy: "Ищем карту…",
  privacy: "Бесплатно · На вашем устройстве · Без регистрации",
  invalid: "Укажите дату с 1 января 1800 года по сегодняшний день.",
  offline: "Не удалось загрузить календарь. Проверьте подключение и повторите попытку.",
  edit: "Изменить дату", portrait: "Читать описание", report: "Полная карта",
  date0: "Ваша дата", date1: "Дата партнёра", compare: "К совместимости",
  time: "Время можно не знать", pairNote: "Проверьте данные перед расчётом.",
  questionTools: [
    ["Таро", "Рассмотрите ситуацию карта за картой"],
    ["Жребии", "Вытяните палочку или введите номер"],
    ["И цзин", "Проследите перемены по шести чертам"],
  ],
  prompt: "Как сформулировать вопрос?",
  prompts: [
    "Любовь · О чём нам стоит поговорить открыто?",
    "Работа · От чего я откажусь, приняв предложение?",
    "Выбор · Что я могу упускать из виду?",
  ],
  sample: "Пример", yours: "Ваша карта", back: "К моей карте", gallery: "Все 60 карт",
  previous: "Предыдущая карта", next: "Следующая карта", pause: "Пауза", play: "Воспроизвести",
  pairCaption: "Два столпа дня", pairExample: "Пример пары", askCaption: "Луна · Звезда · Солнце",
  askExample: "Пример карт",
};

const traditional: Copy = JSON.parse(toTraditional(JSON.stringify(zh)).replaceAll("簽", "籤"));

export function homeCopy(locale: ReportLocale) {
  return { en, zh, "zh-TW": traditional, ru }[locale];
}
