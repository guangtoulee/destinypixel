import type { ReportLocale } from "./report-i18n";

const copy = {
  zh: {
    gift: "注册就送一份个人全案", ready: "你有一份免费全案", open: "免费解锁这份全案", join: "注册或登录，领取全案",
    intro: "先核对出生资料，再选定一份报告。解锁后可以随时回来读，预览和保存都不占次数。",
    later: "每个账号限一份。从第二份起，每份 {price}，按需购买，不自动扣费。",
    label: "首份免费", error: "暂时没能确认解锁结果，请刷新页面再试。",
    order: "这份报告已有付款记录，请先到我的账号核对订单，或换一份报告领取。",
    taken: "免费名额已用在另一份报告上。请刷新查看最新状态。",
  },
  "zh-TW": {
    gift: "註冊就送一份個人全案", ready: "你有一份免費全案", open: "免費解鎖這份全案", join: "註冊或登入，領取全案",
    intro: "先核對出生資料，再選定一份報告。解鎖後可以隨時回來讀，預覽和儲存都不占次數。",
    later: "每個帳號限一份。從第二份起，每份 {price}，按需購買，不自動扣款。",
    label: "首份免費", error: "暫時無法確認解鎖結果，請重新整理頁面再試。",
    order: "這份報告已有付款紀錄，請先到帳號頁核對訂單，或選另一份報告。",
    taken: "免費名額已用在另一份報告上。請重新整理以查看最新狀態。",
  },
  en: {
    gift: "Sign up for a free full birth report", ready: "Your free full report is ready to claim", open: "Unlock this report for free", join: "Sign up or log in to claim",
    intro: "Check your birth details, then choose one report to keep. Previewing or saving a chart won’t use your free report.",
    later: "One free report per account. Additional full reports cost {price} each, only if you choose to buy one.",
    label:"First report free", error:"We couldn’t confirm the unlock. Refresh to check before trying again.",
    order:"This report has a payment record. Check your orders or choose another report.",
    taken:"You used your free unlock on a different report. Refresh for the latest status.",
  },
  ru: {
    gift: "Первый полный отчёт при регистрации бесплатно", ready: "Вам доступен бесплатный отчёт", open: "Открыть этот отчёт бесплатно", join: "Войти или зарегистрироваться",
    intro: "Проверьте данные рождения и выберите один отчёт. Просмотр и сохранение карты не расходуют подарок.",
    later: "Один бесплатный отчёт на аккаунт. Каждый следующий стоит {price}. Автоматических списаний нет.",
    label: "Первый отчёт бесплатно", error:"Обновите страницу, чтобы проверить доступ к отчёту.",
    order:"У этого отчёта уже есть заказ. Проверьте заказы или выберите другой отчёт.",
    taken:"Бесплатный отчёт уже выбран. Обновите страницу.",
  }
};
export function welcomeCopy(locale: ReportLocale) { return copy[locale]; }
export function followUpPrice(locale: ReportLocale, amount?: string | null) {
  if (!amount) return "";
  return copy[locale].later.replace("{price}",locale==="zh"||locale==="zh-TW" ? amount+" 美元" : "US$"+amount);
}
