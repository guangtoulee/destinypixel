import "server-only";
import { createHmac, randomInt } from "node:crypto";
import { databaseRequest, StoreUnavailableError } from "@/lib/commerce/database";
import { memberAuthDatabaseRequest, MemberAuthError } from "@/lib/member-auth-security";
import { DreamError, type DreamQuota } from "./contract";

// membership-auth.sql: key_hash is a primary key, access is service-role only.
// No RPC counter can address these separately namespaced keys. Each completed
// slot has hits=1. A pending slot has a random hits>1 and its lease deadline in
// window_start. No dream, raw identifier or generated text belongs in a row.
const table = "destiny_auth_rate_limits";
const memberLimit = 3;
type Row = { key_hash: string; hits: number; window_start: string };
type Identity = { member: boolean; slots: string[] };
type Claim = { keys: string[]; hits: number; expires: string; quota: DreamQuota };

function key(kind: string, value: string) {
  const secret =
    process.env.AUTH_RATE_LIMIT_SECRET ||
    process.env.DESTINY_AUTH_RATE_LIMIT_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new StoreUnavailableError();
  return createHmac("sha256", secret)
    .update("dp:dreams:v1:" + kind + ":" + value)
    .digest("hex");
}

export function memberIdentity(id: string): Identity {
  return { member: true, slots: Array.from({ length: memberLimit }, (_, i) => key("member:" + i, id)) };
}

export function guestIdentity(browser: string, ip: string): Identity {
  return { member: false, slots: [key("browser", browser), key("ip", ip)] };
}

function match(keys: string[]) {
  return table + "?key_hash=in.(" + keys.join(",") + ")";
}

async function slots(keys: string[]) {
  const rows = await databaseRequest<Row[]>(match(keys) + "&select=key_hash,hits,window_start");
  if (
    !Array.isArray(rows) ||
    !rows.every(
      (row) =>
        keys.includes(row.key_hash) &&
        Number.isSafeInteger(row.hits) &&
        row.hits > 0 &&
        Number.isFinite(Date.parse(row.window_start)),
    )
  ) {
    throw new StoreUnavailableError();
  }
  return rows;
}

function active(row: Row) {
  return row.hits === 1 || Date.parse(row.window_start) > Date.now();
}

function balance({ member, slots }: Identity, rows: Row[]): DreamQuota {
  const used = rows.filter((row) => slots.includes(row.key_hash)).length;
  const limit = member ? memberLimit : 1;
  return { member, limit, remaining: Math.max(0, limit - used) };
}

export async function getDreamQuota(identity: Identity) {
  return balance(identity, (await slots(identity.slots)).filter(active));
}

export async function reserveDream(identity: Identity, requestId: string): Promise<Claim> {
  const requestKey = key("request", identity.slots[0] + ":" + requestId);
  const tested = [...identity.slots, requestKey];
  // A single INSERT statement claims the slot(s) and request ID together.
  // Never use upsert or ignore-duplicates: a guest must win BOTH unique keys.
  for (let attempt = 0; attempt <= identity.slots.length; attempt++) {
    const rows = await slots(tested);
    const taken = rows.filter(active);
    const same = taken.find((row) => row.key_hash === requestKey);
    if (same) throw new DreamError(same.hits === 1 ? "DUPLICATE" : "BUSY");
    const quota = balance(identity, taken);
    if (!quota.remaining) {
      const spent = taken.filter((row) => row.hits === 1);
      throw new DreamError(balance(identity, spent).remaining ? "BUSY" : "EXHAUSTED");
    }
    if (taken.length < rows.length) {
      // Even if a worker just completed, the DELETE can only match expired leases.
      await databaseRequest(match(tested) + "&hits=gt.1&window_start=lte.now", { method: "DELETE" });
    }
    const free = identity.slots.filter((slot) => !taken.some((row) => row.key_hash === slot));
    const keys = [...(identity.member ? free.slice(0, 1) : free), requestKey].sort();
    const hits = randomInt(2, 2_147_483_647);
    const expires = new Date(Date.now() + 3 * 60_000).toISOString();
    const claim = { keys, hits, expires, quota: { ...quota, remaining: quota.remaining - 1 } };
    try {
      // This adapter preserves PostgREST 409 conflicts, unlike databaseRequest.
      const inserted = await memberAuthDatabaseRequest<Row[]>(table, {
        method: "POST",
        body: JSON.stringify(keys.map((key_hash) => ({ key_hash, hits, window_start: expires }))),
      });
      if (
        !Array.isArray(inserted) ||
        inserted.length !== keys.length ||
        !keys.every((key) => inserted.some((row) => row.key_hash === key && row.hits === hits))
      ) {
        throw new StoreUnavailableError();
      }
      return claim;
    } catch (error) {
      // A simultaneous submission may have claimed this slot. Read again and
      // try a different member slot. Never retry an ambiguous network failure.
      if (!(error instanceof MemberAuthError) || error.status !== 409) {
        await releaseDream(claim).catch(() => {});
        throw error;
      }
    }
  }
  throw new DreamError("BUSY");
}

function owned({ keys, hits, expires }: Claim) {
  return match(keys) + "&hits=eq." + hits + "&window_start=eq." + encodeURIComponent(expires);
}

export async function releaseDream(claim: Claim) {
  await databaseRequest(owned(claim), { method: "DELETE" });
}

export async function commitDream(claim: Claim) {
  // Guard both the lease owner and deadline. A dead worker can neither settle
  // nor release another request, even if that request reuses the same slot.
  const settled = new Date().toISOString();
  const rows = await databaseRequest<Row[]>(owned(claim) + "&window_start=gt.now", {
    method: "PATCH",
    body: { hits: 1, window_start: settled },
  }).catch(() => slots(claim.keys)); // A timeout may happen after the database committed.
  if (
    !Array.isArray(rows) ||
    rows.length !== claim.keys.length ||
    !rows.every((row) => row.hits === 1 && Date.parse(row.window_start) === Date.parse(settled))
  ) {
    throw new StoreUnavailableError();
  }
}
