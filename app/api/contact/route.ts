import { assertMutation, readBody, privateJson } from "@/lib/commerce/http";
import { limitCommerceAction } from "@/lib/commerce/rate-limit";
import { MemberAuthError, normalizeMemberEmail } from "@/lib/member-auth-security";
import { defaultSupportEmail } from "@/lib/support-inbox.server";

export const runtime = "nodejs";

const unavailable = () => privateJson({ code: "UNAVAILABLE" }, 503);
const invalid = () => privateJson({ code: "INVALID_INPUT" }, 400);

export async function POST(request: Request) {
  try {
    assertMutation(request);
    const body = await readBody(request);
    if (Object.keys(body).some(key => !["email", "message", "website"].includes(key))) return invalid();
    if (body.website) return privateJson({ ok: true });
    if (typeof body.email !== "string" || /[\r\n]/.test(body.email)
      || typeof body.message !== "string" || !body.message.trim() || body.message.length > 1600
      || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(body.message)) return invalid();
    const email = normalizeMemberEmail(body.email);
    const from = process.env.DESTINY_AUTH_EMAIL_FROM?.trim();
    const apiKey = process.env.RESEND_API_KEY;
    if (!from || from.length > 200 || /[\r\n]/.test(from) || !apiKey || !/^[\x21-\x7E]+$/.test(apiKey)) return unavailable();
    const ip = (request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown").slice(0, 100);
    await limitCommerceAction("support-contact-ip", ip, 3, 3600);
    await limitCommerceAction("support-contact-global", "daily", 30, 86400);
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [defaultSupportEmail], reply_to: email,
        subject: "DestinyPixel website contact",
        text: `Website message · unverified reply address: ${email}\n\n${body.message.trim()}`,
      }),
    });
    if (!result.ok) return unavailable();
    const receipt = await result.json();
    return typeof receipt?.id === "string" && receipt.id.trim() ? privateJson({ ok: true }) : unavailable();
  } catch (error) {
    if (error instanceof MemberAuthError) {
      return privateJson({ code: error.code }, error.status, error.status === 429 ? { "Retry-After": String(error.retryAfter || 60) } : {});
    }
    return unavailable();
  }
}
