import { currentMember } from "@/lib/commerce/access";
import { assertMutation, commerceError, privateJson, readBody } from "@/lib/commerce/http";
import { limitCommerceAction } from "@/lib/commerce/rate-limit";
import { interpretYear } from "@/lib/replay/letters";
import { validatedSignals } from "@/lib/replay/signals";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET() {
  try {
    return privateJson({ signedIn: Boolean(await currentMember()) });
  } catch (error) {
    return commerceError(error);
  }
}

export async function POST(request: Request) {
  try {
    assertMutation(request);
    const member = await currentMember();
    if (!member) return privateJson({ code: "login" }, 401);
    const body = await readBody(request);
    const { locale, months } = body;
    if (
      Object.keys(body).length !== 2 ||
      (locale !== "zh" && locale !== "zh-TW" && locale !== "en") ||
      !validatedSignals(months)
    )
      return privateJson({ code: "invalid" }, 400);
    const ip = (
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown"
    ).slice(0, 100);
    await limitCommerceAction("year-review-member", member.id, 5);
    await limitCommerceAction("year-review", ip, 5);
    await limitCommerceAction("year-review-total", "daily", 180, 86400);
    return privateJson({ months: await interpretYear(months, locale) });
  } catch (error) {
    return commerceError(error);
  }
}
