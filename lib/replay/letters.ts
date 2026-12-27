import "server-only";
import { shortJson } from "@/lib/ai/short-json";
import { validatedSignals } from "./signals";

export function readLetters(data: unknown) {
  if (!Array.isArray(data) || data.length !== 12) throw new Error("incomplete");
  const lines = data.map((text: unknown) => {
    if (
      typeof text !== "string" ||
      text.trim().length < 12 ||
      text.length > 415 ||
      !/^[^。！!？?]*[？?]/.test(text) ||
      /https?:|[<>]|保本|稳赚|必然|肯定发生|注定|一定会|必赚|必亏|增持|减仓|buy stocks|guaranteed/i.test(text)
    )
      throw new Error("invalid");
    return text.trim();
  });
  if (new Set(lines).size !== 12) throw new Error("duplicate");
  return lines;
}

export async function interpretYear(months: unknown, locale: "zh" | "zh-TW" | "en") {
  const signals = validatedSignals(months);
  if (!signals) throw new Error("invalid");
  const system =
    locale === "en"
      ? "Write in warm, plain English. You are looking back through a friend's 2026, one month at a time. Write 22–42 words each. Evoke a different everyday detail for each month. For example, 'Did the bills all land in the same week? Perhaps nothing changed about your pay, but you still had to put something off. Do you remember what it was?' Never assume what happened."
      : "用" +
        (locale === "zh-TW" ? "台灣繁體中文" : "简体中文") +
        "写给一个正翻看自己这一年的朋友。每月写45到85字，一两句家常话，像坐在一起翻旧照片。每月抓一个具体的小细节，换着写，别给建议。比如手头偏紧的月份可以问「那阵子，有没有几笔花销赶在了一块儿？你有没有把一件挺喜欢的东西又放回了货架？」只是示范语气，不要照抄。留余地，不能断定他发生了什么。不用‘不是而是’‘允许自己’‘能量’‘接住’‘宇宙’‘课题’等话术，不要每月都用同一句式。";
  const result = await shortJson(
    system +
      ' Return JSON {"months":["..."]} with exactly 12 different short reflections in January to December order, no headings or month labels. Each MUST include a genuine question ending in ? or ？. Each row has 4 symbolic cues [cash flow, work, connection, cash change since last month]. tight=pressure, even=ordinary, open=more room. Give money priority at tight, open or turning points. At other times explore work or closeness. No factual claims about the reader, no assumptions about a specific job, income, partner, purchase, debt, loss, promotion, windfall or health, no financial advice, no predictions or invented numbers. Each entry MUST begin with a question (sentence 1), never a claim like 那阵子钱紧. Avoid any statement that presupposes an event. No markdown.',
    { months: signals },
    2600,
    38000,
  );
  return readLetters(result.months);
}
