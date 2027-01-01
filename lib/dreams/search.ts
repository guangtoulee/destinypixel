import type { DreamCategory, DreamSlug } from "./types";

export type DreamSearchIndexItem = {
  slug: DreamSlug;
  category: DreamCategory;
  title: string;
  terms: string[];
};
const normalize = (v: string) =>
  v
    .normalize("NFKC")
    .toLowerCase()
    .replace(
      /\b(dreams?|dreamt|dreaming|dreamed|of|about|i|a|my|the|meaning|in|an|was|what|does|it|mean|to)\b/g,
      " ",
    )
    .replace(/夢見|梦见|夢到|梦到|做夢|做梦|什麼意思|什么意思|代表|周公解夢|周公解梦|我/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

// One mistyped letter in a reasonably long English keyword.
function near(a: string, b: string) {
  if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1 || !/^[a-z]+$/.test(a + b))
    return false;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i])
      return (
        a.slice(i + Number(a.length >= b.length)) === b.slice(i + Number(b.length >= a.length)) ||
        (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
      );
  }
  return true;
}
export function findDreams(list: DreamSearchIndexItem[], raw: string) {
  const q = normalize(raw);
  if (!q) return list;
  return list
    .map((entry) => {
      let score = 0;
      for (const t of entry.terms) {
        const term = normalize(t);
        if (!term) continue;
        if (q === term) {
          score = 100;
          break;
        }
        if (term.includes(q)) score = Math.max(score, 70);
        if (/[\u3400-\u9fff]/.test(term) && q.includes(term))
          score = Math.max(score, 50 + Math.min(18, term.length));
        if ((" " + q + " ").includes(" " + term + " ")) score = Math.max(score, 55);
        if (near(q, term)) score = Math.max(score, 35);
      }
      return { entry, score };
    })
    .filter((v) => v.score)
    .sort((a, b) => b.score - a.score)
    .map((v) => v.entry);
}
