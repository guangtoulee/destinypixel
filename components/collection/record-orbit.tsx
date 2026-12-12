"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { Orbit } from "lucide-react";
import type { ReportLocale } from "@/lib/report-i18n";
import type { NatalChart } from "@/lib/celestial/astrology";
import type { OrbitData } from "@/lib/celestial/orbit-data";
import { orbitLanguage } from "@/components/orbit/language";
import styles from "./collect-button.module.css";

const ChartDialog = dynamic(() => import("@/components/orbit/chart-dialog"), {
  ssr: false,
});
const errors = {
  en: "Star Loom could not open this chart. Your saved reading is still available below.",
  zh: "无法用这份记录打开星命仪，你仍可在下方查看已保存的星盘。",
  "zh-TW": "無法用這份紀錄開啟星命儀，你仍可在下方查看已儲存的星盤。",
  ru: "Не удалось открыть звёздный круг. Сохранённая карта доступна ниже.",
};

export function RecordOrbit({
  chart,
  locale,
  names,
  signs,
  onInspect,
}: {
  chart: NatalChart;
  locale: ReportLocale;
  names: string[];
  signs: string[];
  onInspect: (body: string) => void;
}) {
  const [data, setData] = useState<OrbitData | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function open() {
    setBusy(true);
    setError(false);
    try {
      const { buildSavedOrbit } = await import("@/lib/celestial/saved-orbit");
      setData(buildSavedOrbit(chart));
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={styles.record}>
      <button type="button" disabled={busy} aria-busy={busy} onClick={open}>
        <Orbit size={18} aria-hidden />
        {orbitLanguage(locale).open} ↗
      </button>
      {error && <p role="alert">{errors[locale]}</p>}
      {data && (
        <ChartDialog
          data={data}
          locale={locale}
          names={names}
          signs={signs}
          onDismiss={() => setData(null)}
          onInspect={(body) => {
            setData(null);
            onInspect(body);
          }}
        />
      )}
    </div>
  );
}
