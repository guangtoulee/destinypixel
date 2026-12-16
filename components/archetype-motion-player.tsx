"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Pause, Play } from "lucide-react";
import styles from "./archetype-motion.module.css";

type Props = {
  src: string;
  poster: string;
  label: string;
  playLabel: string;
  pauseLabel: string;
  className?: string;
  pauseState?: [boolean, (paused: boolean) => void];
  controlSlot?: HTMLSpanElement | null;
  eager?: boolean;
};

/**
 * Both the home stage and the gallery key their player by slug. Only the
 * explicit user pause survives a switch. Keep a gesture available for browsers
 * that block autoplay and detach the source when replacing a clip.
 */
export function useArchetypePlayback(
  src: string | undefined,
  paused: boolean,
  onPause: (paused: boolean) => void,
  rootMargin = "0px",
  requestedSequence = false,
) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [manual, setManual] = useState(false);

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
        (!manual &&
          !requestedSequence &&
          (reduce.matches || network?.saveData)) ||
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
    const watcher = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin },
    );
    watcher.observe(clip);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    return () => {
      watcher.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
    };
  }, [paused, src, manual, rootMargin, requestedSequence]);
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
  }, [src]);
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

  const media = {
    ref: video,
    muted: true,
    loop: true,
    playsInline: true,
    preload: "none" as const,
    "data-ready": ready && !failed,
    onPlaying: () => {
      setReady(true);
      setPlaying(true);
    },
    onPause: () => setPlaying(false),
    onError: () => {
      setPlaying(false);
      setReady(false);
      setFailed(true);
    },
  };
  return { media, playing, failed, toggle };
}

export default function ArchetypeMotionPlayer({
  src,
  poster,
  label,
  playLabel,
  pauseLabel,
  className = "",
  pauseState,
  controlSlot,
  eager = false,
}: Props) {
  const localPause = useState(false);
  const [paused, onPause] = pauseState ?? localPause;
  const { media, playing, toggle } = useArchetypePlayback(
    src,
    paused,
    onPause,
    "80px",
  );
  const control = playing ? pauseLabel : playLabel;
  const button = (
    <button
      type="button"
      className={styles.playback}
      style={
        controlSlot
          ? {
              position: "static",
              width: 44,
              height: 44,
              background: "#f6dbac16",
              borderColor: "#f6dbac66",
              color: "#ffdda6",
            }
          : undefined
      }
      onClick={toggle}
      aria-label={control}
      title={control}
    >
      {playing ? <Pause size={14} /> : <Play size={14} />}
    </button>
  );
  return (
    <div className={`${styles.player} ${className}`}>
      <Image
        unoptimized
        className={styles.poster}
        src={poster}
        alt={label}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        width={720}
        height={960}
      />
      <video {...media} className={styles.video} aria-label={label} />
      {controlSlot === undefined
        ? button
        : controlSlot && createPortal(button, controlSlot)}
    </div>
  );
}
