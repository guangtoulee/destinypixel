import type { ReportLocale } from "@/lib/report-i18n";
import { birthTimeErrorMessage, type BirthTimeErrorCode } from "@/lib/engines/time";
import type { AstrologyErrorReason } from "./astrology-errors";

type MessageKey = Exclude<AstrologyErrorReason, BirthTimeErrorCode | "client" | "invalid-response"> | "invalid-timezone";
const messages: Record<ReportLocale, Record<MessageKey, string>> = {
  en: {
    "invalid-timezone": "Enter the birthplace’s time zone, such as Asia/Shanghai or Europe/London. A UTC offset alone cannot account for clock changes.",
    "invalid-input": "Check the date, local time and birthplace, then try again.",
    forbidden: "This request was blocked. Open the page in your browser and try again.",
    limited: "Too many attempts. Please wait a minute before trying again.",
    timeout: "The chart took too long to load. Your entries are still here. Try again when your connection is stable.",
    network: "Connection interrupted. Check your network or open this page in your browser.",
    server: "The chart service is temporarily unavailable. Please try again later.",
  },
  zh: {
    "invalid-timezone": "请填写出生地的时区名称，例如 Asia/Shanghai 或 Europe/London。只填 UTC+8 无法判断夏令时。",
    "invalid-input": "请核对出生日期、当地时间和出生地点后重试。",
    forbidden: "请求被拦截，请在系统浏览器中打开本页再试。",
    limited: "提交次数过多，请等一分钟再试。",
    timeout: "星盘计算超时，填写的资料还在。请在网络稳定后重试。",
    network: "连接中断，请检查网络，或在系统浏览器中打开本页。",
    server: "星盘服务暂时不可用，请稍后重试。",
  },
  "zh-TW": {
    "invalid-timezone": "請填寫出生地的時區名稱，例如 Asia/Taipei 或 Europe/London。只填 UTC+8 無法判斷日光節約時間。",
    "invalid-input": "請核對出生日期、當地時間和出生地點後重試。",
    forbidden: "請求遭攔截，請在系統瀏覽器中開啟本頁再試。",
    limited: "提交次數過多，請等一分鐘再試。",
    timeout: "星盤計算逾時，填寫的資料還在。請在網路穩定後重試。",
    network: "連線中斷，請檢查網路，或在系統瀏覽器中開啟本頁。",
    server: "星盤服務暫時無法使用，請稍後重試。",
  },
  ru: {
    "invalid-timezone": "Укажите часовой пояс места рождения, например Europe/Moscow или Asia/Shanghai. Смещение от UTC не учитывает перевод часов.",
    "invalid-input": "Проверьте дату, местное время и место рождения и повторите попытку.",
    forbidden: "Запрос заблокирован. Откройте страницу в браузере и попробуйте снова.",
    limited: "Слишком много запросов. Повторите попытку через минуту.",
    timeout: "Время ожидания истекло. Данные остались в форме. Попробуйте снова при стабильном соединении.",
    network: "Соединение прервано. Проверьте сеть или откройте страницу в браузере.",
    server: "Расчёт натальной карты временно недоступен. Попробуйте позже.",
  },
};

export function astrologyFeedback(reason: AstrologyErrorReason, locale: ReportLocale) {
  const copy = messages[locale];
  if (reason === "invalid-timezone") return copy[reason];
  if (reason === "client") return copy.network;
  if (reason === "invalid-response") return copy.server;
  return birthTimeErrorMessage(reason, locale) ?? copy[reason as MessageKey];
}
