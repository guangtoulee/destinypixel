import { currentMember, isReportId } from "@/lib/commerce/access";
import { isAdminMember } from "@/lib/commerce/config";
import { databaseRequest } from "@/lib/commerce/database";
import { assertMutation, commerceError, privateJson, readBody } from "@/lib/commerce/http";
import { limitCommerceAction } from "@/lib/commerce/rate-limit";
import { memberBenefitsEnabled } from "@/lib/member-benefits";
import { cleanText, isLanguage, type RoomState } from "@/lib/reading/contracts";
import { translate } from "@/lib/reading/translation";

export const runtime = "nodejs";
export const maxDuration = 60;
const fail = (code: string, status = 400) => privateJson({ code }, status);
type Reply =
  | RoomState
  | { code: "early" | "ended" | "occupied" | "denied" | "join" | "waiting" | "invalid" | "language" };
function respond(result: Reply) {
  return result.code === "ok" ? privateJson(result) : fail(result.code, result.code === "denied" ? 403 : 409);
}
export async function POST(request: Request) {
  try {
    assertMutation(request);
    if (!memberBenefitsEnabled) return fail("disabled", 404);
    const member = await currentMember();
    if (!member) return fail("login", 401);
    const { id, action, desk, after = 0, lang, nonce, text, translation } = await readBody(request);
    const reader = desk === "admin";
    if (reader && !isAdminMember(member)) return fail("denied", 403);
    if (
      !isReportId(id) ||
      typeof action !== "string" ||
      !["join", "sync", "pause", "resume", "preview", "review", "send"].includes(action) ||
      typeof after !== "number" ||
      !Number.isSafeInteger(after) ||
      after < 0
    )
      return fail("invalid");
    if (!reader && ["pause", "resume", "preview", "review"].includes(action)) return fail("denied", 403);
    const sync = (op: string, original?: string, translated?: string) =>
      databaseRequest<Reply>("rpc/destiny_reading_sync", {
        method: "POST",
        body: {
          p_booking: id,
          p_actor: member.id,
          p_reader: reader,
          p_op: op,
          p_after: after,
          p_lang: isLanguage(lang) ? lang : null,
          p_nonce: isReportId(nonce) ? nonce : null,
          p_text: original ?? null,
          p_translation: translated ?? null,
        },
      });
    if (action === "sync") return respond(await sync("sync"));
    if (["join", "pause", "resume"].includes(action)) {
      await limitCommerceAction("room-state", member.id, 60, 600);
      return respond(await sync(action));
    }
    const message = cleanText(text);
    if (!isLanguage(lang) || !message || !isReportId(nonce)) return fail("invalid");
    // Check room, clock and any retry before calling the translator. Rechecked under
    // the same booking lock when appending, including a language change in flight.
    const gate = await sync("check");
    if (gate.code !== "ok" || gate.duplicate) return respond(gate);
    await limitCommerceAction("room-words", member.id, 25, 60);
    await limitCommerceAction("room-cap", id, 420, 3600);
    let translated = "";
    try {
      if (reader && lang !== "zh") {
        if (action === "preview") {
          translated = await translate(message, "zh", lang);
          return privateJson({ code: "preview", translation: translated });
        }
        translated = cleanText(translation, 1800);
        if (!translated) return fail("invalid");
        if (action === "review")
          return privateJson({ code: "review", back: await translate(translated, lang, "zh") });
      } else {
        if (action !== "send") return fail("invalid");
        translated = reader ? message : await translate(message, lang, "zh");
      }
    } catch {
      return fail("translation", 502);
    }
    return respond(await sync("send", message, translated));
  } catch (e) {
    return commerceError(e);
  }
}
