import { LunarUtil } from "lunar-javascript";
import type { HeavenlyStem } from "./core/mappings";
import { dayPillarCycle, elementNames, pillarFacts, stems } from "./day-pillar-library";
import { relationshipPrompts, workPrompts } from "./day-pillar-observations";
import { toTraditional } from "./journal-locales";
import { sectionHref, type JournalLocale } from "./locale-links";
import { energyElements, elementStyle } from "./energy-style";
import { year2027TenGod } from "./year2027/model";
import { russianGods } from "./year2027/russian";

// Na Yin names are attached to the complete stem–branch pair. English and
// Russian renderings are image glosses, not additional element assignments.
const images: Record<string, readonly [string, string]> = {
  海中金: ["Metal in the sea", "Металл в море"], 沙中金: ["Metal in sand", "Металл в песке"],
  炉中火: ["Fire in the furnace", "Огонь в печи"], 山下火: ["Fire at the foot of a mountain", "Огонь у подножия горы"],
  大林木: ["Great forest", "Большой лес"], 平地木: ["Wood on the plain", "Дерево на равнине"],
  路旁土: ["Roadside earth", "Земля у дороги"], 壁上土: ["Earth on a wall", "Земля на стене"],
  剑锋金: ["Metal of a sword’s edge", "Металл лезвия меча"], 金箔金: ["Gold leaf", "Сусальное золото"],
  山头火: ["Mountaintop fire", "Огонь на вершине горы"], 覆灯火: ["Lamplight", "Свет лампы"],
  涧下水: ["Water in a ravine", "Вода в ущелье"], 天河水: ["Water of the celestial river", "Вода небесной реки"],
  城头土: ["Earth of a city wall", "Земля городской стены"], 大驿土: ["Earth of the post road", "Земля почтового тракта"],
  白蜡金: ["White wax metal", "Металл белого воска"], 钗钏金: ["Metal of pins and bracelets", "Металл шпилек и браслетов"],
  杨柳木: ["Willow wood", "Древесина ивы"], 桑柘木: ["Mulberry wood", "Древесина шелковицы"],
  泉中水: ["Spring water", "Родниковая вода"], 大溪水: ["Water of a great stream", "Вода большого ручья"],
  屋上土: ["Rooftop earth", "Земля на крыше"], 沙中土: ["Earth in sand", "Земля в песке"],
  霹雳火: ["Lightning fire", "Огонь молнии"], 天上火: ["Fire in the heavens", "Небесный огонь"],
  松柏木: ["Pine and cypress wood", "Древесина сосны и кипариса"], 石榴木: ["Pomegranate wood", "Древесина гранатового дерева"],
  长流水: ["Ever-flowing water", "Непрерывный поток воды"], 大海水: ["Ocean water", "Вода океана"],
};

