import type { BirthTimeErrorCode } from "@/lib/engines/time";

// Only these fixed codes may cross the API → UI → analytics boundary.
export const birthInputErrors = [
  "invalid-date-time", "unsupported-year", "invalid-timezone", "invalid-location",
  "ambiguous-local-time", "nonexistent-local-time",
] as const satisfies readonly BirthTimeErrorCode[];

const reasons = [
  ...birthInputErrors, "invalid-input", "forbidden", "limited", "timeout",
  "network", "server", "invalid-response", "client",
] as const;
export type AstrologyErrorReason = (typeof reasons)[number];
export function isAstrologyErrorReason(value: unknown): value is AstrologyErrorReason {
  return typeof value === "string" && reasons.some(reason => reason === value);
}
