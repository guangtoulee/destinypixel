"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Heart } from "lucide-react";
import type { JournalLocale } from "@/lib/journal-locales";
import { compatibilityHref } from "@/lib/compatibility/copy";
import { offerCompatibilityHandoff } from "@/lib/compatibility/handoff";

type BridgeCopy = {
  eyebrow: string;
  heading: string;
  lead: string;
  personA: string;
  personB: string;
  unknownToggle: string;
  cta: string;
  privacyNote: string;
};

const BRIDGE_COPY: Record<JournalLocale, BridgeCopy> = {
  en: {
    eyebrow: "TRY IT NOW · FREE & NO ACCOUNT",
    heading: "Compare two birthdays right away",
    lead: "Pre-fill both birth dates and jump straight to the calculator. Leave unknown-time ticked if either birth time isn't recorded.",
    personA: "Person A birth date",
    personB: "Person B birth date",
    unknownToggle: "Birth time unknown (use date-based BaZi mode)",
    cta: "Continue to compatibility calculator",
    privacyNote: "Dates stay in this browser tab only and are never placed in the URL.",
  },
  zh: {
    eyebrow: "即刻体验 · 免费免注册",
    heading: "不知道准确时辰，现在也能先测双人合盘",
    lead: "先填入双方公历生日，一键带入合盘工具查看六十日柱动物与五行互动；若已知出生时间可取消勾选。",
    personA: "你的公历生日",
    personB: "TA 的公历生日",
    unknownToggle: "不知道出生时辰（启用日期版八字合盘）",
    cta: "带入生日，开始双人合盘",
    privacyNote: "生日仅在当前标签页临时传递，绝不写入网址参数。",
  },
  "zh-TW": {
    eyebrow: "即刻體驗 · 免費免註冊",
    heading: "不知道出生時間，現在也能直接測雙人合盤",
    lead: "先填入雙方國曆（公曆）生日，一鍵帶入合盤工具比較六十日柱動物與五行契合度；若已知出生時間可取消勾選。",
    personA: "你的出生日期",
    personB: "對方的出生日期",
    unknownToggle: "不知道出生時間（啟用日期版八字合盤）",
    cta: "帶入生日，立即測試雙人合盤",
    privacyNote: "生日僅在當前分頁暫存傳遞，絕不寫入網址參數。",
  },
  ru: {
    eyebrow: "БЕСПЛАТНО · БЕЗ РЕГИСТРАЦИИ",
    heading: "Сравнить две даты рождения прямо сейчас",
    lead: "Укажите обе даты и перейдите к калькулятору совместимости. Оставьте галочку, если точное время рождения неизвестно.",
    personA: "Дата рождения А",
    personB: "Дата рождения Б",
    unknownToggle: "Время рождения неизвестно (сравнение Ба-цзы по датам)",
    cta: "Перейти к расчёту совместимости",
    privacyNote: "Даты передаются только внутри этой вкладки и не попадают в URL.",
  },
};

export default function CompatibilityQuickBridge({
  locale,
  defaultUnknownTime = true,
}: {
  locale: JournalLocale;
  defaultUnknownTime?: boolean;
}) {
  const c = BRIDGE_COPY[locale];
  const [date0, setDate0] = useState("");
  const [date1, setDate1] = useState("");
  const [unknownTime, setUnknownTime] = useState(defaultUnknownTime);

  function handleLaunch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (typeof window !== "undefined") {
      offerCompatibilityHandoff(window.sessionStorage, {
        date0: date0 || undefined,
        date1: date1 || undefined,
        unknown0: unknownTime,
        unknown1: unknownTime,
      });
      window.location.assign(`${compatibilityHref(locale)}#compare`);
    }
  }

  return (
    <aside
      data-compatibility-quick-bridge
      style={{
        margin: "28px 0 34px",
        padding: "24px 26px",
        borderRadius: "22px",
        border: "1px solid #ebd5d8",
        background: "linear-gradient(135deg, #fffaf7 0%, #fceef1 100%)",
        color: "#523339",
        boxShadow: "0 14px 38px rgba(164, 81, 103, 0.08)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", fontWeight: 700, letterSpacing: "1.4px", color: "#a45167" }}>
        <Heart size={14} aria-hidden="true" />
        <span>{c.eyebrow}</span>
      </div>
      <h2 style={{ margin: "10px 0 8px", fontSize: "clamp(20px, 2.5vw, 25px)", fontFamily: 'Georgia, "Songti SC", serif', fontWeight: 500, color: "#653c43" }}>
        {c.heading}
      </h2>
      <p style={{ margin: "0 0 18px", fontSize: "14px", lineHeight: 1.75, color: "#7f5f66" }}>{c.lead}</p>

      <form onSubmit={handleLaunch} style={{ display: "grid", gap: "14px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "12px" }}>
          <label style={{ display: "grid", gap: "6px", fontSize: "12px", fontWeight: 600, color: "#7b5a63" }}>
            <span>{c.personA}</span>
            <input
              type="date"
              min="1800-01-01"
              max="2100-12-31"
              value={date0}
              onChange={(e) => setDate0(e.target.value)}
              style={{
                height: "44px",
                padding: "0 12px",
                borderRadius: "12px",
                border: "1px solid #e6cfd3",
                background: "#ffffff",
                color: "#523339",
                fontSize: "14px",
              }}
            />
          </label>
          <label style={{ display: "grid", gap: "6px", fontSize: "12px", fontWeight: 600, color: "#7b5a63" }}>
            <span>{c.personB}</span>
            <input
              type="date"
              min="1800-01-01"
              max="2100-12-31"
              value={date1}
              onChange={(e) => setDate1(e.target.value)}
              style={{
                height: "44px",
                padding: "0 12px",
                borderRadius: "12px",
                border: "1px solid #e6cfd3",
                background: "#ffffff",
                color: "#523339",
                fontSize: "14px",
              }}
            />
          </label>
        </div>

        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
            padding: "10px 13px",
            borderRadius: "12px",
            background: "#fff5f6",
            border: "1px solid #eed4dd",
            fontSize: "13px",
            color: "#6b4750",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={unknownTime}
            onChange={(e) => setUnknownTime(e.target.checked)}
            style={{ width: "17px", height: "17px", accentColor: "#b65c72" }}
          />
          <span>{c.unknownToggle}</span>
        </label>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <button
            type="submit"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              padding: "13px 22px",
              borderRadius: "999px",
              border: 0,
              background: "#b65c72",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(170, 75, 99, 0.22)",
            }}
          >
            <span>{c.cta}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
          <small style={{ fontSize: "11.5px", color: "#8e6f76" }}>{c.privacyNote}</small>
        </div>
      </form>
    </aside>
  );
}
