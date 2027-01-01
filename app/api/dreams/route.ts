import { randomBytes } from "node:crypto";
import { isIP } from "node:net";
import { cookies } from "next/headers";
import { currentMember } from "@/lib/commerce/access";
import { assertMutation, privateJson, readBody } from "@/lib/commerce/http";
import { limitCommerceAction } from "@/lib/commerce/rate-limit";
import { MemberAuthError } from "@/lib/member-auth-security";
import { checkDreamRequest, interpretDream } from "@/lib/dreams/ai";
import { DreamError, parseDreamRequest } from "@/lib/dreams/contract";
import {
  commitDream,
  getDreamQuota,
  guestIdentity,
  memberIdentity,
  releaseDream,
  reserveDream,
} from "@/lib/dreams/quota";

export const runtime = "nodejs";
export const maxDuration = 120;

const cookieName = "dp_dream_trial";

function sourceIp(request: Request) {
  const forwarded =
    request.headers.get("x-vercel-forwarded-for") ||
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip");
  const ip = forwarded?.split(",")[0].trim();
  if (ip && isIP(ip) === 4) return ip;
  if (ip && isIP(ip) === 6 && !ip.includes("%")) return new URL("http://[" + ip + "]").hostname;
  if (!process.env.VERCEL && ["localhost", "127.0.0.1", "[::1]"].includes(new URL(request.url).hostname))
    return "127.0.0.1";
  throw new DreamError("UNAVAILABLE");
}

async function identity(ip: string) {
  const member = await currentMember();
  if (member) return memberIdentity(member.id);
  const jar = await cookies();
  let browser = jar.get(cookieName)?.value;
  if (!browser || !/^[a-zA-Z0-9_-]{43}$/.test(browser)) {
    browser = randomBytes(32).toString("base64url");
    jar.set(cookieName, browser, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/api/dreams",
      maxAge: 365 * 86400,
    });
  }
  return guestIdentity(browser, ip);
}

function failure(error: unknown) {
  if (error instanceof DreamError) {
    const statuses = {
      INVALID_INPUT: 400,
      SAFETY: 422,
      EXHAUSTED: 429,
      BUSY: 409,
      DUPLICATE: 409,
      UNAVAILABLE: 503,
    };
    return privateJson({ code: error.code }, statuses[error.code]);
  }
  if (error instanceof MemberAuthError) {
    if (error.status === 429) {
      return privateJson({ code: "LIMITED" }, 429, { "Retry-After": String(error.retryAfter ?? 60) });
    }
    if ([400, 403, 413, 415].includes(error.status))
      return privateJson({ code: "INVALID_INPUT" }, error.status);
  }
  // Never expose account data, a user's text, or provider/database diagnostics.
  return privateJson({ code: "UNAVAILABLE" }, 503);
}

export async function GET(request: Request) {
  try {
    return privateJson(await getDreamQuota(await identity(sourceIp(request))));
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: Request) {
  try {
    assertMutation(request);
    const input = parseDreamRequest(await readBody(request, 12_288));
    checkDreamRequest(input);
    const ip = sourceIp(request);
    const owner = await identity(ip);
    const claim = await reserveDream(owner, input.requestId);
    try {
      // Charge attempts independently of successful readings, including failed
      // provider calls. Both shared limits must be available before spending.
      await limitCommerceAction("dreams-attempt", ip, 12);
      await limitCommerceAction("dreams-provider", "global", 300, 86400);
      request.signal.throwIfAborted();
      const reading = await interpretDream(input);
      request.signal.throwIfAborted();
      await commitDream(claim);
      return privateJson({ ...claim.quota, reading });
    } catch (error) {
      await releaseDream(claim).catch(() => {}); // Interrupted leases expire on their own.
      throw error;
    }
  } catch (error) {
    return failure(error);
  }
}
