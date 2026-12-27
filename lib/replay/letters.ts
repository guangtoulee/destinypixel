import "server-only";
import { toTraditional } from "@/lib/journal-locales";
import { shortJson } from "@/lib/ai/short-json";
import { validatedSignals } from "./signals";

// Keep the month and its money band in a stable key. The model receives
// no account identifier, location, birth chart, journal or comparison answers.
export function letterCues(rows: string[][]) {
  return Object.fromEntries(
    rows.map(([money, work, love, change], i) => [
      "m" + String(i + 1).padStart(2, "0") + "_" + money,
      { money, work, love, cashChange: change },
    ]),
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
    const text = raw.trim();
    const cash = rows[index][0];
    if (
      text.length < 35 ||
      text.length > 500 ||
      !/[。.]$/.test(text) ||
      /[？?！!#*]|[一二三四五六七八九十]+月份|\bMay\b(?! (?:have|be))|\b(?:open|even|tight)\s*[,/|]|(?:本月|你)(?:一定|必定)|宇宙|接住自己|能量场|能量場|注定|[Yy]ou definitely|[Yy]ou must have|(?:你已|你曾|你在).{0,9}(?:失业|失業|破产|破產|离婚|離婚|分手|发财|發財)|[0-9]+[%％元块萬万]|[$￥¥€]/.test(
        text,
      ) ||
      namedMonth.test(text) ||
      /https?:|[<>]|我们一起|我們一起|你说过|你說過|你提到|我记得你|我記得你|you told me|when we met|保本|稳赚|穩賺|必然|肯定发生|肯定發生|注定|一定会|一定會|必赚|必賺|必亏|必虧|增持|减仓|減倉|buy stocks|guaranteed/i.test(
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
  const instruction =
    locale === "en"
      ? "Write in natural English for a reader looking back on 2026. Give each month 2 or 3 sentences, 38 to 62 words. Describe one plausible pattern in the past. Explain why something everyday could have felt different, such as doing the work and being paid at different times. No questions, salutations, coaching, clichés, cosmic imagery or invented anecdotes. Vary openings. Skip month names and headings."
      : "用" +
        (locale === "zh-TW" ? "台灣繁體中文" : "简体中文") +
        "写一份回看二〇二六年的流月详批。每月一段，约65到100字，两三句陈述句。口气像熟悉人情世故的老师，平实、温厚、说得明白。先读完整年再落笔，挑出当月最有分量的一两件事；有转折写清前后差别，财运与事业不一致时讲透其中的缘由。财紧可以落在等款、手头周转，财宽可以落在应付固定开销后还有余地。提的是可能的情形，不可擅自断定读者做过什么。别替读者编电话、购物、聊天等细节，不说具体金额，不许提问。不要每段都用本月、这段时间、可能开头，不列小标题，不写月份数字、不写建议和鸡汤。不要说能量、课题、接住、允许自己、松一口气。不要编造干支、星象或术语。";
  const system =
    instruction +
    " Return JSON with one months object. Preserve all twelve keys exactly, replacing each object with one plain prose string ending in a period. Interpret that key's money (available cash), work (progress), love (closeness): tight = harder, even = ordinary, open = easier. cashChange is relative to the prior month, not an absolute level. Never invert a cue. Use past tense and uncertainty, no predictions, questions, financial advice, numbers or labels. No markdown.";
  const result = await shortJson(system, { months: letterCues(signals) }, 3500, 42000);
  const notes = readLetters(result.months, signals);
  return locale === "zh-TW" ? notes.map(toTraditional) : notes;
}
