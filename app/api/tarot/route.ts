import { assertMutation, readBody } from "@/lib/commerce/http";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { parseTarotInput } from "@/lib/celestial/tarot";
import { tarotCards } from "@/lib/celestial/tarot-meanings";
import { celestialCopy } from "@/lib/celestial/copy";
import {
  celestialError,
  celestialGuard,
  celestialInterpret,
} from "@/lib/celestial/api";
export const runtime = "nodejs";
export const maxDuration = 60;
export async function POST(request: Request) {
  try {
    assertMutation(request);
    const ip = celestialGuard(request),
      // 3,500 UTF-16 units of localized text plus up to 78 cards can
      // exceed the default 8 KiB. Field and card limits still apply below.
      raw = await readBody(request, 32 * 1024),
      draw = parseTarotInput(raw, true),
      locale = normalizeReportLocale(
        typeof raw.locale === "string" ? raw.locale : "en",
      );
    const copy = celestialCopy(locale), meanings = tarotCards(locale);
    return celestialInterpret(
      "tarot",
      {
        ...draw,
        cards: draw.cards.map((c) => ({
          ...c,
          name: meanings.find(card => card.id === c.id)?.name || c.name,
          position:
            draw.mode === "free"
              ? `Draw ${c.slot + 1}`
              : copy.positions[draw.spread][c.slot],
        })),
      },
      locale,
      ip,
    );
  } catch (error) {
    return celestialError(error);
  }
}
