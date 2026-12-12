"use client";

import Image from "next/image";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useArchetypePlayback } from "@/components/archetype-motion-player";
import type { Portrait } from "./catalog";
import type { Labels } from "./copy";
import styles from "./gallery.module.css";

type Props = {
  card: Portrait;
  labels: Labels;
  paused: boolean;
  onPause: (value: boolean) => void;
  onAdvance?: () => void;
};

// Key the player to the portrait. A paused session stays paused across changes.
// No video URL enters a media element until a visible portrait is allowed to play.
export default function Artwork({
  card,
  labels: c,
  paused,
  onPause,
  onAdvance,
}: Props) {
  const { media, playing, failed, toggle } = useArchetypePlayback(
    card.motion?.video,
    paused,
    onPause,
    "0px",
    !!onAdvance,
  );
  const control = failed ? c.retry : playing ? c.pause : c.play;
  const Icon = failed ? RotateCcw : playing ? Pause : Play;
  return (
    <>
      <div
        className={styles.frame}
        data-landscape={!!card.motion?.landscape && !failed}
      >
        <Image
          className={styles.art}
          src={card.image}
          alt={`${card.pillar} · ${card.name}`}
          width={540}
          height={720}
          sizes="(max-width:600px) 72vw, 410px"
          loading="eager"
          draggable={false}
        />
        {card.motion && (
          <video
            {...media}
            loop={!onAdvance}
            onEnded={onAdvance}
            aria-label={card.name}
          />
        )}
        {failed && (
          <span role="status" className={styles.error}>
            {c.error}
          </span>
        )}
      </div>
      {card.motion && (
        <button
          className={styles.play}
          type="button"
          onClick={toggle}
          aria-label={control}
          title={control}
        >
          <Icon size={16} aria-hidden fill={failed ? "none" : "currentColor"} />
          <span>{control}</span>
        </button>
      )}
    </>
  );
}
