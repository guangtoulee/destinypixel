import type { ReportLocale } from "@/lib/report-i18n";

// Each key runs from the bottom line up, as in the cast. Read the outer
// trigram first when forming the Chinese name, e.g. 坎上震下 → 水雷屯.
const images: Record<string, string> = {
  "111": "天",
  "000": "地",
  "100": "雷",
  "010": "水",
  "001": "山",
  "011": "风",
  "101": "火",
  "110": "泽",
};

export function fullName(name: string, bits: readonly number[], locale: "zh" | "zh-TW") {
  const lower = images[bits.slice(0, 3).join("")];
  const upper = images[bits.slice(3).join("")];
  if (bits.length !== 6 || !upper || !lower) throw new Error("Invalid hexagram lines");
  const label = upper === lower ? name + "为" + upper : upper + lower + name;
  return locale === "zh" ? label : label.replaceAll("风", "風").replaceAll("泽", "澤").replace("为", "為");
}

export function figureNumber(n: number, locale: ReportLocale) {
  if (locale === "en") return "Hexagram " + n;
  return locale === "ru" ? String(n).padStart(2, "0") : "第" + n + "卦";
}

export function articleHeading(
  entry: { kingWenNumber: number; displayName: string; title: string },
  locale: ReportLocale,
) {
  if (locale !== "zh" && locale !== "zh-TW") return entry.title;
  return figureNumber(entry.kingWenNumber, locale) + " " + entry.displayName;
}
