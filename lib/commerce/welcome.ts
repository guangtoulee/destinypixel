import "server-only";
import { memberBenefitsEnabled } from "@/lib/member-benefits";
import { isAdminMember, paidReportsEnabled } from "./config";
import { databaseRequest } from "./database";

export async function welcomeOffer(member: Parameters<typeof isAdminMember>[0]) {
  if (!memberBenefitsEnabled || isAdminMember(member)) return { available: false, reportId: null };
  const [claimed] = member ? await databaseRequest<{report_id: string}[]>(
    `destiny_first_reports?member_id=eq.${member.id}&select=report_id&limit=1`
  ) : [];
  return {
    available: !claimed && paidReportsEnabled() && Boolean(process.env.DEEPSEEK_API_KEY),
    reportId: claimed?.report_id ?? null,
  };
}
