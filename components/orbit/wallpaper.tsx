"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Smartphone, Square, X } from "lucide-react";
import { CollectButton } from "@/components/collection/collect-button";
import type { ReportLocale } from "@/lib/report-i18n";
import { orbitLanguage } from "./language";
import styles from "./wallpaper.module.css";

const messages = {
  en: {
    phone: "Phone",
    square: "Square",
    save: "Download PNG",
    note: "Made on this device. The artwork includes the selected stem and chart positions. Your name, birth details and reading stay out of the image.",
    progress: "Drawing your image…",
    error: "Try a different size or open this page in your browser.",
    tip: "On a phone you can also press and hold the image to save it.",
  },
  zh: {
    phone: "手机壁纸",
    square: "方形图",
    save: "下载 PNG",
    note: "图片在本机生成，保留所选天干与星位图案，不含姓名、出生日期、时间、地点或解读。",
    progress: "正在绘制…",
    error: "图片未生成，请切换尺寸或用系统浏览器打开。",
    tip: "手机也可以长按预览图保存。",
  },
  "zh-TW": {
    phone: "手機桌布",
    square: "方形圖",
    save: "下載 PNG",
    note: "圖片在本機產生，保留所選天干與星位圖案，不含姓名、出生日期、時間、地點或解讀。",
    progress: "正在繪製…",
    error: "無法產生圖片，請切換尺寸或用系統瀏覽器開啟。",
    tip: "手機也可以長按預覽圖儲存。",
  },
  ru: {
    phone: "Телефон",
    square: "Квадрат",
    save: "Скачать PNG",
    note: "Рисунок создаётся на устройстве. В нём видны выбранный ствол и положения планет. Имя, дата, время, место рождения и трактовка в файл не входят.",
    progress: "Рисуем…",
    error: "Попробуйте другой формат или откройте страницу в браузере.",
    tip: "На телефоне можно сохранить картинку долгим нажатием.",
  },
};

type Format = "phone" | "square";
type Props = {
  locale: ReportLocale;
  scene: number;
  demo: boolean;
  renderImage: (format: Format) => Promise<Blob>;
  onClose: () => void;
};
export default function Wallpaper({
  locale,
  scene,
  demo,
  renderImage,
  onClose,
}: Props) {
  const words = messages[locale],
    labels = orbitLanguage(locale);
  const box = useRef<HTMLDialogElement>(null);
  const [format, setFormat] = useState<Format>("phone");
  const [result, setResult] = useState<
    { url: string; blob: Blob } | "error" | null
  >(null);
  useEffect(() => {
    const dialog = box.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    let live = true,
      url = "";
    const handle = requestAnimationFrame(async () => {
      try {
        const blob = await renderImage(format);
        if (!live) return;
        url = URL.createObjectURL(blob);
        setResult({ url, blob });
      } catch {
        if (live) setResult("error");
      }
    });
    return () => {
      live = false;
      cancelAnimationFrame(handle);
      if (url) URL.revokeObjectURL(url);
    };
  }, [format, renderImage]);
  const artwork = result && result !== "error" ? result : null;
  return (
    <dialog
      ref={box}
      className={styles.sheet}
      aria-label={labels.wallpaper}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === box.current) onClose();
      }}
    >
      <div className={styles.body}>
        <button
          className={styles.close}
          type="button"
          aria-label={labels.close}
          onClick={onClose}
        >
          <X size={18} />
        </button>
        <div className={styles.stage} data-format={format} aria-busy={!result}>
          {artwork ? (
            // A native image keeps long-press saving available for the generated blob.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={labels.scenes[scene] + " · " + words[format]}
              src={artwork.url}
            />
          ) : (
            <span role="status">
              {result === "error" ? words.error : words.progress}
            </span>
          )}
        </div>
        <div className={styles.controls}>
          <small>
            {demo ? labels.demo : labels.personal}　·　{labels.scenes[scene]}
          </small>
          <h2>{labels.wallpaper}</h2>
          <div className={styles.choices}>
            {(["phone", "square"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={format === option}
                onClick={() => {
                  if (option !== format) {
                    setResult(null);
                    setFormat(option);
                  }
                }}
              >
                {option === "phone" ? (
                  <Smartphone size={17} />
                ) : (
                  <Square size={16} />
                )}{" "}
                {words[option]}
              </button>
            ))}
          </div>
          <p>{words.note}</p>
          {artwork && (
            <>
              <a
                className={styles.save}
                href={artwork.url}
                download={"DestinyPixel-" + format + ".png"}
              >
                <Download size={16} />
                {words.save}
                <span>
                  {format === "phone" ? "1200 × 2600" : "1600 × 1600"}
                </span>
              </a>
              <CollectButton dark locale={locale} png={artwork.blob} />
              <p className={styles.tip}>{words.tip}</p>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
