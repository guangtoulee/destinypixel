import Image from "next/image";
import { Eye, Hand, Orbit } from "lucide-react";
import { getPillarImagePath } from "@/lib/archetype-assets";
import styles from "./observatory-plate.module.css";

const aliases: Record<string, string> = {
  "tarot-studio": "tarot",
  "day-pillar": "discover",
  year_2027: "year2027",
};

const plates = {
  en: ["The Moon", "The Star", "The Sun", "Guanyin bamboo fortune sticks in a ceremonial holder"],
  zh: ["月亮牌", "星星牌", "太阳牌", "装有竹签的观音灵签筒"],
  "zh-TW": ["月亮牌", "星星牌", "太陽牌", "裝有竹籤的觀音靈籤筒"],
  ru: ["Луна", "Звезда", "Солнце", "Сосуд с бамбуковыми палочками Гуаньинь"],
};
export default function ObservatoryPlate({ room, locale = "en" }: { room: string; locale?: keyof typeof plates }) {
  const scene = aliases[room] ?? room;
  const fan = scene === "discover"
    ? ["癸丑", "丙午", "庚戌"].map(getPillarImagePath)
    : scene === "tarot" ? ["moon", "star", "sun"].map(slug => `/tarot/rws/${slug}.webp`) : null;
  const SymbolIcon = scene === "palm" ? Hand : scene === "face" ? Eye : scene === "oracle" ? Orbit : null;
  return (
    <div className={styles.plate} data-scene={scene} aria-hidden="true">
      <div className={styles.sky} />
      {fan && (
        <span className={styles.fan}>
          {fan.map((src, i) => <Image key={src} src={src} alt={scene === "tarot" ? plates[locale][i] : ["癸丑", "丙午", "庚戌"][i]} width={102} height={142} sizes="95px" />)}
        </span>
      )}
      {scene === "sticks" && <Image src="/shrine/oracle-vessel-20260917.webp" alt={plates[locale][3]} className={styles.vessel} width={150} height={200} sizes="130px" />}
      {scene === "year2027" && <span className={styles.year}>丁未<strong>2027</strong></span>}
      {SymbolIcon && <SymbolIcon strokeWidth={.75} className={styles.icon} />}
    </div>
  );
}
