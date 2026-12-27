import { after } from "next/server";
import { notifyDesk } from "@/lib/reading/notify";
import { currentMember, isReportId } from "@/lib/commerce/access";
import { isAdminMember } from "@/lib/commerce/config";
import { databaseRequest } from "@/lib/commerce/database";
import { assertMutation, commerceError, privateJson, readBody } from "@/lib/commerce/http";
import { limitCommerceAction } from "@/lib/commerce/rate-limit";
import { memberBenefitsEnabled, reservationStatus, validSlot, validSlots, validZone, type Consultation } from "@/lib/member-benefits";

export const runtime = "nodejs";
const invalid = () => privateJson({code:"invalid"},400);
export async function GET(request: Request) {
  try {
    if (!memberBenefitsEnabled) return privateJson({code:"disabled"},404);
    const member = await currentMember();
    if (!member) return privateJson({code:"login"},401);
    const admin = new URL(request.url).searchParams.get("desk") === "admin";
    if (admin && !isAdminMember(member)) return privateJson({code:"denied"},403);
    const fields = "id,kind,slots,zone,locale,status,scheduled_at,created_at";
    const query = admin
      ? `select=${fields},destiny_members(email)&status=in.(pending,confirmed)&order=created_at.desc&limit=500`
      : `select=${fields}&member_id=eq.${member.id}&order=created_at.desc&limit=20`;
    const rows = await databaseRequest<(Consultation & {destiny_members?:{email:string}})[]>("destiny_consultations?"+query);
    const now = Date.now();
    const items = rows.map(({destiny_members,...row})=>({
      ...row, status:reservationStatus(row,now), ...(admin ? {contact:destiny_members?.email} : {}),
    })).filter(row=>!admin || row.status==="confirmed" || row.status==="pending");
    const used = !admin && (await databaseRequest<{id:string}[]>(
      `destiny_consultations?select=id&member_id=eq.${member.id}&kind=eq.intro&status=in.(confirmed,completed)&limit=1`
    )).length>0;
    return privateJson({items,used,now});
  } catch(error) { return commerceError(error); }
}

export async function POST(request: Request) {
  try {
    assertMutation(request);
    if (!memberBenefitsEnabled) return privateJson({code:"disabled"},404);
    const member = await currentMember();
    if (!member) return privateJson({code:"login"},401);
    const { action, id, kind, slots, zone, locale, slot, desk } = await readBody(request);
    const admin = desk === "admin";
    if ((admin && !isAdminMember(member)) || (!admin && action !== "request" && action !== "cancel"))
      return privateJson({code:"denied"},403);
    const now = Date.now();
    let result: string;
    if (action === "request") {
      if (admin || (kind !== "intro" && kind !== "reading") || (locale !== "zh" && locale !== "en") ||
        !validZone(zone) || !validSlots(slots,now)) return invalid();
      await limitCommerceAction("book",member.id,8);
      result = await databaseRequest<string>("rpc/destiny_request_consultation", {
        method:"POST", body:{p_member:member.id,p_kind:kind,p_slots:slots,p_zone:zone,p_locale:locale},
      });
      if(result==="ok") after(async()=>{
        try{
          const [item]=await databaseRequest<Consultation[]>(
            "destiny_consultations?member_id=eq."+member.id+"&status=eq.pending&select=id,slots,kind&limit=1");
          if(item && !await notifyDesk(item)) console.error("booking_notification_not_accepted");
        }catch{console.error("booking_notification_unavailable");}
      });
    } else {
      if (!isReportId(id) || (action !== "cancel" && action !== "confirm" && action !== "decline")
        || (action === "confirm" && !validSlot(slot,now,0))) return invalid();
      await limitCommerceAction("reservation",member.id,admin?240:15);
      result = await databaseRequest<string>("rpc/destiny_decide_consultation", {
        method:"POST", body:{p_id:id,p_owner:admin?null:member.id,p_action:action,p_time:action==="confirm"?slot:null},
      });
    }
    return result==="ok" ? privateJson({ok:true}) : privateJson({code:result},409);
  } catch(error) { return commerceError(error); }
}
