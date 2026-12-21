import type { ReportLocale } from "./report-i18n";

export const birthdayMeta = {
  en: ["Free Birthday Character Card", "Find your birthday character among 60 illustrated cards. Read its story, save the artwork or share a link without revealing your birth date."],
  zh: ["免费生日角色卡｜你的六十甲子意象", "输入公历生日，在六十张原创插画里找到你的生日角色卡。读一读性格、感情与工作中的故事，保存卡面或分享链接，生日不会随链接公开。"],
  "zh-TW": ["免費生日角色卡｜你的六十甲子意象", "輸入國曆生日，從六十張原創插畫中找到你的生日角色卡。讀一讀性格、感情與工作中的故事，儲存卡面或分享連結，生日不會隨連結公開。"],
  ru: ["Карточка персонажа по дате рождения", "Найдите своего персонажа среди 60 иллюстраций, прочтите его историю и сохраните карточку. В ссылке для друзей нет вашей даты рождения."],
} as const satisfies Record<ReportLocale, readonly [string, string]>;
