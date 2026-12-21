import { guanyinGuides } from "./guanyin-guides";
import { guanyinLots } from "./guanyin";

// These story labels were checked against the Committee's numbered entries.
// New or changed attributions need explicit review before discovery via sitemap.
const checked: Record<number, string> = {
  1:"鍾離成道", 4:"玉蓮會十朋", 8:"姚能遇仙", 9:"孔明點將", 11:"書薦姜維",
  12:"武吉遇師", 13:"羅通拜師", 14:"子牙棄官", 16:"葉夢熊朝帝", 18:"曹國舅為仙",
  20:"姜太公遇文王", 21:"李旦龍鳳配合", 29:"趙子龍救阿斗", 42:"目蓮見母", 43:"行者得道",
  45:"仁宗遇仙", 47:"梁灝登科", 48:"韓信掛帥", 51:"孔明入川", 53:"劉備招親",
};

export function guideWords(n: number) {
  const guide = guanyinGuides[n];
  if (!guide) return [];
  return [guide.story,...guide.reading,...guide.questions,...guide.faq]
    .join(" ").toLowerCase().match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/g) ?? [];
}

// Measure contiguous three-word overlap relative to the shorter piece.
// Compare all candidates, including nonadjacent numbers. Exclude shared chrome.
export function phrases(words: string[]) {
  return new Set(words.slice(2).map((word, i) => words[i] + " " + words[i+1] + " " + word));
}
export function overlap(a: Set<string>, b: Set<string>) {
  let common = 0;
  for (const key of a) if (b.has(key)) common++;
  return Math.min(a.size,b.size) ? common / Math.min(a.size,b.size) : 1;
}
const ids = Object.keys(guanyinGuides).map(Number).sort((a,b) => a-b);
const signatures = new Map(ids.map(n => [n, phrases(guideWords(n))]));
export function eligible(n: number) {
  const row = guanyinLots[n-1], guide = guanyinGuides[n];
  if (!row || !guide || !checked[n] || row.n !== n || row.story !== checked[n] ||
      !/^https:\/\/www\.ctc\.org\.hk\/chim\/觀音籤-第[一二三四五六七八九十百]+籤\/$/.test(row.url) ||
      row.verse.length !== 4 || !row.verse.every(line => line.trim()) || !guide.story.trim() ||
      !guide.questions.every(text => text.trim()) || !guide.faq.every(text => text.trim())) return false;
  const count = guideWords(n).length;
  return count >= 400 && count <= 700 && ids.every(other =>
    other === n || overlap(signatures.get(n)!, signatures.get(other)!) <= 0.4);
}
export const publishedGuanyin = ids.filter(eligible);
