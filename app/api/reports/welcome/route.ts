import { claimReportForMember, isReportId } from "@/lib/commerce/access";
import { memberBenefitsEnabled } from "@/lib/member-benefits";
import { databaseRequest } from "@/lib/commerce/database";
import { assertMutation, commerceError, privateJson, readBody } from "@/lib/commerce/http";
import { limitCommerceAction } from "@/lib/commerce/rate-limit";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    assertMutation(request);
    if (!memberBenefitsEnabled) return privateJson({code:"disabled"},404);
    const { reportId } = await readBody(request);
    if (!isReportId(reportId)) return privateJson({code:"invalid"},400);
    const access = await claimReportForMember(reportId);
    if (!access?.member || !access.canRead || access.claimable) return privateJson({code:"invalid"},403);
    if (access.isFull) return privateJson({unlocked:true});
    if (!access.welcome) return privateJson({code:"used"},409);
    await limitCommerceAction("first-report",access.member.id,12);
    const result = await databaseRequest<string>("rpc/destiny_redeem_first_report", {
      method:"POST", body:{p_member:access.member.id,p_report:reportId}
    });
    return result === "unlocked" ? privateJson({unlocked:true}) : privateJson({code:result},409);
  } catch (error) { return commerceError(error); }
}
