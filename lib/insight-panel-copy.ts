import type { InsightMode } from "./ai/insights";
import { toTraditional } from "./journal-locales";
import { resolveTrigram, tarotDeck } from "./oracle/cast";
import { contentLocale, type ContentLocale, type ReportLocale } from "./report-i18n";

export type Option = {
  value: string;
  label: string;
};

export type InsightCopy = {
  guide: string;
  uploadHint: string;
  skipped: string;
  validate: string;
  optional: string;
  shareQuestion: string;
  emptyCast: string;
  traditional: string;
  modes: Record<
    InsightMode,
    {
      title: string;
      short: string;
      body: string;
    }
  >;
  upload: {
    title: string;
    photo: string;
    capture: string;
    remove: string;
    localOnly: string;
  };
  fields: {
    handSide: string;
    dominantHand: string;
    lineClarity: string;
    heartLine: string;
    headLine: string;
    lifeLine: string;
    fateLine: string;
    mounts: string;
    faceShape: string;
    browEye: string;
    nose: string;
    mouth: string;
    jaw: string;
    expression: string;
    notes: string;
    question: string;
    questionPlaceholder: string;
    questionTime: string;
    birthDate: string;
    birthTime: string;
    domain: string;
  };
  buttons: {
    generate: string;
    generating: string;
    clear: string;
  };
  result: {
    loading: string;
    ready: string;
    error: string;
    title: string;
  };
  oracle: {
    seedTitle: string;
    upper: string;
    lower: string;
    moving: string;
    tarot: string;
    situation: string;
    obstacle: string;
    advice: string;
    castNote: string;
  };
  education: Record<
    InsightMode,
    {
      title: string;
      body: string[];
    }
  >;
};

