"use client";

import { useRef, useState } from "react";
import NextImage from "next/image";
import { Bookmark, Download, Share2, X } from "lucide-react";
import { getPillarImagePath } from "@/lib/archetype-assets";
import type { PairReading } from "@/lib/compatibility/ai";
import { signName, type CompatibilityCopy } from "@/lib/compatibility/copy";
import type { CompatibilityResult } from "@/lib/compatibility/model";
import { compatibilityTimeCopy } from "@/lib/compatibility/time-copy";
import type { ReportLocale } from "@/lib/report-i18n";

type CardCopy = {
  trigger: string;
  modalTitle: string;
  subtitle: string;
  download: string;
  share: string;
  rendering: string;
  failed: string;
  close: string;
  kicker: string;
  promptHeading: string;
  footer: string;
};

const CARD_COPY: Record<ReportLocale, CardCopy> = {
  en: {
    trigger: "Save Connection Card (PNG)",
    modalTitle: "Connection Archetype Card",
    subtitle: "Generated locally · symbolic animals & rhythm only (birth dates and cities excluded)",
    download: "Download PNG",
    share: "Share Card",
    rendering: "Painting connection card…",
    failed: "Couldn’t create the card. Close this preview and try again.",
    close: "Close preview",
    kicker: "DESTINYPIXEL · CONNECTION MAP",
    promptHeading: "CONVERSATION STARTER",
    footer: "destinypixel.com/compatibility · 60 Day Pillars & Natal Sky",
  },
  zh: {
    trigger: "生成双人契合图鉴卡 (PNG)",
    modalTitle: "六十日柱 · 双人相处图鉴卡",
    subtitle: "纯本地高清绘制 · 仅展示日柱动物意象与契合维度，不含任何生日与城市隐私",
    download: "保存高清 PNG",
    share: "分享图鉴卡",
    rendering: "正在绘制双人图鉴卡…",
    failed: "图鉴卡生成失败，请关闭预览后重试。",
    close: "关闭预览",
    kicker: "DESTINYPIXEL · 双人相处图谱",
    promptHeading: "给彼此的一个话题",
    footer: "destinypixel.com/compatibility · 六十日柱与星盘合盘",
  },
  "zh-TW": {
    trigger: "生成雙人合盤圖鑑卡 (PNG)",
    modalTitle: "六十日柱 · 雙人合盤圖鑑卡",
    subtitle: "純本地高清繪製 · 僅展示日柱動物意象與契合維度，不含任何生日與城市隱私",
    download: "保存高清 PNG",
    share: "分享圖鑑卡",
    rendering: "正在繪製雙人圖鑑卡…",
    failed: "圖鑑卡產生失敗，請關閉預覽後重試。",
    close: "關閉預覽",
    kicker: "DESTINYPIXEL · 雙人合盤圖譜",
    promptHeading: "給彼此的一個話題",
    footer: "destinypixel.com/compatibility · 六十日柱與星盤合盤",
  },
  ru: {
    trigger: "Сохранить карту пары (PNG)",
    modalTitle: "Карта созвучия пары",
    subtitle: "Создаётся локально · только символические образы, без дат и городов рождения",
    download: "Скачать PNG",
    share: "Поделиться",
    rendering: "Создаём карточку…",
    failed: "Не удалось создать карточку. Закройте окно и попробуйте ещё раз.",
    close: "Закрыть",
    kicker: "DESTINYPIXEL · КАРТА СВЯЗИ",
    promptHeading: "ТЕМА ДЛЯ РАЗГОВОРА",
    footer: "destinypixel.com/compatibility · 60 столпов дня и астрология",
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const tokens = clean.match(/[\u3400-\u9FFF\uF900-\uFAFF]|[^\u3400-\u9FFF\uF900-\uFAFF\s]+|\s+/g) || [clean];
  const lines: string[] = [];
  let current = "";
  for (const token of tokens) {
    if (!current && /^\s+$/.test(token)) continue;
    const candidate = current + token;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current.trimEnd());
      if (lines.length >= maxLines) {
        const last = lines[maxLines - 1];
        lines[maxLines - 1] = last.slice(0, Math.max(1, last.length - 1)).trimEnd() + "…";
        return lines;
      }
      current = token.trimStart();
    }
  }
  if (current.trim()) lines.push(current.trimEnd());
  return lines.slice(0, maxLines);
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export default function CompatibilityKeepsake({
  result,
  reading,
  locale,
  copy: c,
}: {
  result: CompatibilityResult;
  reading: PairReading | null;
  locale: ReportLocale;
  copy: CompatibilityCopy;
}) {
  const ui = CARD_COPY[locale];
  const t = compatibilityTimeCopy(locale);
  const [open, setOpen] = useState(false);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const generation = useRef(0);
  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function renderPoster() {
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Warm rose-parchment museum paper background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#fffaf6");
    bg.addColorStop(0.5, "#fcecee");
    bg.addColorStop(1, "#fff5eb");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Double editorial frame
    ctx.strokeStyle = "#dfb8bf";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(34, 34, W - 68, H - 68, 32);
    ctx.stroke();

    ctx.strokeStyle = "#eed7d9";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(50, 50, W - 100, H - 100, 24);
    ctx.stroke();

    // Header kicker & mode subtitle
    ctx.textAlign = "center";
    ctx.fillStyle = "#a45167";
    ctx.font = '700 22px "PingFang SC", "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(ui.kicker, W / 2, 112);

    ctx.fillStyle = "#653c43";
    ctx.font = '500 44px Georgia, "Songti SC", "Noto Serif SC", serif';
    const pairHeadline = `${result.people[0].animal.name}  ×  ${result.people[1].animal.name}`;
    const headLines = wrapCanvasText(ctx, pairHeadline, W - 180, 2);
    headLines.forEach((ln, idx) => ctx.fillText(ln, W / 2, 174 + idx * 54));

    const modeBadge = result.mode === "date-only" ? t.dateOnly : t.full;
    ctx.fillStyle = "#8d6770";
    ctx.font = '500 22px "PingFang SC", Arial, sans-serif';
    ctx.fillText(modeBadge, W / 2, headLines.length > 1 ? 276 : 230);

    // Load both Day Pillar Animal cards
    const [imgA, imgB] = await Promise.all([
      loadImage(getPillarImagePath(result.people[0].pillars.day)),
      loadImage(getPillarImagePath(result.people[1].pillars.day)),
    ]);

    if (!imgA || !imgB) return null;
    const cardTop = 296;
    const cardW = 300;
    const cardH = 400;
    const positions = [
      { x: 145, img: imgA, person: result.people[0], rot: -0.045, label: c.people[0] },
      { x: W - 145 - cardW, img: imgB, person: result.people[1], rot: 0.045, label: c.people[1] },
    ];

    positions.forEach(({ x, img, person, rot, label }) => {
      ctx.save();
      ctx.translate(x + cardW / 2, cardTop + cardH / 2);
      ctx.rotate(rot);
      ctx.shadowColor = "rgba(130, 62, 78, 0.18)";
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 14;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(-cardW / 2 - 10, -cardH / 2 - 10, cardW + 20, cardH + 20, 24);
      ctx.fill();
      ctx.shadowColor = "transparent";

      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
        ctx.clip();
        ctx.drawImage(img, -cardW / 2, -cardH / 2, cardW, cardH);
        ctx.restore();
      }
      ctx.restore();

      // Symbolic Pillar & Sun Sign label beneath portrait (No birth date/city)
      const elemLabel = c.elements[person.dayElement as keyof typeof c.elements] || person.dayElement;
      const sunPlacement = person.planets.find((p) => p.body === "Sun");
      const skyText =
        person.timeKnown === false || !sunPlacement
          ? `${person.pillars.day} · ${elemLabel}`
          : `${person.pillars.day} · ${elemLabel} · ${signName(sunPlacement.sign, sunPlacement.signCn, locale)}`;

      ctx.textAlign = "center";
      ctx.fillStyle = "#a45167";
      ctx.font = '700 20px "PingFang SC", Arial, sans-serif';
      ctx.fillText(label, x + cardW / 2, cardTop + cardH + 46);
      ctx.fillStyle = "#5f3b43";
      ctx.font = '600 24px "PingFang SC", Arial, sans-serif';
      ctx.fillText(person.animal.name, x + cardW / 2, cardTop + cardH + 80);
      ctx.fillStyle = "#8a6770";
      ctx.font = '400 20px "PingFang SC", Arial, sans-serif';
      ctx.fillText(skyText, x + cardW / 2, cardTop + cardH + 112);
    });

    // Center Connection Score Seal
    const sealX = W / 2;
    const sealY = cardTop + cardH / 2 + 8;
    ctx.save();
    ctx.shadowColor = "rgba(164, 75, 99, 0.24)";
    ctx.shadowBlur = 28;
    ctx.fillStyle = "#fff9f6";
    ctx.beginPath();
    ctx.arc(sealX, sealY, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#e0adb7";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#b25770";
    ctx.font = '500 58px Georgia, "Songti SC", serif';
    ctx.fillText(String(result.score), sealX, sealY + 12);
    ctx.fillStyle = "#966f78";
    ctx.font = '600 18px "PingFang SC", Arial, sans-serif';
    ctx.fillText("/ 100", sealX, sealY + 42);
    ctx.restore();

    // Dimension Bars Box
    const dimTop = 852;
    ctx.fillStyle = "rgba(255, 253, 250, 0.88)";
    ctx.strokeStyle = "#ebd7d9";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(88, dimTop, W - 176, 210, 24);
    ctx.fill();
    ctx.stroke();

    const cols = result.dimensions.length <= 2 ? 2 : 2;
    const cellW = (W - 256) / cols;
    result.dimensions.forEach((dim, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 120 + col * (cellW + 32);
      const by = dimTop + 48 + row * 86;
      const label = result.mode === "date-only" ? t.dimensions[i] : c.dimensions[i];

      ctx.textAlign = "left";
      ctx.fillStyle = "#6f4952";
      ctx.font = '600 22px "PingFang SC", Arial, sans-serif';
      ctx.fillText(label, bx, by);

      ctx.textAlign = "right";
      ctx.fillStyle = "#b25770";
      ctx.font = '700 24px Georgia, serif';
      ctx.fillText(String(dim.score), bx + cellW - 16, by);

      ctx.fillStyle = "#f2e4e4";
      ctx.beginPath();
      ctx.roundRect(bx, by + 16, cellW - 16, 10, 5);
      ctx.fill();

      const barGrad = ctx.createLinearGradient(bx, 0, bx + cellW, 0);
      barGrad.addColorStop(0, "#bd728b");
      barGrad.addColorStop(1, "#e8a894");
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(bx, by + 16, ((cellW - 16) * Math.min(100, Math.max(10, dim.score))) / 100, 10, 5);
      ctx.fill();
    });

    // Conversation Prompt Box
    const promptTop = 1090;
    ctx.fillStyle = "#fdf2f3";
    ctx.strokeStyle = "#ebd2d7";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(88, promptTop, W - 176, 146, 20);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#a45167";
    ctx.font = '700 18px "PingFang SC", Arial, sans-serif';
    ctx.fillText(ui.promptHeading, W / 2, promptTop + 36);

    const promptBody = reading?.question || c.actions[0];
    ctx.fillStyle = "#5f3e46";
    ctx.font = '400 23px "PingFang SC", Arial, sans-serif';
    const promptLines = wrapCanvasText(ctx, promptBody, W - 240, 2);
    promptLines.forEach((ln, idx) => ctx.fillText(ln, W / 2, promptTop + 78 + idx * 34));

    // Footer watermark
    ctx.fillStyle = "#9a767e";
    ctx.font = '500 20px "PingFang SC", Arial, sans-serif';
    ctx.fillText(ui.footer, W / 2, H - 68);

    return canvas.toDataURL("image/png");
  }

  async function openPreview() {
    const current = ++generation.current;
    setOpen(true);
    setRendering(true);
    setDataUrl(null);
    try {
      const png = await renderPoster();
      if (current === generation.current) setDataUrl(png);
    } catch {
      // The browser may reject a canvas export. The preview offers a retry.
    } finally {
      if (current === generation.current) setRendering(false);
    }
  }

  function closePreview() {
    generation.current++;
    setOpen(false);
    setDataUrl(null);
  }

  async function handleShare() {
    if (!dataUrl || typeof navigator === "undefined" || !navigator.share) return;
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], "destinypixel-connection-card.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: ui.modalTitle,
          files: [file],
        });
      }
    } catch {
      // User dismissed share sheet
    }
  }

  return (
    <>
      <button
        type="button"
        data-compatibility-keepsake-btn
        onClick={openPreview}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "12px 20px",
          borderRadius: "999px",
          border: "1px solid #d9b0ba",
          background: "#b65c72",
          color: "#ffffff",
          fontSize: "13px",
          fontWeight: 600,
          cursor: "pointer",
          boxShadow: "0 8px 20px rgba(170, 75, 99, 0.18)",
        }}
      >
        <Bookmark size={15} aria-hidden="true" />
        <span>{ui.trigger}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={ui.modalTitle}
          onClick={(e) => {
            if (e.target === e.currentTarget) closePreview();
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") closePreview();
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 90,
            display: "grid",
            placeItems: "center",
            padding: "20px",
            background: "rgba(38, 20, 25, 0.62)",
            backdropFilter: "blur(8px)",
          }}
        >
          <div
            style={{
              width: "min(480px, 100%)",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "22px",
              borderRadius: "24px",
              background: "#fffaf7",
              border: "1px solid #e8cdd2",
              color: "#523339",
              boxShadow: "0 28px 72px rgba(38, 18, 24, 0.32)",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", marginBottom: "10px" }}>
              <div>
                <strong style={{ display: "block", fontSize: "18px", fontFamily: 'Georgia, "Songti SC", serif', color: "#653c43" }}>
                  {ui.modalTitle}
                </strong>
                <p style={{ margin: "4px 0 0", fontSize: "12px", lineHeight: 1.5, color: "#8c6971" }}>{ui.subtitle}</p>
              </div>
              <button
                type="button"
                aria-label={ui.close}
                autoFocus
                onClick={closePreview}
                style={{
                  width: "34px",
                  height: "34px",
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "50%",
                  border: "1px solid #e6cfd3",
                  background: "#ffffff",
                  color: "#653c43",
                  cursor: "pointer",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {rendering || !dataUrl ? (
              <div role={rendering ? "status" : "alert"} style={{ padding: "56px 20px", textAlign: "center", fontSize: "13px", color: "#8c6971" }}>
                {rendering ? ui.rendering : ui.failed}
              </div>
            ) : (
              <>
                <NextImage
                  unoptimized
                  width={1080}
                  height={1350}
                  src={dataUrl}
                  alt={ui.modalTitle}
                  style={{
                    width: "100%",
                    height: "auto",
                    display: "block",
                    borderRadius: "16px",
                    border: "1px solid #ebd4d8",
                    margin: "12px 0 16px",
                  }}
                />
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <a
                    href={dataUrl}
                    download="destinypixel-connection-card.png"
                    style={{
                      flex: "1 1 160px",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "13px 18px",
                      borderRadius: "999px",
                      background: "#b65c72",
                      color: "#ffffff",
                      fontSize: "13.5px",
                      fontWeight: 600,
                      textDecoration: "none",
                    }}
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>{ui.download}</span>
                  </a>
                  {canNativeShare && (
                    <button
                      type="button"
                      onClick={handleShare}
                      style={{
                        flex: "1 1 130px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "8px",
                        padding: "13px 18px",
                        borderRadius: "999px",
                        border: "1px solid #dec0c7",
                        background: "#ffffff",
                        color: "#7b4856",
                        fontSize: "13.5px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      <Share2 size={16} aria-hidden="true" />
                      <span>{ui.share}</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
