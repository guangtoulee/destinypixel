export type SearchScope = "all" | "tools" | "journal";
export type SearchItem = {
  href: string;
  title: string;
  section: string;
  terms: string;
  topics?: readonly string[];
  tool?: string;
};

// Ignore pinyin tones and punctuation without stripping Cyrillic diacritics.
function normalized(text: string) {
  return text.toLowerCase().normalize("NFKD")
    .replace(/([a-z])\p{M}+/gu, "$1")
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// Numbered hexagrams have a single canonical article in each language.
// Match the whole number so e.g. "Hexagram 1" never opens 11, 21 or 61.
const digits = "零一二三四五六七八九";
const chineseNumbers = Array.from({ length: 65 }, (_, n) => {
  if (n < 10) return digits[n];
  const tens = n < 20 ? "" : digits[Math.floor(n / 10)];
  return tens + "十" + (n % 10 ? digits[n % 10] : "");
});

function hexagramPath(compact: string) {
  const matched = compact.match(/^(?:iching|yijing|易经|易經|周易)?(?:(?:hexagram|гексаграмма|卦)(\d{1,3})|第?(\d{1,3}|[一二三四五六七八九十]{1,3})卦)$/u);
  if (!matched) return;
  const term = matched[1] || matched[2];
  const n = /^\d+$/.test(term) ? Number(term) : chineseNumbers.indexOf(term);
  return n >= 1 && n <= 64 ? `/journal/hexagram-${String(n).padStart(2,"0")}` : "";
}

export function findItems(
  items: readonly SearchItem[],
  input: string,
  scope: SearchScope,
  topic?: string,
): SearchItem[] {
  const query = normalized(input);
  if (!query) return [];
  const words = query.split(" ");
  const phrase = query.replaceAll(" ", "");
  const single = hexagramPath(phrase);
  const matches: { item: SearchItem; rank: number }[] = [];
  for (const item of items) {
    if ((scope === "tools" && !item.tool) || (scope === "journal" && item.tool)) continue;
    if (topic && !item.topics?.includes(topic)) continue;
    if (single !== undefined) {
      if (single && item.href.split("?")[0] === single) return [item];
      continue;
    }
    const title = normalized(item.title).replaceAll(" ", "");
    const alt = normalized(item.terms);
    const all = title + " " + alt.replaceAll(" ", "") + " " + normalized(item.section);
    // Treat short words as part of a phrase: "I Ching" shouldn't match "reaching".
    if (!all.includes(phrase) && (words.some(word => word.length === 1) || !words.every(word => all.includes(word)))) continue;
    const exactTerm = ` ${alt} `.includes(` ${query} `);
    const rank = title === phrase ? 0
      : item.tool && (title.includes(phrase) || exactTerm) ? 1
      : title.startsWith(phrase) ? 2
      : title.includes(phrase) ? 3
      : words.every(word => title.includes(word)) ? 4
      : item.tool || exactTerm ? 5 : 6;
    matches.push({ item, rank });
  }
  return matches.sort((a,b) => a.rank - b.rank).map(match => match.item);
}
