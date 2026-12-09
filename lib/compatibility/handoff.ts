/**
 * One-use, short-lived sessionStorage handoff from Compatibility Journal guides
 * directly into /compatibility#compare. Birth dates never appear in URLs.
 */
export const compatibilityHandoffKey = "destinypixel-compatibility-handoff";
const maxAgeMs = 15 * 60 * 1000;

type StorageAccess = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export type CompatibilityHandoffPayload = {
  date0?: string;
  date1?: string;
  unknown0: boolean;
  unknown1: boolean;
};

function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value &&
    value >= "1800-01-01" &&
    value <= "2100-12-31"
  );
}

export function offerCompatibilityHandoff(
  storage: StorageAccess,
  payload: CompatibilityHandoffPayload,
  now = Date.now(),
): void {
  try {
    const clean: CompatibilityHandoffPayload & { expiresAt: number } = {
      ...(isValidIsoDate(payload.date0) ? { date0: payload.date0 } : {}),
      ...(isValidIsoDate(payload.date1) ? { date1: payload.date1 } : {}),
      unknown0: Boolean(payload.unknown0),
      unknown1: Boolean(payload.unknown1),
      expiresAt: now + maxAgeMs,
    };
    storage.setItem(compatibilityHandoffKey, JSON.stringify(clean));
  } catch {
    // Storage may be disabled in private contexts; plain link navigation still works.
  }
}

export function takeCompatibilityHandoff(
  storage: StorageAccess,
  now = Date.now(),
): CompatibilityHandoffPayload | null {
  try {
    const raw = storage.getItem(compatibilityHandoffKey);
    storage.removeItem(compatibilityHandoffKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !Number.isFinite(parsed.expiresAt) ||
      parsed.expiresAt <= now ||
      parsed.expiresAt > now + maxAgeMs
    ) {
      return null;
    }
    return {
      ...(isValidIsoDate(parsed.date0) ? { date0: parsed.date0 } : {}),
      ...(isValidIsoDate(parsed.date1) ? { date1: parsed.date1 } : {}),
      unknown0: Boolean(parsed.unknown0),
      unknown1: Boolean(parsed.unknown1),
    };
  } catch {
    return null;
  }
}
