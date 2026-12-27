import "server-only";
import { defaultSupportEmail } from "@/lib/support-inbox.server";
import { consultationPlans, type Consultation } from "@/lib/member-benefits";

type RequestNote = Pick<Consultation, "id" | "slots" | "kind">;
export function bookingNote(item: RequestNote) {
  const times = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const kind = item.kind === "intro" ? "免费初聊" : "一对一详谈";
  return {
    subject: "DestinyPixel 有新预约 · " + kind + " " + consultationPlans[item.kind].minutes + " 分钟",
    text: [
      "预约号 #" + item.id.slice(0, 8).toUpperCase(),
      "对方方便的时间（北京时间）",
      ...item.slots.map((s) => "· " + times.format(new Date(s))),
      "",
      "请登录后台选定一个时间。确认后，双方到点在预约卡片进入解读室。",
      "https://www.destinypixel.com/admin?locale=zh#appointments",
    ].join("\n"),
  };
}
export async function notifyDesk(item: RequestNote) {
  const from = process.env.DESTINY_AUTH_EMAIL_FROM?.trim(),
    key = process.env.RESEND_API_KEY;
  if (!from || !key || /[\r\n]/.test(from)) return false;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + key,
          "Idempotency-Key": "booking-" + item.id,
        },
        body: JSON.stringify({ from, to: [defaultSupportEmail], ...bookingNote(item) }),
      });
      if (r.ok) return Boolean((await r.json())?.id);
      if (r.status < 500 && r.status !== 429) return false;
    } catch {
      /* retry with the same idempotency key */
    }
    if (!attempt) await new Promise((resolve) => setTimeout(resolve, 800));
  }
  return false;
}
