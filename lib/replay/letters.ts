import "server-only";
import { toTraditional } from "@/lib/journal-locales";
import { shortJson } from "@/lib/ai/short-json";
import { type Band, validatedSignals } from "./signals";

// A different everyday detail for each calendar slot keeps a long run
// of identical conditions from producing twelve versions of one question.
const scenes = [
  "a meal shared with someone",
  "a small gift",
  "a familiar bus or train ride",
  "a plan for a free afternoon",
  "an item left in a shopping basket",
  "a message after a long day",
  "a household bill",
  "an everyday choice at the grocery store",
  "a weekend invitation",
  "replacing something worn out",
  "a call to a friend",
  "a small end-of-year treat",
];
export function letterCues(rows: string[][]) {
  return Object.fromEntries(
    rows.map(([money, work, connection, change], i) => {
      const key = "m" + String(i + 1).padStart(2, "0") + "_" + money;
      const focus =
        money === "tight"
          ? "Money: a squeeze, waiting for income, needing to economise."
          : money === "open"
            ? "Money: more freedom to spend a little."
            : change === "up"
              ? "Back to ordinary spending after a tighter month."
              : change === "down"
                ? "Back to an ordinary budget after a more comfortable month."
                : i % 2
                  ? "Work: " + { open: "making progress", even: "usual routine", tight: "effort" }[work as Band]
                  : "Personal connections: " +
                    { open: "a warm exchange", even: "the everyday", tight: "distance" }[connection as Band];
      return [key, focus + " Possible detail: " + scenes[i] + ". Do not presume that it happened."];
    }),
  );
}

// Keep the calendrical label outside the model. Only the matching key can
// contribute to a month, and an unusable note leaves its local reading in place.
const ease =
  /宽裕|寬裕|宽松|寬鬆|松快|鬆快|松了?一?口气|鬆了?一?口氣|(?:手头|手頭|手里|手裡|钱|錢|荷包|周转|周轉|预算|預算|日子|经济|經濟).{0,8}(?:松|鬆|宽|寬|宽绰|余钱|餘錢|余裕|餘裕|富余|富餘|从容|從容)|有了?闲钱|有了?閒錢|cash to spare|money to spare|room to spare|extra (cash|money|income)|breathing room|more (financial )?(room|freedom)|looser budget|easier to afford|less tight/i;
const strain =
  /拮据|吃紧|吃緊|捉襟见肘|捉襟見肘|入不敷出|不够用|不夠用|不够花|不夠花|周转不开|周轉不開|(?:手头|手頭|手里|手裡|钱|錢|荷包|周转|周轉|预算|預算|开销|開銷|经济|經濟).{0,14}(?:紧|緊|差一点|差一點|短缺)|tight(er)? (budget|month|finances)|money (was |felt |get )?tight|short (of|on) (cash|money)|cash crunch|counting (the )?days (until|to) payday/i;
const namedMonth =
  /(?:[一二三四五六七八九十]+|\d{1,2})\s*月(?![个個])|\b(?:january|february|march|april|june|july|august|september|october|november|december)\b|\bin may\b/i;
export function readLetters(data: unknown, rows: string[][]) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw Error("incomplete");
  const notes = data as Record<string, unknown>;
  const seen = new Set<string>();
  const result = Object.keys(letterCues(rows)).map((key, index) => {
    const raw = notes[key];
    if (typeof raw !== "string") return "";
    // Keep the single question. An unsolicited second statement could
    // otherwise invent a shared memory or assert a financial event.
    const text = raw.trim().match(/^[^。！!？?.]*[？?]/)?.[0] || "";
    const cash = rows[index][0];
    if (
      text.length < 12 ||
      text.length > 415 ||
      namedMonth.test(text) ||
      /https?:|[<>]|我们一起|我們一起|你说过|你說過|你提到|我记得你|我記得你|you told me|when we met|保本|稳赚|必然|肯定发生|注定|一定会|必赚|必亏|增持|减仓|buy stocks|guaranteed/i.test(
        text,
      ) ||
      (cash === "tight" && ease.test(text.replace(/(?:不|没|沒)(?:太|大)?[宽寬]裕/g, ""))) ||
      (cash === "open" && strain.test(text)) ||
      seen.has(text)
    )
      return "";
    seen.add(text);
    return text;
  });
  if (seen.size < 6) throw Error("incomplete");
  return result;
}

export async function interpretYear(months: unknown, locale: "zh" | "zh-TW" | "en") {
  const signals = validatedSignals(months);
  if (!signals) throw new Error("invalid");
  const system =
    (locale === "en"
      ? "In warm, conversational English, ask someone looking back on their year one gentle, concrete question for each prompt. Use 18 to 35 words per question. Start each with a question word or an auxiliary verb."
      : "用" +
        (locale === "zh-TW" ? "台灣繁體中文" : "简体中文") +
        "给正在回望这一年的人写十二个问题。每条只写一个带问号的问句，句末必须为？。每句25到55字。请抓住细小的生活场景，像老朋友随口问一句。轮换用回想、选择、比较、感受等不同问法，最多两句以有没有开头。tight 要看得出钱紧，open 要看得出宽松。用“有过……吗”或“会不会”等留一点余地，不能预设电话、邀请或消费已发生。不要假装认识对方，不说曾一起经历什么，不断言对方的遭遇。不要用能量、接住、允许自己、课题之类的话。") +
    " Transform the input JSON one string at a time. Keep its exact structure and keys. Replace each instruction string with ONLY ONE question ending in a question mark. No statements or additional fields. Money direction comes only from that key: tight=budget strain, open=financial ease, even=ordinary. No month names, financial advice, numbers, claims or predictions. Keep it conditional and in the past. Return JSON.";
  const result = await shortJson(system, { months: letterCues(signals) }, 2200, 38000);
  const notes = readLetters(result.months, signals);
  return locale === "zh-TW" ? notes.map(toTraditional) : notes;
}
