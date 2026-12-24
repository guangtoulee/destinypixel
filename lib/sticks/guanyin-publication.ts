import { guanyinGuides } from "./guanyin-guides";
import { guanyinLots } from "./guanyin";

// Story titles verified against the numbered Chinese Temples Committee entries.
const checked: Record<number, string> = {
  1: "鍾離成道", 2: "蘇秦不第", 3: "董永賣身", 4: "玉蓮會十朋", 5: "劉晨遇仙",
  6: "仁貴遇主", 7: "蘇娘走難", 8: "姚能遇仙", 9: "孔明點將", 10: "龐涓觀陣",
  11: "書薦姜維", 12: "武吉遇師", 13: "羅通拜師", 14: "子牙棄官", 15: "蘇秦不第",
  16: "葉夢熊朝帝", 17: "曹操話梅止渴", 18: "曹國舅為仙", 19: "子儀封王", 20: "姜太公遇文王",
  21: "李旦龍鳳配合", 22: "六郎逢救", 23: "懷德招親", 24: "殷郊遇師", 25: "姚能受職",
  26: "鍾馗得道", 27: "劉基諫主", 28: "包公尋李后", 29: "趙子龍救阿斗", 30: "棋盤大會",
  31: "佛印會東坡", 32: "劉備求賢", 33: "咬金聘仁貴", 34: "桃園結義", 35: "唐僧取經",
  36: "湘子遇賓", 37: "李靖歸山", 38: "何文秀遇難", 39: "姜女尋夫", 40: "武則天登位",
  41: "董卓收呂布", 42: "目蓮見母", 43: "行者得道", 44: "姜維鄧艾鬥陣", 45: "仁宗遇仙",
  46: "渭水釣魚", 47: "梁灝登科", 48: "韓信掛帥", 49: "王祥求鯉", 50: "陶朱歸五湖",
  51: "孔明入川", 52: "太白醉撈明月", 53: "劉備招親", 54: "馬超追曹", 55: "周武王登位",
  56: "祿山謀反", 57: "董仲尋親", 58: "文王問卜", 59: "張良隱山", 60: "赤壁鏖兵",
  61: "蘇小妹難夫", 62: "唐僧得道", 63: "女媧氏煉石", 64: "馬前覆水", 65: "孫臏困龐涓",
  66: "霸王被困", 67: "金星試竇兒", 68: "郭汾陽祝壽", 69: "梅開二度", 70: "李密反唐",
  71: "文君訪相如", 72: "王莽求賢", 73: "陳橋兵變", 74: "秦敗擒三帥", 75: "伍員夜出昭關",
  76: "洪武看牛", 77: "捧璧歸趙", 78: "臨潼救駕", 79: "暗扶倒銅旗", 80: "智遠投軍",
  81: "風送滕王閣", 82: "火燒葫蘆谷", 83: "李淵登位", 84: "莊子試妻", 85: "韓文公遇雪",
  86: "商輅中三元", 87: "咬金探地穴", 88: "龐洪畏包公", 89: "大看瓊花", 90: "葦佩遇仙",
  91: "三英戰呂布", 92: "蔡卿報恩", 93: "高君保招親", 94: "伯牙訪友", 95: "曹丕稱帝",
  96: "竇燕山積善", 97: "六出祁山", 98: "吉平遇難", 99: "陶三春掛帥", 100: "三教談道",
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
// All complete readings are public. The search rollout has a separate review step.
export const publishedGuanyin = ids.filter(eligible);
const firstReadingBatch = new Set([1, 4, 8, 9, 11, 12, 13, 14, 16, 18, 20, 21, 29, 42, 43, 45, 47, 48, 51, 53]);
export const indexableGuanyin = publishedGuanyin.filter(n => firstReadingBatch.has(n));

export const guanyinPublishedAt = "2026-12-21";
export function guanyinReadingModifiedAt(n: number) {
  return firstReadingBatch.has(n) ? "2026-12-24" : guanyinPublishedAt;
}
