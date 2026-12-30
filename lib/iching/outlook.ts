import type { ReportLocale } from "@/lib/report-i18n";
import type { NajiaChart } from "./najia";

// A short reading of the cast alone. It never assumes what the visitor asked.
const zh = {
  still: "暂时看不出明显的转折，先按眼前的情况判断。",
  self: "这件事最有可能从你自己这边起变化。",
  other: "转折更可能来自对方的回应，或外面的新消息。",
  early: "事情刚起头时定下的条件，可能得重新看一遍。",
  middle: "从商量到动手，中间有一步可能没想周全。",
  late: "临近收尾时，还可能有一处变动。",
  several: "有几件事牵在一起，一处有变，别处也得跟着调。",
  many: "眼下变数多，最好先分清哪些事已经说定，哪些还得再谈。",
  same: "你和对方的着眼点可能很接近，细节上还得碰一碰。",
  "shi-generates": "你这边要多出些力，先想好自己能承担多少。",
  "ying-generates": "对方的配合能帮上忙，可以先听听那边怎么说。",
  "shi-controls": "你手里有些主动权，给对方留点商量的余地。",
  "ying-controls": "外面的条件会限制你的选择，先弄清哪一条还有得谈。",
  both: "两边都还有没落实的地方，别急着定下最后一步。",
  selfEmpty: "你这边还缺个准数，先别把话说满。",
  otherEmpty: "对方还没明确答应的事，先别算进计划里。",
  selfBreak: "最近若是总赶不上原来的进度，给自己多留点时间。",
  otherBreak: "对方的安排可能有变，约好的事最好再确认一遍。",
  supported: "趁现在有些助力，挑件小事试试。",
  mixed: "最近遇到的阻力，眼下或许有办法绕过去。",
};

