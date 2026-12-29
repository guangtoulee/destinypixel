import { isTarotFallbackReason, tarotHttpError, TarotReadingError } from "./tarot-fallback";

export type CelestialReading = {
  summary: string;
  sections: Array<{ title: string; body: string }>;
  reflection: string;
};
export function parseCelestialReading(raw: string): CelestialReading {
  if (raw.length > 16000) throw new TarotReadingError("parse_error");
  const value = JSON.parse(raw);
  const text = (v: unknown, max: number, min = 3) => {
    if (
      typeof v !== "string" ||
      v.trim().length < min ||
      v.length > max ||
      /[<>]|https?:\/\//i.test(v)
    )
      throw new TarotReadingError("parse_error");
    return v.trim();
  };
  if (
    !value ||
    !Array.isArray(value.sections) ||
    value.sections.length < 3 ||
    value.sections.length > 6
  )
    throw new TarotReadingError("parse_error");
  return {
    summary: text(value.summary, 1400),
    sections: value.sections.map((s: { title: unknown; body: unknown }) => ({
      // Two-character Chinese headings such as 感情 and 工作 are complete.
      title: text(s?.title, 120, 2),
      body: text(s.body, 2200),
    })),
    reflection: text(value.reflection, 700),
  };
}

export async function readTarotResponse(response: Response): Promise<CelestialReading> {
  // Proxies can respond with HTML, including on 429 or 504.
  if (!response.ok) throw tarotHttpError(response.status);
  const result = await response.json();
  if (result?.status === "limited") throw new TarotReadingError("rate_limit");
  if (result?.status === "unavailable") {
    throw new TarotReadingError(isTarotFallbackReason(result.reason) ? result.reason : "unavailable");
  }
  if (!result?.reading) throw new TarotReadingError("parse_error");
  return parseCelestialReading(JSON.stringify(result.reading));
}
