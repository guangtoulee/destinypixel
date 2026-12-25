import type { JournalSourceArticle, JournalTranslation } from "./journal";

const committee = "https://www.ctc.org.hk/chim-search/";
const guanyinOne = "https://www.ctc.org.hk/chim/%E8%A7%80%E9%9F%B3%E7%B1%A4-%E7%AC%AC%E4%B8%80%E7%B1%A4/";
const wongOne = "https://taonet.siksikyuen.org.hk/StickEnquiry/1/zh-TW";
const guanyinTen = "https://www.ctc.org.hk/chim/觀音籤-第十籤/";
const guanyinThirtyThree = "https://www.ctc.org.hk/chim/觀音籤-第三十三籤/";

export const fortuneStickEditionsArticle: JournalSourceArticle = {
  slug: "fortune-stick-number-and-edition",
  relatedSlug: "how-to-ask-fortune-sticks",
  publishedAt: "2026-09-20",
  // Last shared edition. The three revised translations are dated in editorial-updates.
  updatedAt: "2026-12-21",
  zhTwReplacements: [
    ["簽", "籤"], ["鐘離", "鍾離"], ["在線抽籤", "線上抽籤"],
    ["鏈接", "連結"], ["典故里", "典故裡"], ["“", "「"], ["”", "」"],
    ["網上找到", "網路上找到"], ["當前籤系", "所選的籤系"], ["按頁面標出的範圍輸入整數", "依頁面標示的範圍輸入整數"],
  ],
  translations: {
    en: {
      title: "How to Match a Guanyin Fortune Stick Number to the Right Poem",
      description: "Was it Guanyin 33 or 10? Compare the lamp and jade verses, then see which words come from the Chinese edition, the English retelling and the optional AI reading.",
      topic: "Finding your fortune-stick poem",
      introduction: "You wrote down “Guanyin 33” and remember someone carrying a lamp in search of fire. Now the poem on your screen is about jade. Did you copy the number wrong? Keep your note. In the Hong Kong Chinese Temples Committee edition, the two opening lines differ by a single character.",
      takeaway: "In this edition the lamp appears in No. 10. No. 33 asks who will recognise the treasure. Compare the third lines before you change a number on a slip from another temple.",
      sections: [
        {
          id: "step-1", title: "1. What to keep from the paper slip",
          paragraphs: ["You can jump straight to the two poems or check who wrote the reading. If you still have the slip, keep these four details. Your question can stay private."],
          links: [{ text: "the two poems", href: "#step-5" }, { text: "who wrote the reading", href: "#step-6" }],
          table: { headings: ["Detail", "What to keep"], rows: [
            ["Source", "The temple and town, or the booklet and publisher."],
            ["Collection", "The name printed above the verse, such as Guanyin or Wong Tai Sin."],
            ["Number", "Copy any characters beside the number too."],
            ["Text", "The opening line, a distinctive phrase further down and the story title. Keep all four lines if you can."],
          ] },
        },
        {
          id: "step-2", title: "2. Why do Guanyin editions differ?",
          paragraphs: [
            "The Chinese Temples Committee in Hong Kong compared several circulating editions. Its editors found differences in the wording, the grades and even the people named in the stories. They published their choices as a reference and left room for local versions.",
            "A booklet and a website can both offer 100 Guanyin fortune sticks and still put a verse under different numbers. If you want the exact poem from your visit, start with the booklet or archive of the temple that issued your slip.",
          ],
          sources: [{ label: "Chinese Temples Committee on how it edited the texts (Chinese)", href: committee }],
        },
        {
          id: "step-3", title: "3. Two collections, two different first sticks",
          paragraphs: [
            "Try looking up just “fortune stick 1”. A story about Zhongli and a story about Lord Jiang can both turn up. The collection name on your slip tells you which one to open.",
            "The links below go to the two publishers. Compare the headings first, then the lines of the poems. The English glosses in this table are ours.",
          ],
          table: { headings: ["Collection", "Story on No. 1"], rows: [
            ["Chinese Temples Committee · Guanyin", "鍾離成道 · Zhongli attains the Dao"],
            ["Sik Sik Yuen · Wong Tai Sin", "姜公封相 · Lord Jiang is appointed"],
          ] },
          sources: [{ label: "Guanyin No. 1 (Chinese)", href: guanyinOne }, { label: "Wong Tai Sin No. 1 (Chinese)", href: wongOne }],
        },
        {
          id: "step-4", title: "4. What if the words on the screen are different?",
          paragraphs: ["Search for the collection name and a few consecutive characters from the slip in quotation marks. A photo can help you check a faint character. Crop out any private writing before asking anyone to read it."],
          steps: [
            "Same poem, different advice? Put the explanations aside and compare the lines themselves.",
            "One character differs? Mark it in your notes and keep both versions intact.",
            "Different poem? Check the collection and try a phrase from the middle of the verse.",
            "Only a number left? Ask the issuing temple for its list. A new draw gives you a new number and leaves the old one unresolved.",
          ],
        },
        {
          id: "step-5", title: "5. The lamp and the jade in Guanyin 10 and 33",
          paragraphs: [
            "Compare Guanyin No. 10 with Guanyin No. 33. Both carry the grade 中籤 (Middle). Look at the opening lines, 石藏無價寶和珍 and 內藏無價寶和珍. Only the first character changes, from 石 (stone) to 內 (within). The last six characters alone fit both poems.",
            "Now read line three. In No. 10 someone carries a lamp to look for fire (宛如持燈更覓火). In No. 33 the speaker waits for someone with a discerning eye (不如等待高人識). An older DestinyPixel entry for 33 used the lamp image. That is why the source note now points to 10. Keep the number from your own temple alongside the match in this edition.",
          ],
          links: [
            { text: "Guanyin No. 10", href: "/sticks?type=guanyin&number=10#oracle-reading" },
            { text: "Guanyin No. 33", href: "/sticks?type=guanyin&number=33#oracle-reading" },
          ],
          sources: [{ label: "Committee text for No. 10", href: guanyinTen }, { label: "Committee text for No. 33", href: guanyinThirtyThree }],
        },
        {
          id: "step-6", title: "6. Who wrote the words below the poem?",
          paragraphs: [
            "Read the English entry for No. 33 with the question box empty. Under “Practical advice” you’ll see “What do friends keep coming to you for help with?” That question is already part of the entry. It appears before you ask AI for anything.",
            "The poem leaves the treasure unnamed. Our question invites you to think of a skill you take for granted. Perhaps friends always send you a draft when they can’t quite get the tone right. That’s one way to read the jade image.",
            "Scroll to “Source note” at the bottom of the result. The words “Free English rendering” mean we’ve retold the poem in English. If you need to quote the verse, use the Chinese text in the linked edition.",
            "Looking for a random modern poem? A Guanyin draw here picks one of 100 numbered lots. The conversational language comes from the commentary and the English retelling.",
          ],
          table: { headings: ["On Guanyin 33", "Where the words come from"], rows: [
            ["Sign text", "The Chinese view gives the Committee’s verse. The English version begins “Priceless things lie inside.” That wording is ours."],
            ["Plain reading and Practical advice", "Our commentary and question. The example about friends is a present-day reading of the image."],
            ["AI interpretation", "The initial invitation is a prompt. Select “Interpret with my question” to request a reading about your topic."],
          ] },
          links: [{ text: "English entry for No. 33", href: "/sticks?type=guanyin&number=33#oracle-reading" }],
        },
        {
          id: "step-7", title: "7. How to look up a number without drawing again",
          paragraphs: [
            "Open the fortune-stick tool. Guanyin, Guandi and Wong Tai Sin each run from 1 to 100 here. Yuelao and the Wealth Gods run from 1 to 60. The Guanyin index also lists the opening lines and links to the Chinese sources.",
            "For a new draw, the browser picks a number from the collection you choose. Your question plays no part in the selection. For a temple visit, follow the instructions at that temple. Opening its online archive simply lets you read the texts.",
          ],
          links: [{ text: "fortune-stick tool", href: "/sticks" }, { text: "Guanyin index", href: "/sticks/guanyin" }],
          steps: [
            "Choose the collection printed on the paper.",
            "Select “I have a number” and enter a whole number in the range shown.",
            "Select “Find this stick”. You can leave the question blank.",
            "Check the poem and the “Source note”. If you see “Symbolic image” instead of a verse, look in the named collection for the original wording.",
          ],
          sources: [{ label: "Chinese Temples Committee lookup (Chinese)", href: committee }],
        },
        {
          id: "step-8", title: "8. What can an AI reading add?",
          paragraphs: [
            "Suppose you’re wondering whether to offer to edit the next issue of a newsletter. You could ask, “How could I let the editor see a sample of my work?” The optional AI reading can connect that question to the person who recognises the treasure in No. 33. Only the editor can tell you whether they need help.",
            "A request uses the selected entry, topic and any question you enter. If the AI service is unavailable, you may see a standard reading instead. Leave out names and private details. The tool cannot inspect your paper or identify its edition for you. See the question-writing guide for more examples and Product facts for how the tool works. DestinyPixel prepared this guide with AI assistance. The linked publishers provide the source texts.",
          ],
          links: [{ text: "question-writing guide", href: "/journal/how-to-ask-fortune-sticks" }, { text: "Product facts", href: "/product-facts" }],
          sources: [{ label: "DestinyPixel collections and source notes", href: "/sticks" }, { label: "Guanyin lookup guide", href: "/learn/guanyin-fortune-sticks" }],
        },
      ],
      action: { label: "Look up a fortune stick by number", href: "/sticks" },
    },
    zh: {
      title: "同一个观音签号，怎么查到的诗不一样？",
      description: "明明记得有人提着灯找火，查观音第 33 签却读到了一块玉。对照第 10 签和第 33 签的第三句，再看签文来源，分清原诗、本站白话、英文意译和可选的 AI 解读。",
      topic: "核对签号与签诗",
      introduction: "假如你在纸上记了“观音三十三”，还记得诗里有个人提着灯找火。回家一查，怎么讲起了玉？先别急着改号码。翻开香港华人庙宇委员会的《观音签》，你会发现，这两首诗开头七个字，竟然有六个一样。",
      takeaway: "在这本签书里，提灯找火的是第 10 签，等人识宝的是第 33 签。把两首诗读到第三句，就分得清了。手里的纸签若出自别处，原来的号码也留着。",
      sections: [
        {
          id: "step-1", title: "1. 纸签上，哪几样值得记下来？",
          paragraphs: ["想找那盏灯，可以先看两首诗的对照。想知道白话是谁写的，直接看结果页的三个栏目。手里还有纸签，记下这四样就够了。问了什么，留给自己。"],
          links: [{ text: "两首诗的对照", href: "#step-5" }, { text: "结果页的三个栏目", href: "#step-6" }],
          table: { headings: ["看哪里", "记什么"], rows: [
            ["出处", "庙名和所在地。若用的是签书，就记书名和编印者。"],
            ["签系", "抄下诗上方的名称，比如观音、关帝或黄大仙。"],
            ["号码", "数字旁边还有字，也一起抄下来。"],
            ["诗句", "记下首句、后面最有印象的一句和典故名。能抄全诗更好。"],
          ] },
        },
        {
          id: "step-2", title: "2. 都叫观音签，为什么会有好几个版本？",
          paragraphs: [
            "香港华人庙宇委员会整理签书时，对照了市面上的几个版本。编者发现，有的诗句用字不同，有的连签等和典故里的人物都有出入。委员会把自己的修订本留给大家参考，也尊重各地原有的讲法。",
            "两本书封面都写着“观音一百签”，同一首诗也可能排在不同的位置。想找回当天那张纸上的原文，最好先查那座庙自己印的签书。",
          ],
          sources: [{ label: "华人庙宇委员会的签文编订说明", href: committee }],
        },
        {
          id: "step-3", title: "3. 两支第一签，讲的是谁？",
          paragraphs: [
            "只记下“第一签”，一查可能读到钟离成道，也可能读到姜公封相。看看纸签抬头写的是观音还是黄大仙，就能先分出这两支。",
            "下方两条链接分别通往华人庙宇委员会和啬色园。打开后，先看典故名，再读签诗。除了号码恰好相同，讲的故事和诗句都不一样。",
          ],
          table: { headings: ["出处与签系", "第一签的典故"], rows: [
            ["华人庙宇委员会 · 观音签", "钟离成道"],
            ["啬色园 · 黄大仙签", "姜公封相"],
          ] },
          sources: [{ label: "观音第一签", href: guanyinOne }, { label: "黄大仙第一签", href: wongOne }],
        },
        {
          id: "step-4", title: "4. 网上找到的诗对不上，怎么查？",
          paragraphs: ["从签纸上挑几个连在一起的字，加上引号，和签系名称一起搜。碰到看不清的字，可以放大照片比对。请人帮忙认字时，记得遮住自己的名字和问的事。"],
          steps: [
            "诗句一样，解法不同。先把诗读一遍，再看两种解法各自抓住了哪一句。",
            "只有一两个字不同。圈出差异，分别记下出处，两份原文都留着。",
            "整首诗都不同。再看一眼签系，换诗中间一句试试。",
            "只剩一个号码。问问发签的庙里能否查到签本。重新抽一次，只会多一个待查的号码。",
          ],
        },
        {
          id: "step-5", title: "5. 观音第 10 签和第 33 签，哪一首写了灯？",
          paragraphs: [
            "打开观音第 10 签，再看观音第 33 签。两支都是中签。第 10 签开头是「石藏無價寶和珍」，第 33 签是「內藏無價寶和珍」。一个“石”，一个“內”，后面六个字一模一样。",
            "读到第三句，画面就分开了。第 10 签写「宛如持燈更覓火」，手里明明提着灯，还四处去找火。第 33 签写「不如等待高人識」，珍宝已经有了，等的是识货的人。本站旧版第 33 签也用过提灯找火的说法，所以现在这支签的来源说明里，特意请读者回看第 10 签。",
          ],
          links: [
            { text: "观音第 10 签", href: "/sticks?locale=zh&type=guanyin&number=10#oracle-reading" },
            { text: "观音第 33 签", href: "/sticks?locale=zh&type=guanyin&number=33#oracle-reading" },
          ],
          sources: [{ label: "华人庙宇委员会 · 第十签", href: guanyinTen }, { label: "华人庙宇委员会 · 第三十三签", href: guanyinThirtyThree }],
        },
        {
          id: "step-6", title: "6. 签诗下面那句“朋友遇到什么难题”，是谁写的？",
          paragraphs: [
            "打开第 33 签的解意，问题留空，也能在“行动建议”里读到这句话。“朋友遇到什么难题，总爱来找你帮忙？”这是本站为这支签写好的提问。",
            "诗里说有宝，却没说你有什么本事。比如，朋友写信婉拒别人的邀请，每次都请你帮忙看看语气。你觉得改两个字很平常，朋友偏偏看重这一点。这里就把那块玉读成了你习以为常的本事。",
            "把结果翻到最下方，找“签文来源”。英文页同一处写着“Source note”。其中的“Free English rendering”说明英文按诗意来写。想引用签诗，可以点开上面的委员会原文，照原字抄。",
            "这里能抽到现代诗吗？选观音签，抽到的是这本签书里的一个号码。读起来像朋友在跟你说话的那几句，是随签附上的白话。",
          ],
          table: { headings: ["第 33 签上的栏目", "文字从哪里来"], rows: [
            ["本签签文", "中文保留委员会版本的诗句。英文栏叫“Sign text”，由本站意译。"],
            ["白话签意、行动建议", "本站写的解说和提问。朋友来请你帮忙这件事，原诗里没有写。"],
            ["AI 合参解读", "起初只有一段操作提示。点“结合问题解读”后，系统才会把你选的主题和这支签放在一起解读。"],
          ] },
          links: [{ text: "第 33 签的解意", href: "/sticks?locale=zh&type=guanyin&number=33#oracle-reading" }],
        },
        {
          id: "step-7", title: "7. 已有签号，怎么查原来那支？",
          paragraphs: [
            "打开抽签工具，观音、关帝、黄大仙可查 1 到 100 号，月老与财神可查 1 到 60 号。这是本站的范围。想按诗句找观音签，也可以翻观音签目录，逐支看首句和出处。",
            "选“在线抽签”，浏览器会从当前签系中随机抽一个号码。写下的问题不参与选号。想去庙里求签，跟着当地的指引走。打开庙方的签文查询页，查到的是已刊出的文字。",
          ],
          links: [{ text: "抽签工具", href: "/sticks?locale=zh" }, { text: "观音签目录", href: "/sticks/guanyin?locale=zh" }],
          steps: [
            "照签纸上的名称选签系。",
            "点“已有签号”，按页面标出的范围输入整数。",
            "点“查这支签”。问题可以空着。",
            "对照诗句，再看“签文来源”。如果页面写着“本站意象”，要找原诗，还得回到对应的签本去查。",
          ],
          sources: [{ label: "华人庙宇委员会签文查询", href: committee }],
        },
        {
          id: "step-8", title: "8. 什么时候用得上 AI 解读？",
          paragraphs: [
            "假如你想给一份刊物做文字编辑，读到「不如等待高人識」，也许会想问“怎么让主编看到我改稿的本事？”可以带着这个问题请 AI 解签。至于刊物眼下缺不缺人，得问主编才知道。",
            "点解读时，系统会用到这支签、所选主题和你填的问题。省去姓名和私人细节就好。AI 服务暂时不可用时，页面可能显示预先写好的解说。它看不到你手里的纸签，没法替你鉴定版本。想换个问法，可以看抽签提问指南。工具能做什么，见产品事实页。本文由 DestinyPixel 借助 AI 编写，文中的核对方法和生活例子由本站提供。",
          ],
          links: [{ text: "抽签提问指南", href: "/journal/how-to-ask-fortune-sticks?locale=zh" }, { text: "产品事实页", href: "/product-facts?locale=zh" }],
          sources: [{ label: "本站签系与来源说明", href: "/sticks?locale=zh" }, { label: "观音查签指南（英文）", href: "/learn/guanyin-fortune-sticks" }],
        },
      ],
      action: { label: "选签系，按号码查签", href: "/sticks?locale=zh" },
    },
  },
};

