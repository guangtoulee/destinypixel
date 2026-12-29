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

// Coarse, fixed form categories only. No raw field or free-form mask.
const inputKinds = ["date", "time", "short_hour", "fullwidth", "dot", "meridiem", "local_date"] as const;
export type AstrologyInputKind = (typeof inputKinds)[number];
export function isAstrologyInputKind(value: unknown): value is AstrologyInputKind {
  return inputKinds.some(kind => kind === value);
}
