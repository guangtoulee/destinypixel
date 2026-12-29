// Only these codes can travel from an AI failure to an analytics event.
const reasons = [
  "timeout", "rate_limit", "upstream_rate_limit", "parse_error",
  "incomplete", "invalid_request", "network_error", "unavailable",
] as const;
export type TarotFallbackReason = (typeof reasons)[number];

export function isTarotFallbackReason(value: unknown): value is TarotFallbackReason {
  return reasons.some(reason => reason === value);
}

export class TarotReadingError extends Error {
  constructor(readonly reason: TarotFallbackReason) {
    super(reason);
  }
}

export function tarotFailureReason(error: unknown, signal?: AbortSignal): TarotFallbackReason {
  // User cancellations are discarded at the table. The provider request
  // has only a deadline, which can surface as AbortError during body reads.
  if (signal?.aborted || (error instanceof Error &&
      (error.name === "TimeoutError" || (!signal && error.name === "AbortError")))) return "timeout";
  if (error instanceof TarotReadingError) return error.reason;
  // WebKit response.json() can throw a DOMException named SyntaxError.
  if (error instanceof Error && error.name === "SyntaxError") return "parse_error";
  if (error instanceof TypeError) return "network_error";
  return "unavailable";
}

export function tarotHttpError(status: number, upstream = false) {
  if (status === 429) return new TarotReadingError(upstream ? "upstream_rate_limit" : "rate_limit");
  if (status === 408 || status === 504) return new TarotReadingError("timeout");
  if (!upstream && status >= 400 && status < 500) return new TarotReadingError("invalid_request");
  return new TarotReadingError("unavailable");
}
