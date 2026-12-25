// Opt in at build time only after applying lib/supabase/member-benefits.sql.
export const memberBenefitsEnabled = process.env.NEXT_PUBLIC_DESTINY_MEMBER_BENEFITS === "true";
export const consultationPlans = {
  intro: { minutes: 10, usd: 0 },
  reading: { minutes: 30, usd: 29 },
} as const;
export type Consultation = {
  id: string;
  kind: keyof typeof consultationPlans;
  slots: string[];
  zone: string;
  locale: "en" | "zh";
  status: "pending" | "confirmed" | "declined" | "cancelled" | "completed" | "expired";
  scheduled_at: string | null;
  created_at: string;
  contact?: string;
};
export const halfHour = 30 * 60_000;
export const minLead = 4 * halfHour;
export const horizon = 21 * 86400_000;
export function reservationStatus(row: Consultation, now: number): Consultation["status"] {
  if (row.status === "pending" && row.slots.every(slot => Date.parse(slot) <= now)) return "expired";
  if (row.status === "confirmed" && row.scheduled_at && Date.parse(row.scheduled_at) + consultationPlans[row.kind].minutes * 60000 <= now) return "completed";
  return row.status;
}
export function validZone(zone: unknown): zone is string {
  if (typeof zone !== "string" || !/^[A-Za-z0-9+_/-]{1,80}$/.test(zone)) return false;
  try { new Intl.DateTimeFormat("en", {timeZone:zone}); return true; } catch { return false; }
}
export function validSlot(value: unknown, now: number, lead = minLead): value is string {
  if (typeof value !== "string" || value.length !== 24) return false;
  const time = Date.parse(value);
  return time > now + lead && time <= now + horizon && time % halfHour === 0 && new Date(time).toISOString() === value;
}
export function validSlots(slots: unknown, now: number): slots is string[] {
  return Array.isArray(slots) && slots.length >= 1 && slots.length <= 3 &&
    new Set(slots).size === slots.length && slots.every(slot => validSlot(slot, now));
}
