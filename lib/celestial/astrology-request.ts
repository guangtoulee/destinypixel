import { planetSymbols, type NatalChart } from "./astrology";
import { birthInputErrors, type AstrologyErrorReason } from "./astrology-errors";
import type { NatalReading } from "./natal-reading";

export class AstrologyRequestError extends Error {
  constructor(readonly reason: AstrologyErrorReason) {
    super(reason);
  }
}

// Some in-app browsers have fetch and AbortController but neither
// AbortSignal.any nor AbortSignal.timeout. Keep cancellation active through
// the body read, and distinguish a new submission from a real timeout.
async function post(payload: Record<string, unknown>, signal: AbortSignal, timeout: number) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
  signal.addEventListener("abort", cancel, { once: true });
  const timer = setTimeout(cancel, timeout);
  try {
    const response = await fetch("/api/astrology", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (response.status === 403) throw new AstrologyRequestError("forbidden");
    if (response.status === 429) throw new AstrologyRequestError("limited");
    if (response.status >= 500) throw new AstrologyRequestError("server");
    const body = await response.json();
    if (!response.ok) {
      const code = birthInputErrors.find(value => value === body?.code);
      throw new AstrologyRequestError(code ?? "invalid-input");
    }
    return body;
  } catch (error) {
    if (signal.aborted) throw error;
    if (controller.signal.aborted) throw new AstrologyRequestError("timeout");
    if (error instanceof AstrologyRequestError) throw error;
    throw new AstrologyRequestError(error instanceof SyntaxError ? "invalid-response" : "network");
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", cancel);
  }
}

const planets = Object.keys(planetSymbols);
export async function requestChart(payload: Record<string, unknown>, signal: AbortSignal): Promise<NatalChart> {
  const chart: NatalChart | undefined = (await post(payload, signal, 25000))?.chart;
  // The wheel and the results panel use positional indexes and numeric fields.
  // A login page or partial JSON must never replace the previous view as a success.
  if (!chart || !Array.isArray(chart.placements) || chart.placements.length !== planets.length ||
      !chart.placements.every((p, i) => p?.body === planets[i] &&
        [p.longitude, p.degreeInSign, p.house, p.speed].every(Number.isFinite)) ||
      !Array.isArray(chart.houses) || chart.houses.length !== 12 || !chart.houses.every(Number.isFinite) ||
      !Array.isArray(chart.elements) || chart.elements.length !== 4 || !chart.elements.every(Number.isFinite) ||
      !Array.isArray(chart.aspects) || !chart.aspects.every(a => Array.isArray(a?.bodies) &&
        a.bodies.length === 2 && a.bodies.every(name => planets.includes(name)) && Number.isFinite(a.orb)) ||
      ![chart.ascendant, chart.midheaven, chart.latitude, chart.longitude, Date.parse(chart.utc)].every(Number.isFinite)) {
    throw new AstrologyRequestError("invalid-response");
  }
  return chart;
}

export async function requestInterpretation(payload: Record<string, unknown>, signal: AbortSignal): Promise<NatalReading> {
  const body = await post({ ...payload, mode: "interpret" }, signal, 150000);
  if (body?.status === "limited") throw new AstrologyRequestError("limited");
  const reading: NatalReading | undefined = body?.reading;
  if (!reading || !Array.isArray(reading.entries) || reading.entries.length === 0 ||
      !reading.entries.every(entry => entry && [entry.id, entry.meaning, entry.reading, entry.practice]
        .every(value => typeof value === "string")) ||
      typeof reading.summary !== "string" || typeof reading.reflection !== "string") {
    throw new AstrologyRequestError("invalid-response");
  }
  return reading;
}