export function pillarContext(pillar: string, locale: JournalLocale) {
  const f = pillarFacts(pillar, locale);
  const language = locale === "zh-TW" ? "zh" : locale;
  const t = (zh: string, en: string, ru: string) => locale === "zh-TW"
    ? toTraditional(zh).replaceAll("醜", "丑").replaceAll("藏幹", "藏干").replaceAll("天幹", "天干").replaceAll("日幹", "日干").replaceAll("年幹", "年干")
    : locale === "zh" ? zh : locale === "ru" ? ru : en;
  const name = t(pillar, f.pinyin, f.russian);
  const naYin = LunarUtil.NAYIN[pillar];
  const hidden = LunarUtil.ZHI_HIDE_GAN[f.branch];
  const image = images[naYin];
  if (!image || !hidden?.length) throw new Error(`Incomplete calendar data: ${pillar}`);
  const naIndex = elementNames.zh.indexOf(naYin.slice(-1));
  const voice = t(naYin, `${image[0]} (${naYin})`, `${image[1]} (${naYin})`);
  const branch = f.branchElementName;
  const sound = elementNames[language][naIndex];
  // Wood -> Fire -> Earth -> Metal -> Water. A distance of two is control.
  const offset = (f.branchElement - naIndex + 5) % 5;
  const [from, to] = offset > 2 ? [branch, sound] : [sound, branch];
  const relation = offset === 0
    ? t(`两者同属${branch}`, `Both correspond to ${branch}`, `В обоих случаях стихия одна — ${branch}`)
    : offset === 1 || offset === 4
      ? t(`${from}生${to}`, `${from} generates ${to}`, `Связь порождения идёт в направлении «${from} → ${to}»`)
      : t(`${from}克${to}`, `${from} controls ${to}`, `Связь контроля идёт в направлении «${from} → ${to}»`);
  const hiddenNames = hidden.map(stem => {
    const value = elementNames[language][Math.floor(stems.indexOf(stem) / 2)];
    return `${stem} · ${value}`;
  }).join(" / ");
  const role = year2027TenGod(f.stem as HeavenlyStem, "丁");
  const god = t(role.name, role.nameEn, russianGods[role.name].name);
  const prompt = t(role.questionZh, role.questionEn, russianGods[role.name].question);
  const focus = energyElements[f.stemElement];
  const palette = elementStyle[focus];
  const colors = palette.colors[language].slice(0, 2).join(" / ");
  const sameBranch = dayPillarCycle.filter(other => other !== pillar && other[1] === f.branch);
  const questions = [
    {
      title: t(`${pillar}日支藏了哪些天干？`, `Which stems are hidden in ${name}?`, `Какие стволы скрыты в столпе ${name}?`),
      body: t(`${pillar}的日支是${f.branch}，藏干为${hiddenNames}。首位的${hidden[0]}对应本气${branch}。表中顺序用于查阅，不代表五行占比。`, `The ${f.animal} branch ${f.branch} contains ${hiddenNames}. The first stem, ${hidden[0]}, gives its principal element, ${branch}. The list does not assign percentages.`, `Ветвь ${f.branch} (${f.animal}) содержит скрытые стволы ${hiddenNames}. Первый ствол ${hidden[0]} указывает на основную стихию ветви — ${branch}. Порядок не означает процентное соотношение.`),
    },
    {
      title: t(`${pillar}的纳音和日支五行有什么联系？`, `How does the Na Yin of ${name} relate to the day branch?`, `Как На-инь столпа ${name} соотносится с ветвью дня?`),
      body: t(`${pillar}这一整组干支的纳音是${voice}，取${sound}象。单看日支${f.branch}，本气属${branch}。${relation}。这是两种分类的对照，不能把纳音再计入五行数量，也不能由此断定喜忌。`, `The whole pair carries the Na Yin image “${voice}”, associated with ${sound}. The branch ${f.branch} alone has ${branch} as its principal element. ${relation}. Counting Na Yin as another element in the chart would mix two classifications. Neither tells you which element your chart needs.`, `Образ На-инь всей пары — «${voice}», его стихия — ${sound}. Основная стихия самой ветви ${f.branch} — ${branch}. ${relation}. Это две классификации. На-инь не добавляет ещё одну стихию при подсчёте и не определяет, чего не хватает в полной карте.`),
    },
    {
      title: t(`${pillar}日柱遇到 2027 丁未年，可以留意什么？`, `What can ${name} explore in the Ding Wei year of 2027?`, `На что обратить внимание со столпом ${name} в 2027 году Дин-Вэй?`),
      body: t(`按立春换年，2027 年 2 月 4 日香港时间 09:46 起进入丁未年。以日干${f.stem}对照年干丁，十神为${god}。本站给出的观察问题是“${prompt}”这里仅对照两个天干，无法推断具体事件。`, `This guide uses Lichun, 4 February 2027 at 09:46 Hong Kong time, as the year boundary. Comparing your day stem ${f.stem} with the year stem Ding 丁 gives the Ten Gods role “${god}”. Our reflection prompt is “${prompt}” This two-stem comparison cannot predict events.`, `По принятому здесь правилу год Дин-Вэй начинается в Личунь 4 февраля 2027 года в 09:46 по Гонконгу. Ствол года Дин 丁 относительно ствола дня ${f.stem} даёт роль «${god}» в системе десяти божеств. Наш вопрос для размышления — «${prompt}» Два ствола не позволяют предсказать события.`),
    },
  ];
  return {
    title: t(`${pillar}的干支与藏干`, `Inside the ${name} Day Pillar`, `Устройство столпа ${name}`),
    rows: [
      [t("日干 · 日主", "Day stem · Day Master", "Ствол дня"), `${f.stem} · ${f.master}`],
      [t("日支 · 本气", "Day branch · principal element", "Ветвь дня · основная стихия"), `${f.branch} · ${f.animal} · ${branch}`],
      [t("地支藏干", "Hidden stems", "Скрытые стволы"), hiddenNames],
      [t("整柱纳音", "Na Yin of the pair", "На-инь пары"), voice],
    ],
    questions, hidden, naYin, sameBranch, focus,
    faqTitle: t(`${pillar}常见问题与 2027 丁未年提示`, `${name} questions and a 2027 prompt`, `Вопросы о столпе ${name} и ориентир на 2027 год`),
    practice: t("婚恋与职场里容易忽略的事", "Blind spots in relationships and at work", "Что легко упустить в отношениях и на работе"),
    note: t("以下是本站根据日支和日干分别设计的两个练习。只选与你的经历相符的一条试试。", "These two original exercises take the branch and stem as prompts. Try the one that fits a situation you recognize.", "Эти два авторских упражнения вдохновлены ветвью и стволом. Выберите то, которое подходит к вашей ситуации."),
    loveLabel: t(`相处 · ${f.branch}`, `Relationships · ${f.branch}`, `Отношения · ${f.branch}`),
    workLabel: t(`工作 · ${f.stem}`, `Work · ${f.stem}`, `Работа · ${f.stem}`),
    love: t(...relationshipPrompts[f.branch]), work: t(...workPrompts[f.stem]),
    palette: t(`以${f.stem}的${elementNames.zh[f.stemElement]}色系为灵感，试试${colors}。仅作配色参考，完整五行强弱还要看其他三柱和季节。`, `For a palette inspired by the day stem’s ${focus} element, try ${colors}. This is a design choice. Element balance depends on the season and the other three pillars.`, `Стихия ствола дня — ${elementNames.ru[f.stemElement]}. Попробуйте сочетание «${colors}». Это идея для оформления. Для оценки баланса стихий нужны сезон и остальные три столпа.`),
    swatches: palette.swatches.slice(0, 2),
    atelier: t("用这组颜色搭配手串", "Design a bracelet in these colours", "Подобрать браслет в этих тонах"),
    atelierHref: `/atelier?element=${focus}${locale === "en" ? "" : "&locale=" + locale}`,
    year: t("查看 2027 逐月手册", "Explore the 2027 calendar", "Календарь на 2027 год"), yearHref: sectionHref("/2027", locale),
    sameBranchTitle: t(`同为${f.branch}日支的日柱`, `Other Day Pillars with the ${f.animal} branch`, `Та же ветвь дня · ${f.animal}`),
    discover: t("核对我的日柱", "Check my Day Pillar", "Проверить свой столп дня"), discoverHref: sectionHref("/discover", locale),
    compatibility: t("比较两人的八字", "Compare two BaZi charts", "Сравнить две карты Ба-цзы"), compatibilityHref: sectionHref("/compatibility", locale),
    calendarSource: t("香港天文台 · 2027 年 2 月月历", "Hong Kong Observatory · February 2027", "Гонконгская обсерватория · февраль 2027"),
    tableSource: t("藏干与纳音对照表", "Hidden stem and Na Yin tables", "Таблицы скрытых стволов и На-инь"),
  };
}

export function pillarFaqSchema(pillar: string, locale: JournalLocale, url: string, inLanguage: string) {
  return {
    "@context": "https://schema.org", "@type": "FAQPage", "@id": `${url}#pillar-faq`, inLanguage,
    mainEntity: pillarContext(pillar, locale).questions.map(({ title, body }) => ({
      "@type": "Question", name: title, acceptedAnswer: { "@type": "Answer", text: body },
    })),
  };
}