export const fortuneStickEditionsRussian: JournalTranslation = {
  title: "Версии жребиев Гуаньинь: как найти текст по номеру",
  description: "Как найти стих Гуаньинь по номеру и версии? Сверьте источник и узнайте, чем поиск храмового текста отличается от нового онлайн-жребия и посещения храма.",
  topic: "Как найти текст своего жребия",
  introduction: "Вы принесли из храма листок, ввели его номер в поиск и получили три разных ответа. На одной странице — древний учёный, на другой — обещание встречи, а на третьей даже стих не похож на ваш. Прежде чем выбирать приятное толкование, установите текст: к какому сборнику и изданию относится этот номер? Если вы ещё не тянули жребий, сначала выберите, что хотите сделать. Найти текст уже полученного листка, вытянуть новый жребий онлайн и принять участие в храмовом ритуале — разные задачи. Раздел 6 поможет выбрать следующий шаг.",
  takeaway: "Номер указывает место внутри сборника, а не универсальный смысл. Сначала сверьте источник, название сборника, номер и слова, затем читайте объяснение.",
  sections: [
    {
      id: "step-1", title: "1. Сохраните четыре детали с храмового листка",
      paragraphs: ["Запрос «жребий 33» не содержит самого важного для поиска исходного текста. Пока листок у вас, запишите четыре детали. Достаточно личной заметки: публиковать фотографию и свой вопрос не нужно."],
      table: { headings: ["Деталь", "Что сохранить"], rows: [
        ["Источник", "Название храма, город, книгу или издателя, указанных на листке."],
        ["Сборник", "Название традиции, например Гуаньинь, Гуаньди или Вонг Тай Син."],
        ["Номер", "Номер в исходном виде и дополнительные знаки рядом с ним."],
        ["Текст", "Первую строку, по возможности весь стих, а также название истории."],
      ] },
    },
    {
      id: "step-2", title: "2. Почему существуют разные версии жребиев Гуаньинь?",
      paragraphs: ["Комитет китайских храмов Гонконга прямо отмечает различия между распространёнными текстами Гуаньинь. Его редакционное предисловие представляет исправления как справочное дополнение к существующим версиям, а не замену всем местным изданиям.", "Поэтому «100 китайских палочек для гадания» обозначает размер сборника, но не устанавливает текст вашего листка. Даже одинаковое имя божества не подтверждает совпадение изданий. Сравните слова и указанный источник. Изменённый иероглиф, другое название истории и совершенно иной стих — разные случаи. Не стоит автоматически считать их ни обманом, ни несущественной особенностью перевода."],
      sources: [{ label: "Комитет китайских храмов: о версиях текста (на китайском)", href: committee }],
    },
    {
      id: "step-3", title: "3. Реальный пример: два сборника, один номер",
      paragraphs: ["Сравните официальные страницы ниже. Первый жребий Гуаньинь у Комитета китайских храмов связан с обретением Дао Чжунли; первый жребий Вонг Тай Сина на сайте Сик Сик Юэнь — с назначением Цзян-гуна. Номер одинаков, но сборник, название истории и стих различаются. Перед нами два сборника, а не два перевода одного стихотворения.", "Это пример установления источника, а не оценка храмов и не толкование вашего жребия. Полный текст доступен по ссылкам. Если на листке указан Гуаньинь, страница первого жребия Вонг Тай Сина не объясняет его только потому, что номер совпал."],
      table: { headings: ["Издатель и сборник", "История жребия № 1"], rows: [
        ["Комитет китайских храмов · Гуаньинь", "鍾離成道 · Чжунли обретает Дао"],
        ["Сик Сик Юэнь · Вонг Тай Син", "姜公封相 · Цзян-гун получает назначение"],
      ] },
      sources: [{ label: "Официальный жребий Гуаньинь № 1 (китайский)", href: guanyinOne }, { label: "Официальный жребий Вонг Тай Сина № 1 (китайский)", href: wongOne }],
    },
    {
      id: "step-4", title: "4. Что делать, если найденный стих не совпадает?",
      paragraphs: ["Ищите название храма или сборника вместе с номером и точной фразой с листка. Если не получается ввести китайские знаки, попросите помочь с короткой строкой и сохраните изображение для проверки. Программа распознавания текста тоже может ошибиться: её результат нужно сверить с бумагой."],
      steps: [
        "Один стих, разные объяснения: возможно, это разные интерпретации. Проверьте, как каждая опирается на полный текст.",
        "Похожие строки с отдельными отличиями: запишите различия и проверьте источники. Не соединяйте их незаметно в новый «оригинал».",
        "Один номер, совершенно разные стихи: снова проверьте сборник и издание. Не подменяйте один текст другим.",
        "Сохранился только номер: по возможности обратитесь в выдавший листок храм или к его книге. Без дополнительных сведений исходный текст остаётся неустановленным.",
      ],
    },
    {
      id: "step-5", title: "5. Как читать стих после проверки?",
      paragraphs: ["Прочитайте стих целиком, прежде чем переходить к оценке удачи или современному заголовку. Сначала опишите происходящее в его образах. Затем найдите изменение, условие или действие: поворачивается ли ситуация, кто-то ждёт или приходит помощь? После этого прочитайте историю и комментарий именно этого издания. Название может указывать на культурный контекст, который теряется при буквальном переводе.", "Лишь затем свяжите текст со своим вопросом. Например, при выборе работы отделите содержание стиха от сведений, которые ещё нужно получить у работодателя. Запишите образ, возможное прочтение и один неизвестный факт. Это наше упражнение для чтения, а не обязательный храмовый ритуал. Благоприятная оценка не означает численную вероятность успеха, а трудный образ не доказывает, что случится беда."],
    },
    {
      "id": "step-6",
      "title": "6. Онлайн-жребий и храмовый ритуал — одно и то же?",
      "paragraphs": [
        "Поиск по номеру позволяет найти текст, онлайн-жребий даёт новый результат, а посещение храма позволяет участвовать в его практике. Например, архив Комитета китайских храмов предоставляет доступ к опубликованным текстам по номеру. Открыть такой стих — не значит вытянуть новый жребий. Сначала определите свою задачу, затем выбирайте сайт и читайте результат.",
        "Чтобы вытянуть новый жребий на DestinyPixel, откройте инструмент жребиев, выберите сборник и тему, затем нажмите кнопку вытягивания. Браузер случайно выбирает номер в диапазоне этого сборника и показывает существующую запись. Текст вопроса не участвует в выборе номера, и ИИ его не выбирает. Необязательная кнопка ИИ используется после этого: объяснение связывает показанную запись с вашей темой и вопросом. Читать запись и примечание об источнике можно без ИИ. Дополнительные сведения помогают сделать объяснение уместнее, но не доказывают большей точности предсказания.",
        "Если у вас уже есть храмовый листок, сохраните его для сверки. Допустим, на нём указан жребий Гуаньинь № 33, а на сайте написаны другие слова. Новый онлайн-жребий не поможет установить исходный стих. Сначала используйте список проверки текста, а затем инструкцию поиска по номеру, если хотите сравнить запись DestinyPixel. Сейчас задача — установить текст, а не найти более приятный ответ. Это условный пример поиска, а не цитата из конкретной версии жребия № 33 и не история читателя.",
        "Для участия в ритуале на месте обратитесь к указаниям выбранного храма или спросите его сотрудников о порядке действий. Это руководство не задаёт единую для всех храмов последовательность, способ подтверждения или число повторений. DestinyPixel — независимый символический опыт, а не дистанционная услуга этого храма и не полное храмовое издание. Эти практические различия не определяют религиозный смысл жребия для читателя; они помогают понять, что именно вы делаете и что можно установить по источнику."
      ],
      "table": {
        "headings": [
          "Ваша задача",
          "С чего начать"
        ],
        "rows": [
          [
            "Прочитать уже полученный листок",
            "Найдите архив или книгу выдавшего его храма. Сверьте сборник, номер и слова; при расхождении сохраните вопрос открытым до проверки источника."
          ],
          [
            "Вытянуть новый жребий онлайн",
            "Выберите инструмент, который указывает сборник и источники. На DestinyPixel сначала вытяните жребий и прочитайте примечание, затем при желании запросите объяснение ИИ с учётом вопроса."
          ],
          [
            "Принять участие в храме",
            "Следуйте актуальным указаниям этого храма. Сохраните листок и сведения об источнике для дальнейшего поиска или обсуждения текста."
          ]
        ]
      },
      "links": [
        {
          "text": "инструмент жребиев",
          "href": "/sticks?locale=ru"
        },
        {
          "text": "список проверки текста",
          "href": "#step-4"
        },
        {
          "text": "инструкцию поиска по номеру",
          "href": "#step-7"
        }
      ],
      "sources": [
        {
          "label": "Комитет китайских храмов: поиск опубликованных текстов (китайский)",
          "href": "https://www.ctc.org.hk/chim-search/"
        }
      ]
    },
    {
      id: "step-7", title: "7. Как найти номер на DestinyPixel?",
      paragraphs: ["Откройте инструмент жребиев. Диапазоны сайта — 1–100 для Гуаньинь, Гуаньди и Вонг Тай Сина, 1–60 для Юэлао и богов богатства. Это устройство продукта, а не всех храмовых сборников. В указателе Гуаньинь сверяйте первые строки всех ста стихов по ссылкам на сборник Комитета китайских храмов Гонконга. В других коллекциях источники отличаются.", "Для проверки номера не нужно тянуть новый жребий или обращаться к ИИ. Смена языка также не гарантирует построчный перевод: некоторые языковые версии используют современную адаптацию там, где китайская показывает традиционный текст. Если нужен точный перевод вашего листка, сначала сравните источники."],
      links: [{ text: "инструмент жребиев", href: "/sticks?locale=ru" }, { text: "указателе Гуаньинь", href: "/sticks/guanyin?locale=ru" }],
      steps: [
        "Сначала выберите сборник, затем вводите номер.",
        "Нажмите «Знаю номер» и введите целое число в указанном диапазоне.",
        "Нажмите «Найти жребий», прочитайте результат и примечание «Источник».",
        "Сверьте слова с листком. Одинаковый номер открывает нашу запись, но не подтверждает её тождество вашему документу.",
      ],
    },
    {
      id: "step-8", title: "8. Что добавляет необязательное объяснение ИИ?",
      paragraphs: ["Кнопка ИИ связывает показанную запись с указанными вами темой и вопросом. Она не находит невидимую храмовую книгу и не рассматривает листок у вас в руках. Если запись — современное размышление, ответ остаётся интерпретацией этого размышления. Уверенный язык ИИ не устраняет различия между исходными текстами.", "Установив текст, сохраните его источник, вопрос и один пункт для проверки в жизни. Для нового вопроса пригодится руководство по формулировке; факты о продукте описывают возможности инструментов. Этот список проверки и метод чтения — оригинальный редакционный материал DestinyPixel, подготовленный с помощью ИИ. Официальные ссылки подтверждают приведённые примеры источников, а не одобрение нашего сайта этими организациями."],
      links: [{ text: "руководство по формулировке", href: "/journal/how-to-ask-fortune-sticks?locale=ru" }, { text: "факты о продукте", href: "/product-facts?locale=ru" }],
      sources: [{ label: "DestinyPixel: сборники и примечания об источниках", href: "/sticks?locale=ru" }, { label: "Инструмент Гуаньинь и границы поиска (английский)", href: "/learn/guanyin-fortune-sticks" }],
    },
  ],
  action: { label: "Выбрать сборник и найти номер", href: "/sticks?locale=ru" },
};
