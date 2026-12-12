"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ImageDown,
  Expand,
  Flower,
  Orbit as Rings,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { ReportLocale } from "@/lib/report-i18n";
import type { OrbitData } from "@/lib/celestial/orbit-data";
import {
  heavenlyStemPlanetMap,
  stemElements,
  stemPolarity,
  type HeavenlyStem,
} from "@/lib/core/mappings";
import { createInstrument } from "./instrument";
import { orbitLanguage } from "./language";
import Wallpaper from "./wallpaper";
import "./orbit.css";

type Props = {
  data: OrbitData;
  locale: ReportLocale;
  names: string[];
  signs: string[];
  demo: boolean;
  standalone?: boolean;
  onDismiss?: () => void;
  onCreate?: () => void;
  onInspect?: (body: string) => void;
};

function Seal() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 60"
      fill="none"
      stroke="currentColor"
    >
      <circle cx="30" cy="30" r="23" strokeWidth=".7" />
      {[0, 45, 90, 135].map((a) => (
        <ellipse
          key={a}
          cx="30"
          cy="30"
          rx="9"
          ry="26"
          transform={`rotate(${a} 30 30)`}
        />
      ))}
      <path
        fill="currentColor"
        d="M30 19Q30 30 41 30Q30 30 30 41Q30 30 19 30Q30 30 30 19"
      />
    </svg>
  );
}
function Fishes() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      {[0, 180].map((a) => (
        <g key={a} transform={`rotate(${a} 16 16)`}>
          <path d="M6 19C3 8 13 0 20 6C23 11 14 15 12 11C8 12 6 17 5 22M6 17Q3 18 2 23Q7 22 8 17" />
          <circle cx="18" cy="8" r=".7" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}
function chime(ctx: AudioContext | null, index: number) {
  if (!ctx) return;
  const now = ctx.currentTime;
  const freq = [293.66, 329.63, 440, 493.88, 587.33][index % 5];
  for (const [harmonic, amp] of [
    [1, 0.078],
    [2.006, 0.019],
    [3.01, 0.01],
  ]) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.frequency.value = freq * harmonic;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(amp, now + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.00001, now + 2.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 2.85);
  }
}
const marks = ["☉", "☽", "☿", "♀", "♂", "♃", "♄", "♅", "♆", "♇"];
export default function Orbit({
  data,
  locale,
  names,
  signs,
  demo,
  standalone,
  onDismiss,
  onCreate,
  onInspect,
}: Props) {
  const l = orbitLanguage(locale),
    cn = locale.startsWith("zh");
  const [pillar, setPillar] = useState(2),
    [planet, setPlanet] = useState<number | null>(null);
  const [scene, setScene] = useState(0),
    [paused, setPaused] = useState(false),
    [tour, setTour] = useState(false);
  const [sound, setSound] = useState(false),
    [canExpand, setExpand] = useState(false);
  const [wallpaper, setWallpaper] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    help = useRef<HTMLDialogElement>(null),
    main = useRef<HTMLElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const renderer = useRef<ReturnType<typeof createInstrument> | null>(null);
  const renderImage = useCallback(async (format: "phone" | "square") => {
    if (!renderer.current) throw new Error("INSTRUMENT_UNAVAILABLE");
    return renderer.current.wallpaper(format);
  }, []);
  const stem = data.pillars[pillar][0] as HeavenlyStem;
  const element = ["Wood", "Fire", "Earth", "Metal", "Water"].indexOf(
    stemElements[stem],
  );
  const polarity = l.polarity[stemPolarity[stem] === "Yang" ? 0 : 1];
  const associated = data.planets.findIndex(
    (p) => p.body === heavenlyStemPlanetMap[stem],
  );
  const index = planet ?? associated,
    item = data.planets[index];
  const selected = (n: number) => {
    setPlanet(n);
    chime(audio.current, n);
  };
  const isCnHouse = cn
    ? `第${item.house}${l.house}`
    : `${l.house} ${item.house}`;
  const transfer = `/astrology?locale=${locale}&view=orbit#topic-tool`;
  useEffect(() => {
    const host = canvas.current!;
    const initialStem = data.pillars[2][0] as HeavenlyStem;
    const initial = {
      scene: 0,
      stem: initialStem,
      element: 0,
      paused: false,
      planet: data.planets.findIndex(
        (p) => p.body === heavenlyStemPlanetMap[initialStem],
      ),
    };
    const inst = createInstrument(
      host,
      data,
      initial,
      (n) => {
        setPlanet(n);
        chime(audio.current, n);
      },
      (n) => chime(audio.current, n),
    );
    renderer.current = inst;
    const ready = requestAnimationFrame(() =>
      setExpand(Boolean(document.fullscreenEnabled)),
    );
    return () => {
      cancelAnimationFrame(ready);
      inst.destroy();
      renderer.current = null;
      void audio.current?.close();
      audio.current = null;
    };
  }, [data]);
  useEffect(() => {
    renderer.current?.update({
      scene,
      stem,
      element,
      planet: index,
      paused: paused || wallpaper,
    });
  }, [scene, stem, element, index, paused, wallpaper]);
  useEffect(() => {
    if (!tour || wallpaper) return;
    const timer = setInterval(() => {
      if (document.hidden || help.current?.open) return;
      setScene((s) => (s + 1) % 3);
      setPlanet(null);
      chime(audio.current, 3);
    }, 8000);
    return () => clearInterval(timer);
  }, [tour, wallpaper]);
  function toggleSound() {
    if (audio.current) {
      void audio.current.close();
      audio.current = null;
      setSound(false);
    } else if (typeof AudioContext !== "undefined") {
      audio.current = new AudioContext();
      void audio.current.resume();
      chime(audio.current, 2);
      setSound(true);
    }
  }
  const call = (
    <>
      {demo ? l.create : standalone ? "重新排盘" : onInspect ? l.read : l.back}
      <ArrowUpRight size={16} />
    </>
  );
  return (
    <main
      className="dp-orbit"
      data-server-localized
      lang={
        locale === "zh" ? "zh-Hans" : locale === "zh-TW" ? "zh-Hant" : locale
      }
      ref={main}
      aria-label={l.name}
    >
      <canvas
        ref={canvas}
        className="dp-sky"
        role="img"
        aria-label={`${l.scenes[scene]} · ${stem} · ${names[index]}`}
      />
      <header className="dp-bar">
        <div className="dp-brand">
          <Seal />
          <div>
            {demo ? <h1>{l.name}</h1> : <strong>{l.name}</strong>}
            <small>DESTINYPIXEL</small>
          </div>
        </div>
        <span className="dp-mode">{demo ? l.demo : l.personal}</span>
        <div className="dp-actions">
          {!standalone && (
            <button
              type="button"
              aria-label={l.wallpaper}
              title={l.wallpaper}
              className="dp-artwork"
              onClick={() => setWallpaper(true)}
            >
              <ImageDown />
              <span>{l.wallpaper}</span>
            </button>
          )}
          <button
            type="button"
            aria-label={l.sound}
            title={l.sound}
            aria-pressed={sound}
            onClick={toggleSound}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            type="button"
            aria-label={paused ? l.resume : l.pause}
            title={paused ? l.resume : l.pause}
            onClick={() => {
              setPaused(!paused);
              setTour(false);
            }}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button
            type="button"
            aria-label={l.meaning}
            title={l.meaning}
            onClick={() => help.current?.showModal()}
          >
            <CircleHelp />
          </button>
          {canExpand && (
            <button
              type="button"
              className="dp-full"
              aria-label={l.fullscreen}
              title={l.fullscreen}
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen();
                else
                  void main.current
                    ?.requestFullscreen()
                    .catch(() => setExpand(false));
              }}
            >
              <Expand />
            </button>
          )}
          {standalone && demo ? null : onDismiss ? (
            <button
              type="button"
              aria-label={l.close}
              title={l.close}
              onClick={onDismiss}
            >
              <X />
            </button>
          ) : (
            <a aria-label={l.close} title={l.close} href={`/?locale=${locale}`}>
              <X />
            </a>
          )}
        </div>
      </header>
      <div className="dp-readings">
        <section className="dp-pillars" aria-label={l.four}>
          <h2>{l.four}</h2>
          <div>
            {data.pillars.map((pair, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={pillar === i}
                onClick={() => {
                  setPillar(i);
                  setPlanet(null);
                  chime(audio.current, i);
                }}
              >
                <small>{l.layers[i]}</small>
                <span>{pair[0]}</span>
                <span>{pair[1]}</span>
              </button>
            ))}
          </div>
        </section>
        <section className="dp-reading" aria-live="polite">
          {scene === 2 ? (
            <>
              <h2>{l.scenes[2]}</h2>
              <div className="dp-counts">
                {data.balance.map((n, i) => (
                  <div key={i} data-current={i === element}>
                    <small>{l.elements[i]}</small>
                    <strong>{n}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <h2>{planet === null ? l.symbol : l.focus}</h2>
              <div className="dp-planet">
                {scene === 1 && (
                  <button
                    type="button"
                    aria-label={l.previous}
                    onClick={() => selected((index + 9) % 10)}
                  >
                    <ChevronLeft size={16} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (scene === 1) selected((index + 1) % 10);
                    else setScene(1);
                  }}
                  title={scene === 1 ? l.next : l.scenes[1]}
                >
                  <span>{marks[index]}︎</span>
                  {names[index]}
                </button>
                {scene === 1 && (
                  <button
                    type="button"
                    aria-label={l.next}
                    onClick={() => selected((index + 1) % 10)}
                  >
                    <ChevronRight size={16} />
                  </button>
                )}
              </div>
              <p>
                {signs[Math.floor(item.longitude / 30)]}{" "}
                {Number(item.longitude % 30).toFixed(2)}°
              </p>
              <p>{isCnHouse}</p>
            </>
          )}
          {scene !== 1 && (
            <div className="dp-element">
              {stem} · {polarity}
              {cn ? "" : " "}
              {l.elements[element]}
            </div>
          )}
        </section>
      </div>
      <p className="dp-hint">{[l.drag, l.pick, l.count][scene]}</p>
      <footer className="dp-foot">
        <button
          type="button"
          className="dp-tour"
          aria-pressed={tour}
          aria-label={tour ? l.stop : l.play}
          onClick={() => {
            setTour(!tour);
            setPaused(false);
            chime(audio.current, 2);
          }}
        >
          {tour ? <Pause size={15} /> : <Play size={15} />}
          <span>{tour ? l.stop : l.play}</span>
        </button>
        <nav aria-label={l.name}>
          {[Fishes, Rings, Flower].map((Icon, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={scene === i}
              onClick={() => {
                setTour(false);
                setScene(i);
                setPlanet(null);
                chime(audio.current, i + 1);
              }}
            >
              <Icon />
              {l.scenes[i]}
            </button>
          ))}
        </nav>
        {onCreate ? (
          <button
            type="button"
            className="dp-create"
            onClick={() =>
              !demo && onInspect ? onInspect(item.body) : onCreate()
            }
          >
            {call}
          </button>
        ) : (
          <a href={transfer} className="dp-create">
            {call}
          </a>
        )}
      </footer>
      {wallpaper && (
        <Wallpaper
          scene={scene}
          locale={locale}
          demo={demo}
          renderImage={renderImage}
          onClose={() => setWallpaper(false)}
        />
      )}
      <dialog
        ref={help}
        className="dp-help"
        aria-label={l.meaning}
        onCancel={(event) => event.stopPropagation()}
        onClick={(e) => {
          if (e.target === e.currentTarget) help.current?.close();
        }}
      >
        <article>
          <button
            type="button"
            aria-label={l.close}
            onClick={() => help.current?.close()}
          >
            <X size={19} />
          </button>
          <h2>{l.meaning}</h2>
          <p>{l.summary}</p>
          <p>{l.method}</p>
          {demo && <p>{l.sample}</p>}
          {!onDismiss && (
            <a href={`/xingpan?locale=${locale}&view=classic`}>{l.classic} ↗</a>
          )}
        </article>
      </dialog>
    </main>
  );
}
