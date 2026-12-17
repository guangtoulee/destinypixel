import { serverCityById } from "@/lib/geo/server-city";
import { natalReadingPayload } from "@/lib/celestial/natal-reading-ai";
import { assertMutation, readBody, privateJson } from "@/lib/commerce/http";
import { BirthTimeValidationError } from "@/lib/engines/time";
import {
  calculateNatalChart,
  parseNatalInput,
} from "@/lib/celestial/astrology";
import {
  celestialError,
  celestialGuard,
  celestialInterpret,
} from "@/lib/celestial/api";
export const runtime = "nodejs";
export const maxDuration = 180;
export async function POST(request: Request) {
  try {
    assertMutation(request);
    const ip = celestialGuard(request),
      raw = await readBody(request),
      { input, locale, mode } = parseNatalInput(raw, serverCityById(raw.cityId));
    let chart;
    try {
      chart = calculateNatalChart(input);
    } catch (error) {
      if (error instanceof BirthTimeValidationError) throw error;
      // Do not blame the submitted fields for an unexpected engine failure.
      return privateJson({ code: "CALCULATION_FAILED" }, 500);
    }
    if (mode === "calculate") return privateJson({ chart });
    return celestialInterpret(
      "astrology",
      natalReadingPayload(chart),
      locale,
      ip,
    );
  } catch (error) {
    if (error instanceof BirthTimeValidationError)
      return privateJson({ code: error.code }, 400);
    return celestialError(error);
  }
}
