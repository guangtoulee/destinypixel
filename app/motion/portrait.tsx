"use client";

import Image from "next/image";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Portrait } from "./catalog";
import type { Labels } from "./copy";
import styles from "./gallery.module.css";

type Props = {
  card: Portrait;
  labels: Labels;
  paused: boolean;
  onPause: (value: boolean) => void;
};

// Key the player to the portrait. A paused session stays paused across changes.
// No video URL enters a media element until a visible portrait is allowed to play.
export default function Artwork({ card, labels: c, paused, onPause }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [manual, setManual] = useState(false);

  const src = card.motion?.video;
  useEffect(() => {
    const clip = video.current;
    if (!clip || !src) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const network = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    let visible = false;
    const sync = () => {
      if (
        paused ||
        (!manual && (reduce.matches || network?.saveData)) ||
        !visible ||
        document.hidden
      ) {
        clip.pause();
        return;
      }
      if (!clip.hasAttribute("src")) clip.src = src;
      void clip.play().catch(() => {
        /* Browser policy can require the play button. */
      });
    };
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    watcher.observe(clip);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    return () => {
      watcher.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
    };
  }, [paused, src, manual]);
  useEffect(() => {
    const clip = video.current;
    return () => {
      // Stop outstanding range requests even on browsers that buffer detached media.
      if (clip?.hasAttribute("src")) {
        clip.pause();
        clip.removeAttribute("src");
        clip.load();
      }
    };
  }, []);
  function toggle() {
    const clip = video.current;
    if (!clip || !src) return;
    if (playing) {
      onPause(true);
      clip.pause();
      return;
    }
    onPause(false);
    setManual(true);
    if (failed || !clip.hasAttribute("src")) {
      setFailed(false);
      clip.src = src;
    }
    // Calling play in the gesture keeps this available on low-power mobile browsers.
    void clip.play().catch(() => {});
  }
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
            ref={video}
            muted
            loop
            playsInline
            preload="none"
            aria-label={card.name}
            data-ready={ready && !failed}
            onPlaying={() => {
              setReady(true);
              setPlaying(true);
            }}
            onPause={() => setPlaying(false)}
            onError={() => {
              setPlaying(false);
              setReady(false);
              setFailed(true);
            }}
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
