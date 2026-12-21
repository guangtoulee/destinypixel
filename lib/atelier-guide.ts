import type { EnergyElement } from "./energy-style";
import type { ReportLocale } from "./report-i18n";

export type CrystalChartCopy = {
  title: string;
  intro: string;
  element: string;
  stones: string;
  colors: Record<EnergyElement, string>;
  pairing: Record<EnergyElement, string>;
  download: string;
  link: string;
  copied: string;
  chartNote: string;
};

type AtelierGuide = {
  chart: CrystalChartCopy;
  title: string;
  intro: string[];
  lessons: { title: string; body: string }[];
  faqTitle: string;
  faqs: { q: string; a: string }[];
  note: string;
  source: string;
  learn: string;
  discover: string;
};

export const atelierGuides: Record<ReportLocale, AtelierGuide> = {
  en: {
    chart: {
      title: "Five Elements crystal color chart",
      intro: "Pick an element to see its beads in the builder. You can switch palettes as often as you like and keep every bead you have already placed. These are DestinyPixel’s design groupings. Other guides may place the same stone in a different color family.",
      element: "Element and color",
      stones: "Crystals and pairing ideas",
      colors: {
        Metal: "White, silver, gold",
        Wood: "Leaf and moss green",
        Water: "Blue and violet",
        Fire: "Red and orange",
        Earth: "Honey and brown",
      },
      pairing: {
        Metal: "Slip clear quartz between two dark beads to give each its own outline. Try hematite instead for a quieter, graphite edge.",
        Wood: "Bracket a single striped malachite bead with pale prehnite. Let the pattern stand out before adding a second stripe.",
        Water: "Use deep blue lapis lazuli as a base. Add aquamarine near the clasp or knot for a lighter break in the circle.",
        Fire: "Put carnelian beside garnet for a gradual shift from orange to wine red. Separate them with clear quartz for stronger contrast.",
        Earth: "Repeat tiger’s eye at two opposite points. Soft brown smoky quartz makes a subtle bridge into a run of yellow jasper.",
      },
      download: "Download color chart",
      link: "Copy chart link",
      copied: "Chart link copied",
      chartNote: "A symbolic color guide for design. No healing or other effects are promised.",
    },
    title: "How to plan a bracelet you will wear",
    intro: [
      "Start with a sleeve or watch you wear every week. What color could sit next to it? Choose a base stone for that color, a second stone to mark the rhythm and one detail that you want to notice when you look down. You can build the whole bracelet around that small decision.",
      "The Five Elements, or Wu Xing, give you five ways to browse the palette. If you came here from a BaZi reading, the selected element simply opens a tray of stones. You can start with that tray or choose All to work by eye. No birth details are needed.",
    ],
    lessons: [
      {
        title: "Compare two rhythms with exactly the same beads",
        body: "On an empty board, tap Try 9 beads. Read clockwise from the top. You will see three lapis lazuli, one clear quartz, three more lapis, one more quartz and a tiger’s eye. Save the image, then clear the board. Place the same six blue beads together, followed by two clear beads and the brown one. Your palette shows exactly the same proportions both times. Look at how the second layout gives the small group of light beads a much stronger presence.",
      },
      {
        title: "Turn a nine-bead sketch into an eighteen-bead design",
        body: "Choose 10 mm and a target count of 18 under Adjust fit. Start with the nine-bead sample and repeat its sequence once by hand. The tiger’s eye accents now sit opposite one another. For a single focal point, replace the final brown bead with another blue one. Save both versions and compare them at the size of your wrist. A small difference on a large preview can disappear when you see the design at arm’s length.",
      },
      {
        title: "Adapt the pattern when the bead count changes",
        body: "Suppose your preferred fit has 17 spaces. Two identical nine-bead blocks will no longer fit. Try one focal stone at the top and eight beads on either side. Write down an eight-bead sequence and enter it in reverse order for the second half. This puts the matching beads next to one another across the bottom of the circle. When you lower the target count on a full board, the builder removes beads from the end. Undo brings back the previous count and order together.",
      },
      {
        title: "Take the sketch to a maker",
        body: "Open Your palette to check the sequence and count each type of bead. Save the PNG with the size and target count you chose. If the board still has empty spaces, decide how to fill them before ordering. Ask the maker to confirm the finished inner circumference, the exact bead diameter and whether the cord, spacers or clasp need extra room. Two batches of the same named stone can differ in color and markings, so ask to see the actual beads together in daylight.",
      },
    ],
    faqTitle: "Crystal bracelet questions",
    faqs: [
      {
        q: "Do I need a missing element crystal bracelet or a favorable element (Yong Shen)?",
        a: "You can make a bracelet without either. A missing element describes what a particular BaZi count leaves out. Yong Shen is an interpretation of the chart. For example, the classical Zi Ping Zhen Quan considers the Day Master in relation to the birth month. A zero in a tally alone cannot settle that question. If a reading suggests Wood, try a green focal bead and see how it looks with your usual clothes. The builder does not determine your Yong Shen.",
      },
      {
        q: "Why does the chart put amethyst under Water?",
        a: "Our studio groups its purple shade with the cool blues of lapis and aquamarine. The label helps you find a color on this board. A different tradition or jeweler may group purple with Fire. If you are following another palette, select All, find the stone by name and use the combination you prefer.",
      },
      {
        q: "Should the bracelet contain 20% of each element?",
        a: "There is no target score. The percentages count the beads you have placed. For instance, four jade beads and one garnet give 80% Wood and 20% Fire, even with most of the ring empty. A single bright red bead can draw more attention than four quiet green ones. Trust what you see when judging the balance.",
      },
      {
        q: "What can I send to a friend or jeweler?",
        a: "Download image on the bracelet board saves your arrangement, including any open slots. Download color chart saves a separate reference card showing all five families. The chart link opens the public table in this language. It contains no birth information and will not recreate your bead sequence. Save the bracelet image before leaving the page if you want to return to the same design.",
      },
    ],
    note: "These pairings are aesthetic and symbolic. A bracelet cannot diagnose or treat a medical condition. No health benefit, change in fortune or other outcome is guaranteed.",
    source: "Source for Yong Shen · Zi Ping Zhen Quan, chapter 8 (Chinese)",
    learn: "Explore the tool guides",
    discover: "Find your Day Master",
  },
  zh: {
    chart: {
      title: "五行颜色与水晶对照表",
      intro: "点五行名称，回到选珠盘查看对应晶石。换色时，已放好的珠子会保留。表中归类是 DestinyPixel 的设计参考，同一种晶石在其他资料里可能分到不同的色系。",
      element: "五行与颜色",
      stones: "晶石与搭配建议",
      colors: {
        Metal: "白、银、金",
        Wood: "嫩绿、苔绿",
        Water: "蓝、紫",
        Fire: "红、橙",
        Earth: "蜜黄、棕色",
      },
      pairing: {
        Metal: "两颗深色珠之间放一颗白水晶，轮廓会更清楚。想让分界柔和些，可以换成石墨色的赤铁矿。",
        Wood: "一颗带条纹的孔雀石，两边各放一颗浅色葡萄石。先看清这一处纹理，再决定是否重复。",
        Water: "用深蓝的青金石铺底，靠近绳结或扣头的位置放一颗海蓝宝，让深色中透出一点亮。",
        Fire: "红玉髓贴着石榴石，可以从橙红过渡到酒红。中间穿一颗白水晶，两种红会更分明。",
        Earth: "把两颗虎眼石放在相对的位置。用浅棕色茶晶过渡，再接上一段黄碧玉。",
      },
      download: "下载五行对照卡",
      link: "复制对照表链接",
      copied: "已复制对照表链接",
      chartNote: "五行配色仅供设计参考，不承诺疗效或运势改变。",
    },
    title: "配一条自己愿意常戴的手串",
    intro: [
      "看看常穿的袖口，或每天戴的表。什么颜色放在旁边最合眼？先选一种主色，再挑一种颜色定节奏，最后留一处低头就能看到的小细节。",
      "从八字日柱页过来时，选珠盘会先展示对应的五行色系。可以从中选珠，也可以点「全部」按喜好自由搭配。设计手串无需填写出生资料。",
    ],
    lessons: [
      {
        title: "同样的九颗珠，试两种节奏",
        body: "清空珠盘，点「试配 9 颗」。从顶部顺时针数，先是三颗青金石、一颗白水晶，再重复一遍，最后接一颗虎眼石。下载图片后清空重排，把六颗青金石连在一起，再接两颗白水晶和一颗虎眼石。打开「配色与珠序」，两版的五行占比完全一样。对比一下，两颗浅色珠相邻时，视线是不是更容易落在这里？",
      },
      {
        title: "把九颗示例延伸成十八颗整串",
        body: "在「调整尺寸」里选 10 毫米、18 颗。先放入九颗示例，再手动照着珠序重复一遍，虎眼石正好分布在圆环两端。想只留一个焦点，可以把最后一颗虎眼石改成青金石。保存两版图片，缩放到接近手腕的大小再看。大图上很醒目的变化，戴到手上未必明显。",
      },
      {
        title: "改成十七颗，怎样排得对称？",
        body: "十七颗放不下两组九颗。可以先在顶端放一颗主珠，左右各留八颗。把八颗的顺序写下来，排完一遍，再按相反顺序排一次，底部就会有两颗一样的珠子相邻。珠盘已满时调低目标颗数，系统会从末尾移除多出的珠子。点「撤销」可以一起恢复原来的颗数和珠序。",
      },
      {
        title: "拿着设计图找师傅前，核对这几项",
        body: "展开「配色与珠序」，确认珠子的先后和数量，按选好的珠径与目标颗数下载图片。有空位时，先想好如何补齐。让师傅核对成品内周长、实际珠径以及绳结、隔片或扣头需要的空间。同名晶石也会有色差和纹理变化，最好看看整组实物在自然光下的样子。",
      },
    ],
    faqTitle: "手串配色常见问题",
    faqs: [
      {
        q: "五行水晶手串该补缺，还是按喜用神选？",
        a: "两种都可以不选。缺某一行，描述的是一种八字统计方式下没出现的元素。用神涉及对命局的具体解读。例如《子平真诠》讨论用神时，会把日干与月令放在一起看。单凭某一项是零，无法定出用神。若已有解读建议用木，可以先挑一颗绿色主珠，看看和常穿的衣服是否协调。工坊本身不推算用神。",
      },
      {
        q: "为什么这里把紫水晶归到水？",
        a: "工坊把紫色和青金石、海蓝宝的冷蓝色放在一起，找颜色更方便。其他资料也可能把紫色归到火。若你习惯另一种分法，点「全部」，按晶石名称挑选即可。",
      },
      {
        q: "金木水火土各占 20% 才算平衡吗？",
        a: "没有达标分数。占比只统计已放入的珠子。比如四颗翡翠加一颗石榴石，即使珠盘还有很多空位，也会显示木 80%、火 20%。一颗鲜红的珠子，有时比四颗素绿的珠子更抢眼。最后按实际观感来选就好。",
      },
      {
        q: "想给朋友或师傅看，应该发哪张图？",
        a: "珠盘下的「下载图片」会保存当前排列，空位也会保留。「下载五行对照卡」则保存五种色系的参考图。复制对照表链接，只会打开当前语言的公开表格，不含出生信息，也不会恢复这串珠序。离开页面前，记得先下载想保留的设计。",
      },
    ],
    note: "五行搭配用于审美和象征性表达。手串不能诊断或治疗疾病，本站不承诺健康、转运或其他效果。",
    source: "用神出处 · 《子平真诠》卷一〈论用神〉",
    learn: "阅读工具指南（英文）",
    discover: "查自己的日主",
  },
  "zh-TW": {
    chart: {
      title: "五行顏色與水晶對照表",
      intro: "點選五行名稱，就能回到選珠盤查看對應的晶石。切換色系時，排好的珠子會留在原位。表中的分類是 DestinyPixel 的設計參考，同一種晶石在別的資料裡可能分到不同的色系。",
      element: "五行與顏色",
      stones: "晶石與搭配建議",
      colors: {
        Metal: "白、銀、金",
        Wood: "嫩綠、苔綠",
        Water: "藍、紫",
        Fire: "紅、橙",
        Earth: "蜜黃、棕色",
      },
      pairing: {
        Metal: "兩顆深色珠之間放一顆白水晶，輪廓會更清楚。想讓分界柔和些，可以換成石墨色的赤鐵礦。",
        Wood: "一顆帶條紋的孔雀石，兩邊各放一顆淺色葡萄石。先看清這一處紋理，再決定是否重複。",
        Water: "以深藍的青金石鋪底，靠近繩結或扣頭的位置放一顆海藍寶，讓深色中透出一點亮。",
        Fire: "紅玉髓貼著石榴石，可以從橙紅過渡到酒紅。中間穿一顆白水晶，兩種紅會更分明。",
        Earth: "把兩顆虎眼石放在相對的位置。用淺棕色茶晶銜接，再接上一段黃碧玉。",
      },
      download: "下載五行對照卡",
      link: "複製對照表連結",
      copied: "已複製對照表連結",
      chartNote: "五行配色僅供設計參考，不承諾療效或運勢改變。",
    },
    title: "配一條自己願意常戴的手串",
    intro: [
      "看看常穿的袖口，或每天戴的手錶。什麼顏色放在旁邊最順眼？先選一種主色，再挑一種顏色定節奏，最後留一處低頭就能看到的小細節。",
      "從八字日柱頁進入時，選珠盤會先顯示對應的五行色系。可以從中選珠，也可以點「全部」依喜好自由搭配。設計手串無須填寫出生資料。",
    ],
    lessons: [
      {
        title: "同樣的九顆珠，試兩種節奏",
        body: "清空珠盤，點「試配 9 顆」。從頂端順時針數，先是三顆青金石、一顆白水晶，再重複一遍，最後接一顆虎眼石。下載圖片後清空重排，把六顆青金石連在一起，再接兩顆白水晶和一顆虎眼石。打開「配色與珠序」，兩版的五行占比完全一樣。比一比，兩顆淺色珠相鄰時，視線是不是更容易落在這裡？",
      },
      {
        title: "把九顆範例延伸成十八顆整串",
        body: "在「調整尺寸」裡選 10 毫米、18 顆。先放入九顆範例，再手動依照珠序重複一次，虎眼石正好分布在圓環兩端。想只留一個焦點，可以把最後一顆虎眼石改成青金石。儲存兩版圖片，縮放到接近手腕的大小再看。大圖上很醒目的變化，戴到手上未必明顯。",
      },
      {
        title: "改成十七顆，怎麼排才對稱？",
        body: "十七顆放不下兩組九顆。可以先在頂端放一顆主珠，左右各留八顆。把八顆的順序寫下來，排完一遍，再依相反順序排一次，底部就會有兩顆一樣的珠子相鄰。珠盤已滿時調低目標顆數，系統會從末尾移除多出的珠子。點「撤銷」可以一起恢復原來的顆數和珠序。",
      },
      {
        title: "拿著設計圖找師傅前，核對這幾項",
        body: "展開「配色與珠序」，確認珠子的先後和數量，依選好的珠徑與目標顆數下載圖片。還有空位時，先想好如何補齊。請師傅核對成品內圍、實際珠徑以及繩結、隔片或扣頭需要的空間。同名晶石也會有色差和紋理變化，最好看看整組實物在自然光下的樣子。",
      },
    ],
    faqTitle: "手串配色常見問題",
    faqs: [
      {
        q: "五行水晶手串該補缺，還是依喜用神挑選？",
        a: "兩種都可以不選。缺某一行，描述的是某種八字統計方式下沒出現的元素。用神涉及對命局的具體解讀。例如《子平真詮》討論用神時，會把日干與月令放在一起看。單憑某一項是零，無法定出用神。若已有解讀建議用木，可以先挑一顆綠色主珠，看看和常穿的衣服是否協調。工坊本身不推算用神。",
      },
      {
        q: "為什麼這裡把紫水晶歸到水？",
        a: "工坊把紫色和青金石、海藍寶的冷藍色放在一起，找顏色更方便。其他資料也可能把紫色歸到火。若你習慣另一種分法，點「全部」，依晶石名稱挑選即可。",
      },
      {
        q: "金木水火土各占 20% 才算平衡嗎？",
        a: "沒有達標分數。占比只統計已放入的珠子。比如四顆翡翠加一顆石榴石，即使珠盤還有很多空位，也會顯示木 80%、火 20%。一顆鮮紅的珠子，有時比四顆素綠的珠子更搶眼。最後依實際觀感來選就好。",
      },
      {
        q: "想給朋友或師傅看，應該傳哪張圖？",
        a: "珠盤下的「下載圖片」會儲存目前的排列，空位也會保留。「下載五行對照卡」則儲存五種色系的參考圖。複製對照表連結，只會開啟目前語言的公開表格，不含出生資訊，也不會還原這串珠序。離開頁面前，記得先下載想保留的設計。",
      },
    ],
    note: "五行搭配用於美感和象徵性表達。手串無法診斷或治療疾病，本站不承諾健康、轉運或其他效果。",
    source: "用神出處 · 《子平真詮》卷一〈論用神〉",
    learn: "閱讀工具指南（英文）",
    discover: "查自己的日主",
  },
  ru: {
    chart: {
      title: "Камни и цвета пяти стихий",
      intro: "Выберите стихию, чтобы увидеть подходящие камни в палитре. При смене фильтра собранные бусины останутся на месте. Это дизайнерская классификация DestinyPixel. В других справочниках тот же камень может относиться к другой стихии.",
      element: "Стихия и цвет",
      stones: "Камни и сочетания",
      colors: {
        Metal: "Белый, серебро, золото",
        Wood: "От салатового до мшистого",
        Water: "Синий и фиолетовый",
        Fire: "Красный и оранжевый",
        Earth: "Медовый и коричневый",
      },
      pairing: {
        Metal: "Горный хрусталь между двумя тёмными бусинами подчеркнёт их контуры. Попробуйте графитовый гематит, если хотите смягчить переход.",
        Wood: "По бокам полосатого малахита положите светлый пренит. Посмотрите, как выделяется узор, и решите, стоит ли повторять его.",
        Water: "Возьмите за основу насыщенный синий лазурит. Одна бусина аквамарина у застёжки или узелка добавит светлый акцент.",
        Fire: "Сердолик рядом с гранатом даёт переход от оранжевого к винному. Разделите их горным хрусталём для контраста.",
        Earth: "Поместите две бусины тигрового глаза друг напротив друга. Коричневый раухтопаз поможет плавно перейти к жёлтой яшме.",
      },
      download: "Скачать таблицу",
      link: "Скопировать ссылку",
      copied: "Ссылка на таблицу скопирована",
      chartNote: "Цвета имеют символическое значение. Лечебный эффект не предполагается.",
    },
    title: "Как собрать браслет на каждый день",
    intro: [
      "Посмотрите на рукав любимой рубашки или на часы. Какой цвет хорошо смотрелся бы рядом? Выберите камень основного цвета, вторым задайте ритм и оставьте место для одной детали, которая будет привлекать взгляд.",
      "Если вы пришли со страницы Ба-цзы, в палитре может быть выбрана одна из пяти стихий У-син. Начните с неё или нажмите «Все», чтобы выбирать по цвету. Для работы в мастерской данные о рождении не нужны.",
    ],
    lessons: [
      {
        title: "Два ритма из одних и тех же девяти бусин",
        body: "На пустом круге нажмите «Пример из 9 бусин». Считайте от верхней точки по часовой стрелке. Сначала идут три бусины лазурита и одна горного хрусталя, затем группа повторяется, а в конце стоит тигровый глаз. Скачайте изображение и очистите круг. Теперь соберите все шесть синих бусин подряд, добавьте две прозрачные и одну коричневую. Доли стихий в обоих вариантах совпадают. Заметьте, как две соседние светлые бусины сильнее притягивают взгляд.",
      },
      {
        title: "От девяти бусин к восемнадцати",
        body: "Откройте «Размер» и выберите 10 мм и 18 бусин. Начните с примера и вручную повторите его порядок один раз. Две бусины тигрового глаза окажутся напротив друг друга. Если нужен только один акцент, замените последнюю коричневую бусину синей. Сохраните оба изображения и уменьшите их до размера запястья. Разница, заметная на большом экране, может исчезнуть на расстоянии вытянутой руки.",
      },
      {
        title: "Как сохранить симметрию на семнадцати местах",
        body: "Две одинаковые группы по девять уже не поместятся. Поставьте одну центральную бусину сверху и оставьте по восемь мест с каждой стороны. Запишите порядок восьми бусин, выложите их, затем повторите последовательность в обратном направлении. Внизу рядом окажутся две одинаковые бусины. Если уменьшить число мест на заполненном круге, лишние бусины исчезнут с конца. Кнопка «Отменить» вернёт прежнее число мест и порядок бусин.",
      },
      {
        title: "Что проверить вместе с мастером",
        body: "Откройте «Палитра и порядок», сверьте последовательность и количество камней. Сохраните PNG с выбранным диаметром и числом мест. Если остались пустые ячейки, решите, чем их заполнить. Уточните у мастера внутреннюю окружность готового браслета, точный диаметр бусин и запас для застёжки, узелка и разделителей. Цвет и рисунок камня могут отличаться от партии к партии. Попросите показать выбранные бусины вместе при дневном свете.",
      },
    ],
    faqTitle: "Вопросы о браслетах",
    faqs: [
      {
        q: "Выбирать камни по недостающей стихии или по полезному элементу Юн-шэнь?",
        a: "Браслет можно собрать и без этих подсказок. Отсутствие стихии зависит от метода подсчёта в карте Ба-цзы. Юн-шэнь требует толкования. Например, в трактате «Цзы пин чжэнь цюань» рассматривается связь господина дня с месяцем рождения. Одного нуля в таблице недостаточно. Если в вашем разборе рекомендовано Дерево, приложите зелёную бусину к любимой одежде и оцените сочетание. Мастерская не определяет Юн-шэнь.",
      },
      {
        q: "Почему аметист относится к Воде?",
        a: "Мы поместили его фиолетовый оттенок рядом с холодными синими тонами лазурита и аквамарина. Так удобнее выбирать цвета. В других системах фиолетовый может относиться к Огню. Если вы придерживаетесь своей палитры, нажмите «Все» и выберите камень по названию.",
      },
      {
        q: "Нужно ли отводить каждой стихии по 20%?",
        a: "Обязательной пропорции нет. Проценты учитывают только добавленные бусины. Четыре бусины нефрита и одна граната дадут 80% Дерева и 20% Огня, даже если большая часть круга пустует. При этом одна яркая красная бусина может быть заметнее четырёх зелёных. Оцените сочетание на глаз.",
      },
      {
        q: "Как показать браслет другу или мастеру?",
        a: "Кнопка «Скачать PNG» под браслетом сохраняет ваш рисунок вместе с незаполненными местами. Кнопка «Скачать таблицу» сохраняет отдельную памятку о пяти стихиях. Ссылка открывает общую таблицу на этом языке. Она не содержит данных о рождении и не восстанавливает ваш рисунок. Перед выходом сохраните изображение браслета.",
      },
    ],
    note: "Сочетания камней предложены для дизайна и имеют символическое значение. Браслеты не служат для диагностики или лечения и не гарантируют улучшения здоровья или перемен в судьбе.",
    source: "О Юн-шэнь · «Цзы пин чжэнь цюань», глава 8 (на китайском)",
    learn: "Как пользоваться инструментами (на английском)",
    discover: "Узнать своего господина дня",
  },
};