const insightCopy: Record<ContentLocale, InsightCopy> = {
  en: {
    guide: "Find a feature on the diagram",
    uploadHint: "Photo stays on this device",
    skipped: "Not specified",
    validate: "Choose at least one feature or add a note.",
    optional: "Add birth details (optional)",
    shareQuestion: "Only when you ask for a reading will your question, time, topic, optional details and cast go to DeepSeek.",
    emptyCast: "Type a question to see your hexagram and three cards here.",
    traditional: "Cast with coins in the I Ching studio",
    modes: {
      palm: { title: "Palm", short: "Palm reading", body: "Trace the lines on your hand and select what you see. A photo is optional." },
      face: { title: "Face", short: "Face reading", body: "Observe your expression and features in a mirror or a photo. Select only what you can see." },
      oracle: { title: "Oracle", short: "One question, two perspectives", body: "Write one question. See a six-line hexagram and three Tarot cards before you ask for an interpretation." },
    },
    upload: {
      title: "Add a reference photo",
      photo: "Choose photo",
      capture: "Take photo",
      remove: "Remove photo",
      localOnly: "Your photo stays in this tab. A reading sends only your descriptions, notes and whether a photo was used to DeepSeek.",
    },
    fields: {
      handSide: "Palm side",
      dominantHand: "Dominant hand",
      lineClarity: "Overall line clarity",
      heartLine: "Heart line",
      headLine: "Head line",
      lifeLine: "Life line",
      fateLine: "Fate line",
      mounts: "Mounts / palm fullness",
      faceShape: "Face structure",
      browEye: "Brows and eyes",
      nose: "Nose bridge / center",
      mouth: "Mouth and lips",
      jaw: "Jaw and chin",
      expression: "Default expression",
      notes: "Extra visible notes",
      question: "Your question",
      questionPlaceholder: "Ask one concrete question, e.g. Should I change jobs this year?",
      questionTime: "Question time",
      birthDate: "Birth date (optional)",
      birthTime: "Birth time (optional)",
      domain: "Question domain",
    },
    buttons: {
      generate: "Get an AI reading",
      generating: "Generating detailed insight...",
      clear: "Clear result",
    },
    result: {
      loading: "Streaming the reading...",
      ready: "Insight ready",
      error: "Could not finish",
      title: "Reading report",
    },
    oracle: {
      seedTitle: "Local cast preview",
      upper: "Upper trigram",
      lower: "Lower trigram",
      moving: "Moving lines",
      tarot: "Tarot mirror",
      situation: "Situation",
      obstacle: "Obstacle",
      advice: "Advice",
      castNote: "Your answers, topic and time determine this modern symbolic cast. AI can interpret the same cards and lines.",
    },
    education: {
      palm: {
        title: "Palm reading notes",
        body: [
          "The palm is treated as a symbolic map. Heart line reflects affection style, head line reflects decision rhythm, life line reflects vitality rhythm, and fate line reflects how strongly life feels shaped by outer structure.",
          "This product does not diagnose health or promise lifespan. It turns confirmed visual signs into practical self-observation.",
        ],
      },
      face: {
        title: "Face reading notes",
        body: [
          "Face reading here is not identity judgment. It looks at expression, tension, three facial zones, and the balance between social presentation and emotional pressure.",
          "The system avoids protected traits, beauty scoring, health diagnosis, and moral labels. It is a reflective mirror, not biometric truth.",
        ],
      },
      oracle: {
        title: "Question oracle notes",
        body: [
          "The six-line cast is generated from the question time, question text, and optional birth context, then read from bottom to top. Moving lines show where the situation is changing.",
          "Tarot adds a Western mirror: situation, obstacle, and advice. The useful output is not certainty; it is a sharper next move.",
        ],
      },
    },
  },
  zh: {
    guide: "对照图中标记，点名称可跳到对应选项",
    uploadHint: "照片只在本机预览",
    skipped: "暂不选择",
    validate: "请选一项你看到的特征，或写下你的观察。",
    optional: "补充出生信息（选填）",
    shareQuestion: "点击解读后，问题、时间、主题、选填信息和卦牌结果将发送给 DeepSeek。",
    emptyCast: "写下问题，就能预览这一问的卦象和三张牌。",
    traditional: "到易经工作台用铜钱起卦",
    modes: {
      palm: { title: "手相", short: "看看掌心的纹路", body: "摊开手掌，参照图示选出你看清的纹路。也可以拍张照片对照。" },
      face: { title: "面相", short: "观察此刻的神态", body: "照照镜子，或对着照片看一看。从眉眼到嘴角，只选你能确认的特征。" },
      oracle: { title: "问事", short: "一件心事，两种视角", body: "写下一个具体问题，先看看六爻卦象和三张塔罗牌，再决定是否解读。" },
    },
    upload: {
      title: "添加参考照片",
      photo: "选取照片",
      capture: "拍一张",
      remove: "移除照片",
      localOnly: "照片只在本页预览。点击解读后，仅将所选特征、备注及是否使用了照片发送给 DeepSeek。",
    },
    fields: {
      handSide: "手掌",
      dominantHand: "惯用手",
      lineClarity: "整体掌纹清晰度",
      heartLine: "感情线",
      headLine: "智慧线",
      lifeLine: "生命线",
      fateLine: "事业线",
      mounts: "掌丘与掌心饱满度",
      faceShape: "面部结构",
      browEye: "眉眼",
      nose: "鼻梁与中庭",
      mouth: "嘴唇与表达",
      jaw: "下颌与下巴",
      expression: "默认神态",
      notes: "补充可见特征",
      question: "你要问的事",
      questionPlaceholder: "例如，接受新工作之前，我还需要问清什么？",
      questionTime: "起问时间",
      birthDate: "生日（可选）",
      birthTime: "出生时间（可选）",
      domain: "问题类型",
    },
    buttons: {
      generate: "生成 AI 解读",
      generating: "正在生成详细解读...",
      clear: "清空结果",
    },
    result: {
      loading: "正在流式生成...",
      ready: "解读完成",
      error: "生成未完成",
      title: "解读报告",
    },
    oracle: {
      seedTitle: "本地起卦预览",
      upper: "上卦",
      lower: "下卦",
      moving: "动爻",
      tarot: "塔罗镜像",
      situation: "现状",
      obstacle: "阻碍",
      advice: "建议",
      castNote: "这是本站按问题、时间等信息生成的现代组合。AI 解读沿用这组卦象和牌。",
    },
    education: {
      palm: {
        title: "手相怎么读",
        body: [
          "这里把手掌当成一张象征地图：感情线看亲密表达，智慧线看思考与决策节奏，生命线看精力恢复方式，事业线看外部结构对人生的牵引。",
          "它不做寿命、疾病和绝对事件判断，只把你确认的可见特征转译成更实际的自我观察。",
        ],
      },
      face: {
        title: "面相怎么读",
        body: [
          "这里的面相不是给人贴标签，而是观察表情张力、三庭比例、眉眼鼻口下颌等外在信号，理解一个人的社交呈现和压力反应。",
          "系统会避开身份、年龄、健康、颜值、道德等不该判断的内容，只做心理和关系层面的象征解读。",
        ],
      },
      oracle: {
        title: "问事怎么读",
        body: [
          "六爻由起问时间、问题文本和可选出生信息共同生成，从下往上看六条线，动爻代表事情正在变化的位置。它更像一张当下局势图。",
          "塔罗补充西方镜像：现状、阻碍、建议。系统先固定卦象和牌，再交给 AI 解读；重点不是保证结果，而是帮你看清下一步该做什么、该避开什么。",
        ],
      },
    },
  },
  ru: {
    guide: "Выберите название на схеме",
    uploadHint: "Фото остаётся на устройстве",
    skipped: "Без ответа",
    validate: "Выберите хотя бы один признак или добавьте заметку.",
    optional: "Указать дату и время рождения (по желанию)",
    shareQuestion: "После нажатия на кнопку разбора в DeepSeek отправятся вопрос, время, тема, дополнительные данные и расклад.",
    emptyCast: "Напишите вопрос, чтобы увидеть гексаграмму и три карты.",
    traditional: "Бросить монеты в разделе И цзин",
    modes: {
      palm: { title: "Ладонь", short: "Линии вашей ладони", body: "Раскройте ладонь и сверьте линии со схемой. Для удобства можно добавить фото." },
      face: { title: "Лицо", short: "Обратите внимание на выражение лица", body: "Посмотрите в зеркало или на фото. Выберите только те черты, которые хорошо видны." },
      oracle: { title: "Оракул", short: "Один вопрос, два взгляда", body: "Задайте конкретный вопрос. Рассмотрите гексаграмму и три карты Таро, затем решите, нужен ли вам разбор." },
    },
    upload: {
      title: "Добавить фото",
      photo: "Выбрать фото",
      capture: "Сделать фото",
      remove: "Удалить фото",
      localOnly: "Фото остаётся в браузере. Для разбора в DeepSeek передаются только выбранные признаки, ваши заметки и отметка об использовании фото.",
    },
    fields: {
      handSide: "Ладонь",
      dominantHand: "Ведущая рука",
      lineClarity: "Четкость линий",
      heartLine: "Линия сердца",
      headLine: "Линия головы",
      lifeLine: "Линия жизни",
      fateLine: "Линия судьбы",
      mounts: "Холмы ладони",
      faceShape: "Форма лица",
      browEye: "Брови и глаза",
      nose: "Нос и центр",
      mouth: "Рот и губы",
      jaw: "Челюсть и подбородок",
      expression: "Базовое выражение",
      notes: "Дополнительные признаки",
      question: "Ваш вопрос",
      questionPlaceholder: "Задайте один конкретный вопрос",
      questionTime: "Время вопроса",
      birthDate: "Дата рождения (опционально)",
      birthTime: "Время рождения (опционально)",
      domain: "Тема вопроса",
    },
    buttons: {
      generate: "Получить разбор ИИ",
      generating: "Создаем подробный разбор...",
      clear: "Очистить",
    },
    result: {
      loading: "Идет потоковая генерация...",
      ready: "Разбор готов",
      error: "Не удалось завершить",
      title: "Отчет",
    },
    oracle: {
      seedTitle: "Локальный расклад",
      upper: "Верхняя триграмма",
      lower: "Нижняя триграмма",
      moving: "Движущиеся линии",
      tarot: "Зеркало Таро",
      situation: "Ситуация",
      obstacle: "Препятствие",
      advice: "Совет",
      castNote: "Это современная интерпретация, основанная на тексте вопроса, времени и других данных. ИИ читает этот же расклад.",
    },
    education: {
      palm: {
        title: "Как читается ладонь",
        body: [
          "Ладонь рассматривается как символическая карта: линия сердца отражает стиль близости, линия головы — мышление, линия жизни — ритм энергии, линия судьбы — влияние внешней структуры.",
          "Это не медицинский диагноз и не обещание событий. Это перевод подтвержденных признаков в практическое самонаблюдение.",
        ],
      },
      face: {
        title: "Как читается лицо",
        body: [
          "Здесь лицо не используется для ярлыков. Мы смотрим на выражение, напряжение, зоны лица и социальную подачу.",
          "Система избегает идентичности, возраста, здоровья, красоты и моральных оценок. Это зеркало, а не биометрическая правда.",
        ],
      },
      oracle: {
        title: "Как работает оракул",
        body: [
          "Шесть линий строятся по времени вопроса, тексту вопроса и необязательному контексту рождения, затем читаются снизу вверх. Движущиеся линии показывают, где ситуация меняется.",
          "Таро добавляет западное зеркало: ситуация, препятствие и совет. Цель — не гарантия, а более точный следующий шаг.",
        ],
      },
    },
  },
};

