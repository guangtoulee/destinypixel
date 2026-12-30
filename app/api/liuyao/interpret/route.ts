import { currentMember } from "@/lib/commerce/access";
import { assertMutation, commerceError, privateJson, readBody } from "@/lib/commerce/http";
import { getQuota } from "@/lib/iching/quota";
import { parseReadingInput } from "@/lib/iching/reading-request";
import { readingResponse } from "@/lib/iching/reading-stream";

export const runtime = "nodejs";
export const maxDuration = 150;

export async function GET() {
  try {
    const member = await currentMember();
    if (!member) return privateJson({ signedIn: false });
    return privateJson({ signedIn: true, ...await getQuota(member.id) });
  } catch (error) {
    return commerceError(error);
  }
}

export async function POST(request: Request) {
  try {
    assertMutation(request);
    const member = await currentMember();
    if (!member) return privateJson({ code: "login" }, 401);
    const input = parseReadingInput(await readBody(request));
    if (!input) return privateJson({ code: "invalid" }, 400);
    return await readingResponse(member.id, input, request.signal);
  } catch (error) {
    return commerceError(error);
  }
}
