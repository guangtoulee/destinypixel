import Image from "next/image";
import { Eye, Hand, Orbit } from "lucide-react";
import { getPillarImagePath } from "@/lib/archetype-assets";
import styles from "./observatory-plate.module.css";

const aliases: Record<string, string> = {
  "day-pillar": "discover",
  year_2027: "year2027",
};

export default function ObservatoryPlate({ room }: { room: string }) {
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
          {fan.map(src => <Image key={src} src={src} alt="" width={102} height={142} sizes="95px" />)}
        </span>
      )}
      {scene === "sticks" && <Image src="/shrine/oracle-vessel-20260917.webp" alt="" className={styles.vessel} width={150} height={200} sizes="130px" />}
      {scene === "year2027" && <span className={styles.year}>丁未<strong>2027</strong></span>}
      {SymbolIcon && <SymbolIcon strokeWidth={.75} className={styles.icon} />}
    </div>
  );
}
