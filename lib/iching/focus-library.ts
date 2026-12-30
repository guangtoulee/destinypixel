import "server-only";
import type { ReportLocale } from "@/lib/report-i18n";
import { chineseText } from "@/lib/hexagram-learning/annotations";
import { hexagramCatalog } from "@/lib/hexagram-learning/metadata";
import notes from "@/content/hexagrams/zhouyi-notes.json";
import type { FocusLibrary } from "./focus";
import passages from "./focus-data/passages.json";

const byLocale = new Map<ReportLocale, FocusLibrary>();

/** Only this locale's short readings cross the server/client boundary. */
export function focusLibrary(locale: ReportLocale): FocusLibrary {
  const saved = byLocale.get(locale);
  if (saved) return saved;
  const entries = hexagramCatalog(locale).map(({ id, displayName: name, kingWenNumber }) => {
    const row = passages[kingWenNumber - 1];
    const originals = row.originals;
    if (locale === "en" || locale === "ru") return { name, originals, plain: row[locale] };
    const source = notes[id as keyof typeof notes];
    const texts = [source.judgment, ...source.lines];
    if (row.special) texts.push(row.special);
    return { name, originals, plain: texts.map(text => chineseText(locale, text)) };
  });
  const library = { locale, entries };
  byLocale.set(locale, library);
  return library;
}