const optionSets: Record<string, Record<ContentLocale, Option[]>> = {
  handSide: {
    en: [
      { value: "left palm", label: "Left palm" },
      { value: "right palm", label: "Right palm" },
      { value: "both palms compared", label: "Both palms" },
    ],
    zh: [
      { value: "left palm", label: "左手" },
      { value: "right palm", label: "右手" },
      { value: "both palms compared", label: "双手对比" },
    ],
    ru: [
      { value: "left palm", label: "Левая" },
      { value: "right palm", label: "Правая" },
      { value: "both palms compared", label: "Обе" },
    ],
  },
  dominantHand: {
    en: [
      { value: "right dominant", label: "Right" },
      { value: "left dominant", label: "Left" },
      { value: "uncertain", label: "Not sure" },
    ],
    zh: [
      { value: "right dominant", label: "右手" },
      { value: "left dominant", label: "左手" },
      { value: "uncertain", label: "不确定" },
    ],
    ru: [
      { value: "right dominant", label: "Правая" },
      { value: "left dominant", label: "Левая" },
      { value: "uncertain", label: "Не знаю" },
    ],
  },
  lineClarity: {
    en: [
      { value: "clear and deep", label: "Clear and deep" },
      { value: "fine and many lines", label: "Fine, many lines" },
      { value: "light and broken", label: "Light or broken" },
    ],
    zh: [
      { value: "clear and deep", label: "清晰较深" },
      { value: "fine and many lines", label: "细碎纹多" },
      { value: "light and broken", label: "浅淡或断续" },
    ],
    ru: [
      { value: "clear and deep", label: "Четкие и глубокие" },
      { value: "fine and many lines", label: "Много тонких линий" },
      { value: "light and broken", label: "Слабые или прерывистые" },
    ],
  },
  heartLine: {
    en: [
      { value: "long curved heart line", label: "Long and curved" },
      { value: "straight heart line", label: "Straighter" },
      { value: "fragmented heart line", label: "Fragmented" },
    ],
    zh: [
      { value: "long curved heart line", label: "较长上扬" },
      { value: "straight heart line", label: "偏直克制" },
      { value: "fragmented heart line", label: "断续细碎" },
    ],
    ru: [
      { value: "long curved heart line", label: "Длинная и изогнутая" },
      { value: "straight heart line", label: "Более прямая" },
      { value: "fragmented heart line", label: "Прерывистая" },
    ],
  },
  headLine: {
    en: [
      { value: "long straight head line", label: "Long and straight" },
      { value: "sloping head line", label: "Sloping" },
      { value: "forked head line", label: "Forked" },
    ],
    zh: [
      { value: "long straight head line", label: "长而偏直" },
      { value: "sloping head line", label: "向下倾斜" },
      { value: "forked head line", label: "末端分叉" },
    ],
    ru: [
      { value: "long straight head line", label: "Длинная прямая" },
      { value: "sloping head line", label: "Наклонная" },
      { value: "forked head line", label: "Раздвоенная" },
    ],
  },
  lifeLine: {
    en: [
      { value: "wide clear life line", label: "Wide and clear" },
      { value: "close to thumb", label: "Close to thumb" },
      { value: "chained or interrupted", label: "Chained / interrupted" },
    ],
    zh: [
      { value: "wide clear life line", label: "弧度宽且清晰" },
      { value: "close to thumb", label: "贴近拇指" },
      { value: "chained or interrupted", label: "链状或中断" },
    ],
    ru: [
      { value: "wide clear life line", label: "Широкая и четкая" },
      { value: "close to thumb", label: "Близко к большому пальцу" },
      { value: "chained or interrupted", label: "Цепочка / разрывы" },
    ],
  },
  fateLine: {
    en: [
      { value: "strong central fate line", label: "Strong central" },
      { value: "light fate line", label: "Light" },
      { value: "absent or unclear fate line", label: "Absent / unclear" },
    ],
    zh: [
      { value: "strong central fate line", label: "中轴明显" },
      { value: "light fate line", label: "较淡" },
      { value: "absent or unclear fate line", label: "不明显" },
    ],
    ru: [
      { value: "strong central fate line", label: "Сильная центральная" },
      { value: "light fate line", label: "Слабая" },
      { value: "absent or unclear fate line", label: "Нет / неясная" },
    ],
  },
  mounts: {
    en: [
      { value: "full Venus and Moon mounts", label: "Venus/Moon fuller" },
      { value: "balanced mounts", label: "Balanced" },
      { value: "flat or tense palm", label: "Flat or tense" },
    ],
    zh: [
      { value: "full Venus and Moon mounts", label: "金星/月丘饱满" },
      { value: "balanced mounts", label: "整体均衡" },
      { value: "flat or tense palm", label: "偏平或紧" },
    ],
    ru: [
      { value: "full Venus and Moon mounts", label: "Холмы Венеры/Луны полные" },
      { value: "balanced mounts", label: "Сбалансированные" },
      { value: "flat or tense palm", label: "Плоская или напряженная" },
    ],
  },
  faceShape: {
    en: [
      { value: "oval or soft face structure", label: "Oval / soft" },
      { value: "angular face structure", label: "Angular" },
      { value: "round fuller face structure", label: "Round / fuller" },
    ],
    zh: [
      { value: "oval or soft face structure", label: "椭圆柔和" },
      { value: "angular face structure", label: "线条分明" },
      { value: "round fuller face structure", label: "圆润饱满" },
    ],
    ru: [
      { value: "oval or soft face structure", label: "Овальная / мягкая" },
      { value: "angular face structure", label: "Угловатая" },
      { value: "round fuller face structure", label: "Округлая" },
    ],
  },
  browEye: {
    en: [
      { value: "focused brows and steady eyes", label: "Focused / steady" },
      { value: "soft brows and gentle eyes", label: "Soft / gentle" },
      { value: "tense brows or guarded eyes", label: "Tense / guarded" },
    ],
    zh: [
      { value: "focused brows and steady eyes", label: "眉眼聚焦稳定" },
      { value: "soft brows and gentle eyes", label: "眉眼柔和" },
      { value: "tense brows or guarded eyes", label: "眉眼紧或防御" },
    ],
    ru: [
      { value: "focused brows and steady eyes", label: "Сфокусированные" },
      { value: "soft brows and gentle eyes", label: "Мягкие" },
      { value: "tense brows or guarded eyes", label: "Напряженные" },
    ],
  },
  nose: {
    en: [
      { value: "straight defined nose center", label: "Defined center" },
      { value: "soft rounded nose center", label: "Soft rounded" },
      { value: "narrow or tense center", label: "Narrow / tense" },
    ],
    zh: [
      { value: "straight defined nose center", label: "中庭清晰" },
      { value: "soft rounded nose center", label: "圆润柔和" },
      { value: "narrow or tense center", label: "偏窄或紧" },
    ],
    ru: [
      { value: "straight defined nose center", label: "Четкий центр" },
      { value: "soft rounded nose center", label: "Мягкий округлый" },
      { value: "narrow or tense center", label: "Узкий / напряженный" },
    ],
  },
  mouth: {
    en: [
      { value: "relaxed expressive mouth", label: "Relaxed / expressive" },
      { value: "thin controlled mouth", label: "Controlled" },
      { value: "downturned or tense mouth", label: "Tense / downturned" },
    ],
    zh: [
      { value: "relaxed expressive mouth", label: "放松有表达" },
      { value: "thin controlled mouth", label: "偏克制" },
      { value: "downturned or tense mouth", label: "紧或下压" },
    ],
    ru: [
      { value: "relaxed expressive mouth", label: "Расслабленный" },
      { value: "thin controlled mouth", label: "Сдержанный" },
      { value: "downturned or tense mouth", label: "Напряженный" },
    ],
  },
  jaw: {
    en: [
      { value: "firm jaw and chin", label: "Firm" },
      { value: "soft jaw and chin", label: "Soft" },
      { value: "narrow or retreating jaw", label: "Narrow / softer" },
    ],
    zh: [
      { value: "firm jaw and chin", label: "下颌有力" },
      { value: "soft jaw and chin", label: "下颌柔和" },
      { value: "narrow or retreating jaw", label: "偏窄或弱" },
    ],
    ru: [
      { value: "firm jaw and chin", label: "Крепкая" },
      { value: "soft jaw and chin", label: "Мягкая" },
      { value: "narrow or retreating jaw", label: "Узкая / мягкая" },
    ],
  },
  expression: {
    en: [
      { value: "calm and open expression", label: "Calm / open" },
      { value: "serious controlled expression", label: "Serious / controlled" },
      { value: "tired or guarded expression", label: "Tired / guarded" },
    ],
    zh: [
      { value: "calm and open expression", label: "平和开放" },
      { value: "serious controlled expression", label: "严肃克制" },
      { value: "tired or guarded expression", label: "疲惫或防御" },
    ],
    ru: [
      { value: "calm and open expression", label: "Спокойное" },
      { value: "serious controlled expression", label: "Серьезное" },
      { value: "tired or guarded expression", label: "Усталое / закрытое" },
    ],
  },
  domain: {
    en: [
      { value: "general", label: "General" },
      { value: "career", label: "Career" },
      { value: "love", label: "Love" },
      { value: "money", label: "Money" },
      { value: "wellbeing", label: "Wellbeing" },
    ],
    zh: [
      { value: "general", label: "综合" },
      { value: "career", label: "事业" },
      { value: "love", label: "感情" },
      { value: "money", label: "财务" },
      { value: "wellbeing", label: "身心" },
    ],
    ru: [
      { value: "general", label: "Общее" },
      { value: "career", label: "Карьера" },
      { value: "love", label: "Любовь" },
      { value: "money", label: "Деньги" },
      { value: "wellbeing", label: "Состояние" },
    ],
  },
};

// Convert public interface labels on the server, never the visitor's text,
// photos, generated cast or the field values submitted for a reading.
export function insightPanelCopy(locale: ReportLocale, mode: InsightMode) {
  const lang = contentLocale(locale);
  const text = (s: string) => locale === "zh-TW" ? toTraditional(s) : s;
  const options = Object.fromEntries(Object.entries(optionSets).map(([key, values]) => [
    key, values[lang].map(option => ({ ...option, label: text(option.label) })),
  ]));
  const traditional: Record<string, string> = {};
  if (locale === "zh-TW" && mode === "oracle") {
    for (const card of tarotDeck) traditional[card.zh] = text(card.zh);
    for (let bits = 0; bits < 8; bits++) {
      const trigram = resolveTrigram([1, 2, 4].map(mask => ({ yang: Boolean(bits & mask) })));
      traditional[trigram.zh] = text(trigram.zh);
    }
  }
  const copy: InsightCopy = locale === "zh-TW"
    ? JSON.parse(toTraditional(JSON.stringify(insightCopy.zh)))
    : insightCopy[lang];
  return { copy, options, traditional };
}

export type InsightPanelCopy = ReturnType<typeof insightPanelCopy>;
