// Regenerate after an editorial change with
// node --conditions=react-server --import tsx scripts/iching-focus.ts
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chineseReading } from "../lib/hexagram-learning/annotations";
import { loadHexagramSource } from "../lib/hexagram-learning/content";
import { hexagramCatalog } from "../lib/hexagram-learning/metadata";

// The workbench needs 450 short passages, not 256 full-length articles.
// The Chinese notes themselves already live in zhouyi-notes.json.
export async function extractPassages() {
  const rows = [];
  for (const { id } of hexagramCatalog("zh")) {
    const [zh, en, ru] = await Promise.all([
      loadHexagramSource(id, "zh"),
      loadHexagramSource(id, "en"),
      loadHexagramSource(id, "ru"),
    ]);
    if (!zh || !en || !ru) throw new Error("Missing hexagram article " + id);
    const reading = chineseReading(zh, "zh");
    const originals = [zh.guaci.classical, ...reading.lines.map(l => l.classical)];
    if (reading.special) originals.push(reading.special.classical);
    function practical(article: typeof en | typeof ru) {
      if (!article) throw new Error("Missing translation " + id);
      const texts = [article.plainSummary, ...article.lineNotes.map(l => l.focus)];
      if (article.specialStatement) texts.push(article.specialStatement.classicalTranslation);
      if (texts.length !== originals.length || !texts.every(t => t?.trim())) {
        throw new Error("Incomplete passage set " + id);
      }
      return texts;
    }
    rows.push({
      originals,
      en: practical(en),
      ru: practical(ru),
      ...(reading.special && { special: reading.special.plain }),
    });
  }
  return rows;
}

if (process.argv[1]?.endsWith("iching-focus.ts")) {
  void extractPassages().then(rows => {
    const path = join(process.cwd(), "lib/iching/focus-data/passages.json");
    writeFileSync(path, JSON.stringify(rows, null, 2) + "\n");
  });
}