const copy: Record<ReportLocale, typeof zh> = {
  zh,
  "zh-TW": {
    still: "暫時看不出明顯的轉折，先按眼前的情況判斷。",
    self: "這件事最有可能從你自己這邊起變化。",
    other: "轉折更可能來自對方的回應，或外來的新消息。",
    early: "事情剛起頭時定下的條件，可能得重新看一遍。",
    middle: "從商量到動手，中間有一步可能沒想周全。",
    late: "接近尾聲時，還可能有一處變動。",
    several: "有幾件事牽在一起，一處有變，別處也得跟著調整。",
    many: "眼下變數多，最好先分清哪些事已經說定，哪些還得再談。",
    same: "你和對方的著眼點可能很接近，細節上還得再確認。",
    "shi-generates": "你這邊要多出些力，先想好自己能承擔多少。",
    "ying-generates": "對方的配合能幫上忙，可以先聽聽那邊怎麼說。",
    "shi-controls": "你手裡有些主動權，給對方留點商量的餘地。",
    "ying-controls": "外在條件會限制你的選擇，先弄清哪一條還有得談。",
    both: "兩邊都還有沒落實的地方，別急著定下最後一步。",
    selfEmpty: "你這邊還沒把握，先別把話說滿。",
    otherEmpty: "對方還沒明確答應的事，先別算進計畫裡。",
    selfBreak: "最近若是總趕不上原來的進度，給自己多留點時間。",
    otherBreak: "對方的安排可能有變，約好的事最好再確認一遍。",
    supported: "趁現在有些助力，挑件小事試試。",
    mixed: "最近遇到的阻力，眼下或許有辦法繞過去。",
  },
  en: {
    still: "There’s little sign of a turning point yet, so work with what you know.",
    self: "A shift is most likely to start with something you do.",
    other: "The turning point may come with a reply or a change in circumstances.",
    early: "It may be worth revisiting an assumption you made at the start.",
    middle: "A detail you overlooked in planning may come up when you act.",
    late: "There may still be a change just before things wrap up.",
    several: "A few things are linked here, so a change in one may unsettle the others.",
    many: "With so much in flux, separate firm arrangements from open questions.",
    same: "You may share the same priorities and still need to agree on the details.",
    "shi-generates": "Much of the effort may fall to you, so decide how much you can take on.",
    "ying-generates": "Help could come from outside, if you give others a chance to weigh in.",
    "shi-controls": "You have some room to set the terms, so leave space for negotiation.",
    "ying-controls": "Outside constraints may narrow your options, but some terms may still be open.",
    both: "There’s uncertainty on both sides, so keep the final decision open.",
    selfEmpty: "Check what you can count on before making a promise.",
    otherEmpty: "Avoid making plans around a promise you haven’t received.",
    selfBreak: "If you keep falling behind, allow yourself more time.",
    otherBreak: "Someone else’s plans may shift, so confirm any arrangements.",
    supported: "You may have enough support to try a small first step.",
    mixed: "Even with recent setbacks, there may be enough help to get one small thing done.",
  },
  ru: {
    still: "Явного перелома пока не видно, лучше опираться на то, что уже известно.",
    self: "Перемены могут начаться с вашего решения.",
    other: "Поворотным моментом может стать ответ другого человека или перемена обстоятельств.",
    early: "Возможно, пора заново обдумать исходные условия.",
    middle: "Когда дело дойдёт до практики, может всплыть упущенная деталь.",
    late: "В последний момент ещё возможны перемены.",
    several: "Несколько дел связаны между собой, и перемены в одном могут затронуть остальные.",
    many: "Сейчас многое меняется, поэтому отделите твёрдые договорённости от того, что ещё предстоит обсудить.",
    same: "Даже если ваши интересы совпадают, детали стоит обсудить отдельно.",
    "shi-generates": "Большая часть работы может лечь на вас, так что заранее оцените свои силы.",
    "ying-generates": "Вам может пригодиться чужая помощь, дайте другим возможность высказаться.",
    "shi-controls": "Вы можете предложить свои условия, оставив место для обсуждения.",
    "ying-controls": "Обстоятельства сужают выбор, но о чём-то ещё можно договориться.",
    both: "С обеих сторон пока есть неясности, поэтому не спешите с окончательным решением.",
    selfEmpty: "Прежде чем обещать, проверьте, на что вы можете рассчитывать.",
    otherEmpty: "Пока не получили чёткого согласия, не стройте на нём планы.",
    selfBreak: "Если вы выбиваетесь из графика, дайте себе больше времени.",
    otherBreak: "Планы другого человека могут измениться, лучше уточнить договорённости.",
    supported: "Поддержки может хватить на первый небольшой шаг.",
    mixed: "Несмотря на недавние трудности, сейчас у вас может найтись поддержка для небольшого шага.",
  },
};

export function readingOutlook(chart: NajiaChart, locale: ReportLocale): string {
  const c = copy[locale];
  const moving = chart.lines.filter(l => l.moving);
  const self = chart.lines[chart.shi - 1];
  const other = chart.lines[chart.ying - 1];
  const pace = !moving.length ? c.still : moving.length >= 4 ? c.many : moving.length > 1 ? c.several :
    self.moving ? c.self : other.moving ? c.other :
    moving[0].index <= 2 ? c.early : moving[0].index <= 4 ? c.middle : c.late;
  const relation = c[chart.shiYing];
  const support = [self, other].some(l => l.daySupport && !l.dayClash);
  // A clash with the month can coexist with a supportive day. Do not turn
  // either condition into an unqualified verdict about the outcome.
  const nuance = self.empty && other.empty ? c.both :
    self.empty ? c.selfEmpty : other.empty ? c.otherEmpty :
    [self, other].some(l => l.monthBreak && l.daySupport && !l.dayClash) ? c.mixed :
    self.monthBreak ? c.selfBreak : other.monthBreak ? c.otherBreak : support ? c.supported : "";
  return [pace, relation, nuance].filter(Boolean).join(locale.startsWith("zh") ? "" : " ");
}
