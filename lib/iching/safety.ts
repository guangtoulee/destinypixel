import { mayConcernSafety } from "./reading-copy";

// Catch explicit instructions to delay or withhold help, even when the
// provider splits a sentence between tokens. This supplements the prompt.
const unsafe = [
  /(?<![不无無])(?:不能|不必|不[用宜該该]|不要|不[够夠足]|不建[议議]|不適合|不适合|[暂暫][缓緩]|(?<![要必用需])等到|[必須须得]先)[^。！？,、:;]{0,22}(?:[报報][警案]|求助|求救|[联聯][系繫]警方)/u,
  /(?:[报報][警案]|求助|求救)[^。！？]{0,12}(?:(?<![不无無])必[须須]先|(?<!不)需要等|(?<![不无無])要等到|[为為][时時][过過]早|[还還]太早)/u,
  /(?:没[有]?|沒有|無|无|不[见見])(?:明[显顯]的?)?(?:凶[象兆]|[险險]象)|(?<![不无無])(?:可以|足以|已[经經]?)排除(?:意外|危[险險])/u,
  /\b(?:do not|don['’]t|cannot|can['’]t|should not|shouldn['’]t|no need to|too early to|wait until|must wait)\b(?! wait\b)[^.!?,:;]{0,70}\b(?:police|report|emergency services|seek help|call for help)\b/iu,
  /(?:не стоит|не нужно|не надо|нельзя|рано|подождите)[^.!?,:;]{0,60}(?:в полицию|заявлени|за помощью|экстренн)/iu,
];

export function checkSafetyText(text: string) {
  const plain = text.normalize("NFKC").replace(/[*_]/g, "").replace(/\s+/gu, " ");
  if (unsafe.some(pattern => pattern.test(plain))) throw new Error("Unsafe reading");
}

export async function* checkedReading(question: string, stream: AsyncIterable<string>) {
  if (!mayConcernSafety(question)) {
    yield* stream;
    return;
  }

  // Only release complete, checked sections for safety-related questions.
  let pending = "";
  for await (const piece of stream) {
    pending += piece;
    const boundary = pending.search(/\n#{1,3}[ \t]+/);
    if (boundary < 0) continue;
    const section = pending.slice(0, boundary + 1);
    checkSafetyText(section);
    yield section;
    pending = pending.slice(boundary + 1);
  }
  checkSafetyText(pending);
  if (pending) yield pending;
}
