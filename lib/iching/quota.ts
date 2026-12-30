import "server-only";
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { databaseRequest, StoreUnavailableError } from "@/lib/commerce/database";

export type ReadingQuota = { limit: number; remaining: number };
export type Reservation = ReadingQuota & (
  | { status: "reserved"; token: string }
  | { status: "busy" | "limited" }
  | { status: "cached"; text: string }
);

export function dailyLimit(): number {
  const value = process.env.LIUYAO_DAILY_FREE_LIMIT?.trim() ?? "";
  return /^\d+$/.test(value) && Number(value) <= 2_147_483_647 ? Number(value) : 3;
}

// AES-GCM binds each answer to this member and cast. A dedicated stable secret
// is optional and allows Supabase credential rotation during the 7-day cache.
function cacheKey() {
  const secret = process.env.LIUYAO_CACHE_SECRET?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new StoreUnavailableError();
  return Buffer.from(hkdfSync("sha256", secret, "destinypixel", "liuyao/answer/v1", 32));
}

function seal(member: string, key: string, text: string): string {
  if (!text.trim()) throw new Error("Empty reading");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", cacheKey(), iv);
  cipher.setAAD(Buffer.from(member + ":" + key));
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return "1." + Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

function open(member: string, key: string, value: string): string {
  try {
    if (!value.startsWith("1.")) throw new StoreUnavailableError();
    const bytes = Buffer.from(value.slice(2), "base64url");
    const cipher = createDecipheriv("aes-256-gcm", cacheKey(), bytes.subarray(0, 12));
    cipher.setAuthTag(bytes.subarray(12, 28));
    cipher.setAAD(Buffer.from(member + ":" + key));
    return Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString("utf8");
  } catch {
    // Never send unreadable ciphertext to the client or charge a second time.
    throw new StoreUnavailableError();
  }
}

async function request(
  action: "quota" | "reserve" | "finish",
  member: string,
  key: string | null = null,
  token: string | null = null,
  ciphertext: string | null = null,
) {
  const limit = dailyLimit();
  const reply = await databaseRequest<{ status: string; remaining: number; token?: string; ciphertext?: string }>(
    "rpc/destiny_liuyao_quota",
    {
      method: "POST",
      body: { p_member: member, p_limit: limit, p_action: action, p_key: key, p_token: token, p_ciphertext: ciphertext },
    },
  );
  if (!Number.isSafeInteger(reply?.remaining) || reply.remaining < 0 || reply.remaining > limit ||
      (action !== "reserve" && reply.status !== "ok")) {
    throw new StoreUnavailableError();
  }
  return { reply, quota: { limit, remaining: reply.remaining } };
}

export async function getQuota(userId: string): Promise<ReadingQuota> {
  return (await request("quota", userId)).quota;
}

export async function reserveReading(userId: string, key: string): Promise<Reservation> {
  const { reply, quota } = await request("reserve", userId, key);
  const { status, token, ciphertext } = reply;
  if (status === "busy" || status === "limited") return { ...quota, status };
  if (status === "reserved" && typeof token === "string" && token) return { ...quota, status, token };
  if (status === "cached" && typeof ciphertext === "string") return { ...quota, status, text: open(userId, key, ciphertext) };
  throw new StoreUnavailableError();
}

export async function finishReading(
  userId: string, key: string, token: string, text: string | null,
): Promise<ReadingQuota> {
  const encrypted = text === null ? null : seal(userId, key, text);
  return (await request("finish", userId, key, token, encrypted)).quota;
}
