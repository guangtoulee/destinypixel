"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Feather,
  GalleryHorizontalEnd,
  Languages,
  Layers2,
  LayoutGrid,
  Moon,
  NotebookPen,
  RectangleVertical,
  RotateCcw,
  Shuffle,
  Star,
  Sun,
  Undo2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { initialTable } from "@/lib/celestial/tarot";
import type { StudioCard } from "@/lib/tarot-studio/guide";
import type { Copy, Locale } from "@/lib/tarot-studio/copy";
import { createTableFoley, type TableCue } from "@/lib/tarot-studio/foley";
import {
  begin,
  cut,
  deal,
  draftKey,
  firstEmpty,
  lift,
  mix,
  move,
  muteKey,
  restore,
  reveal,
  wrap,
  type Board,
  type Mode,
  type Point,
} from "@/lib/tarot-studio/table";
import { center, useGestures, type Source, type Origin } from "./gestures";
import { Sheets, type Panel } from "./Sheets";

type Props = { cards: StudioCard[]; locale: Locale; copy: Copy };
const modes = [
  ["today", RectangleVertical],
  ["three", Columns3],
  ["free", LayoutGrid],
] as const;
const ornaments = [Moon, Sun, Star];
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const hiddenTitle = (s: string) => ({ title: s, "aria-label": s });

export function Studio({ locale, copy: c, cards }: Props) {
  const [board, setBoard] = useState<Board>(() => ({ mode: "three", placed: [], deck: initialTable().deck }));
  const [ready, setReady] = useState(false);
  const [stacked, setStacked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [muted, setMuted] = useState(true);
  const [message, setMessage] = useState("");
  const [question, setQuestion] = useState("");
  const [notes, setNotes] = useState("");
  const [undo, setUndo] = useState<Board[]>([]);
  const foley = useRef<ReturnType<typeof createTableFoley> | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const flight = useRef<{ id: string; origin: Origin } | null>(null);
  const timer = useRef<number>(0);
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const { deck, placed, mode } = board;
  const free = mode === "free",
    count = deck.length,
    next = firstEmpty(board);
  const slots = mode === "today" ? [c.day] : [c.past, c.now, c.future];
  const names = (slot: number) => (free ? String(slot + 1) : slots[slot]);
  const shown = placed.some((p) => p.up),
    hidden = placed.some((p) => !p.up);
  const sound = useCallback((cue: TableCue) => foley.current?.play(cue), []);
  function notice(text: string) {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = window.setTimeout(() => setMessage(""), 2100);
  }

  useEffect(() => {
    const audio = createTableFoley();
    foley.current = audio;
    let draft = null;
    try {
      draft = restore(sessionStorage.getItem(draftKey));
    } catch {
      /* session storage is optional */
    }
    const hand = draft;
    let silent = true;
    try {
      silent = localStorage.getItem(muteKey) !== "off";
    } catch {
      /* muted by default */
    }
    audio.setMuted(silent);
    const frame = requestAnimationFrame(() => {
      setMuted(silent);
      setBoard(hand?.board ?? begin("three"));
      setQuestion(hand?.question ?? "");
      setNotes(hand?.notes ?? "");
      setReady(true);
    });
    return () => {
      clearTimeout(timer.current);
      cancelAnimationFrame(frame);
      audio.dispose();
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({ board, question, notes }));
    } catch {
      /* The table also works without storage. */
    }
  }, [board, question, notes, ready]);
  useLayoutEffect(() => {
    const from = flight.current;
    if (!from) return;
    flight.current = null;
    if (reduced()) return;
    const dest = root.current?.querySelector<HTMLElement>(`[data-piece="${from.id}"]`);
    if (!dest) return;
    const to = center(dest.getBoundingClientRect());
    const { x, y, width } = from.origin;
    dest.animate(
      [
        {
          transform: `translate3d(${x - to.x}px,${y - to.y}px,0) scale(${Math.min(1.15, width / to.width)})`,
        },
        { transform: "none" },
      ],
      { duration: 240, easing: "cubic-bezier(.22,.72,.23,1)" },
    );
  }, [board]);
  function toggleMute() {
    foley.current?.setMuted(!muted);
    if (muted) {
      foley.current?.unlock();
      sound("slide");
    }
    setMuted(!muted);
    try {
      localStorage.setItem(muteKey, muted ? "off" : "on");
    } catch {
      /* this session only */
    }
  }
  function commit(value: Board) {
    if (value === board) return;
    setUndo((old) => [...old.slice(-11), board]);
    setBoard(value);
    setTarget(null);
  }
  function start(m: Mode) {
    setBoard(begin(m));
    setUndo([]);
    setCursor(0);
    setStacked(false);
    setTarget(null);
    setNotes("");
    setQuestion("");
    setPanel(null);
    sound("shuffle");
  }
  function change(m: Mode) {
    if (placed.length || notes || question) setPanel({ kind: "reset", mode: m });
    else start(m);
  }
  function drop(src: Source, origin: Origin, slot: number, point?: Point) {
    if ("index" in src) {
      const place = free ? next : slot;
      if (place < 0 || !deck[src.index]) return;
      flight.current = { id: deck[src.index].id, origin };
      commit(deal(board, src.index, place, point));
      setCursor(wrap(src.index, count - 1));
    } else {
      const value = move(board, src.id, slot, point);
      if (value === board) return;
      flight.current = { id: src.id, origin };
      commit(value);
    }
    sound("drop");
  }
  function tap(src: Source, origin: Origin) {
    if ("index" in src) {
      if (stacked) {
        setStacked(false);
        sound("slide");
        return;
      }
      if (target === null && next < 0) {
        notice(c.full);
        return;
      }
      sound("draw");
      drop(src, origin, target ?? next);
      return;
    }
    const piece = placed.find((p) => p.id === src.id);
    if (!piece) return;
    if (piece.up) setPanel({ kind: "guide", id: piece.id, reversed: piece.reversed });
    else {
      sound("flip");
      commit(reveal(board, src.id));
    }
  }
  function scroll(n: number) {
    if (!n || count < 2) return;
    setCursor(wrap(cursor + n, count));
    sound("slide");
    if (!reduced())
      root.current
        ?.querySelector("[data-fan]")
        ?.animate([{ transform: `translateX(${Math.sign(n) * 14}px)` }, { transform: "none" }], {
          duration: 160,
          easing: "ease-out",
        });
  }
  const locked = busy || !ready || !!panel;
  const gesture = useGestures({
    root,
    locked,
    free,
    stacked,
    sound,
    shuffle: () => arrange("shuffle"),
    unlock: () => foley.current?.unlock(),
    tap,
    drop,
    scroll,
    returnToDeck(id) {
      sound("drop");
      commit(lift(board, id));
    },
  });
  async function arrange(action: "shuffle" | "cut", index = 0) {
    if (busy || count < 2) return;
    setPanel(null);
    sound(action);
    setBusy(true);
    const buttons = root.current?.querySelectorAll<HTMLButtonElement>("[data-pick]");
    if (buttons && !reduced()) {
      const width = root.current!.clientWidth;
      const animations = Array.from(buttons, (button, i) => {
        const base = getComputedStyle(button).transform;
        const side = i % 2 ? 1 : -1;
        const stack = `translate(0,10px) rotate(${side * 2}deg)`;
        const across =
          action === "cut"
            ? `translate(${(i < buttons.length / 2 ? -1 : 1) * Math.min(width * 0.2, 110)}px,0) rotate(${side * 5}deg)`
            : `translate(${side * Math.min(width * 0.28, 155) * (0.5 + 0.5 * Math.random())}px,${-Math.random() * 42}px) rotate(${side * (6 + Math.random() * 32)}deg)`;
        return button.animate(
          [base, stack, across, stack, base].map((transform) => ({ transform })),
          { duration: action === "cut" ? 550 : 740, delay: (i % 5) * 12, easing: "ease-in-out" },
        );
      });
      await Promise.allSettled(animations.map((a) => a.finished));
    }
    commit(action === "cut" ? cut(board, index) : mix(board));
    setCursor(0);
    setBusy(false);
  }
  const centerIndex = Math.floor(Math.max(0, Math.min(count - 1, 16)) / 2);
  const hint =
    target !== null
      ? c.selected + " · " + names(target)
      : stacked && count
        ? c.empty
        : hidden
          ? c.flip
          : shown
            ? c.look
            : free
              ? c.place
              : c.choose;
  return (
    <main className="ts-desk" data-server-localized="" data-lang={locale}>
      <div className="ts-frame">
        <header className="ts-header">
          <div className="ts-logo">
            <i />
            <div>
              <h1>{c.title}</h1>
              <small>DESTINYPIXEL</small>
            </div>
          </div>
          <nav>
            <button {...hiddenTitle(muted ? c.sound : c.mute)} aria-pressed={!muted} onClick={toggleMute}>
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            <button {...hiddenTitle(c.lang)} onClick={() => setPanel({ kind: "language" })}>
              <Languages />
            </button>
            <button {...hiddenTitle(c.album)} onClick={() => setPanel({ kind: "album" })}>
              <BookOpen />
            </button>
            <button className="ts-journal" onClick={() => setPanel({ kind: "history" })}>
              <NotebookPen />
              {c.journal}
            </button>
          </nav>
        </header>
        <div className="ts-modes">
          {modes.map(([m, Icon]) => (
            <button
              key={m}
              disabled={!ready || busy}
              aria-pressed={mode === m}
              onClick={() => {
                if (mode !== m) change(m);
              }}
            >
              <Icon />
              {c[m]}
            </button>
          ))}
        </div>
        <button className="ts-question" onClick={() => setPanel({ kind: "question" })}>
          <Feather />
          <span>{question || c.question}</span>
        </button>
        <div ref={root} className="ts-play" data-mode={mode} {...gesture.events}>
          <div className="ts-area" data-area="">
            <div className="ts-orbit" />
            <i data-size="" className="ts-size" />
            {!free &&
              slots.map((label, i) => {
                const Icon = mode === "today" ? Sun : ornaments[i];
                const occupied = placed.some((p) => p.slot === i);
                return (
                  <div
                    className="ts-cell"
                    key={label}
                    style={{ "--slot": i } as CSSProperties}
                    data-slot={i}
                    data-selected={target === i}
                    data-filled={occupied}
                  >
                    <button
                      className="ts-slot"
                      tabIndex={occupied ? -1 : 0}
                      disabled={locked}
                      aria-label={label}
                      aria-pressed={target === i}
                      onClick={() => setTarget(target === i ? null : i)}
                    >
                      <i />
                      <b>{["I", "II", "III"][i]}</b>
                      <Icon />
                      <i />
                    </button>
                    <button
                      className="ts-label"
                      disabled={locked}
                      aria-pressed={target === i}
                      onClick={() => setTarget(target === i ? null : i)}
                    >
                      {label}
                    </button>
                  </div>
                );
              })}
            {free && !placed.length && (
              <div className="ts-space">
                <i />✧<i />
              </div>
            )}
            {placed.map((piece) => {
              const card = byId.get(piece.id)!;
              return (
                <button
                  className="ts-piece"
                  data-piece={piece.id}
                  data-up={piece.up}
                  key={piece.id}
                  disabled={locked}
                  style={{ "--slot": piece.slot, "--x": piece.x, "--y": piece.y } as CSSProperties}
                  aria-label={
                    names(piece.slot) +
                    " · " +
                    (piece.up ? card.name + " · " + (piece.reversed ? c.reversed : c.upright) : c.drawn)
                  }
                  {...gesture.bindings({ id: piece.id })}
                >
                  <span className="ts-flip">
                    <span className="ts-back" />
                    {piece.up && (
                      <span className="ts-face">
                        {/* eslint-disable-next-line @next/next/no-img-element -- the local WebP is also the offline cache key */}
                        <img draggable={false} alt="" src={card.image} data-reversed={piece.reversed} />
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="ts-hints">
            <button
              {...hiddenTitle(c.undo)}
              disabled={locked || !undo.length}
              onClick={() => {
                setBoard(undo[undo.length - 1]);
                setUndo(undo.slice(0, -1));
                setTarget(null);
                setCursor(0);
                sound("slide");
              }}
            >
              <Undo2 />
            </button>
            <span aria-live="polite">{hint}</span>
            <span>{c.returnCard}</span>
            <span>{c.dealing}</span>
            <button {...hiddenTitle(c.reset)} disabled={locked} onClick={() => change(mode)}>
              <RotateCcw />
            </button>
          </div>
          <div className="ts-deck">
            <div className="ts-fan" data-fan="" data-stacked={stacked}>
              {Array.from({ length: Math.min(count, 17) }, (_, i) => {
                const j = i - centerIndex;
                const index = wrap(cursor + j, count);
                return (
                  <button
                    key={j}
                    data-pick={index}
                    className="ts-pick"
                    data-outer={Math.abs(j) > 5}
                    data-center={j === 0}
                    aria-label={stacked ? c.fan : c.draw + " " + (index + 1)}
                    tabIndex={j === 0 ? 0 : -1}
                    disabled={locked}
                    style={{ "--i": j, "--depth": Math.abs(j), "--down": j * j } as CSSProperties}
                    {...gesture.bindings({ index })}
                  >
                    <span className="ts-back" />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="ts-count">
            <button
              {...hiddenTitle(c.previous)}
              disabled={locked || count < 2 || stacked}
              onClick={() => scroll(-1)}
            >
              <ChevronLeft />
            </button>
            <span aria-label={c.deck} data-count={count}>
              <b>
                {count > 0 && cursor !== 0 && !stacked ? wrap(cursor, count) + 1 + " / " : null}
                {count}
              </b>{" "}
              {c.card}
            </span>
            <button
              {...hiddenTitle(c.next)}
              disabled={locked || count < 2 || stacked}
              onClick={() => scroll(1)}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="ts-ghost" data-ghost="" hidden />
        </div>
        <footer className="ts-actions">
          <button disabled={locked || count < 2} onClick={() => arrange("shuffle")}>
            <Shuffle />
            {c.shuffle}
          </button>
          <button disabled={locked || count < 2} onClick={() => setPanel({ kind: "cut" })}>
            <Layers2 />
            {c.cut}
          </button>
          <button
            disabled={locked || !count}
            onClick={() => {
              setStacked(!stacked);
              sound("slide");
            }}
          >
            <GalleryHorizontalEnd />
            {stacked ? c.fan : c.stack}
          </button>
          <button className="ts-primary" disabled={locked} onClick={() => setPanel({ kind: "write" })}>
            <NotebookPen />
            {c.save}
          </button>
        </footer>
      </div>
      {message && (
        <div className="ts-toast" role="status">
          {message}
        </div>
      )}
      {panel && (
        <Sheets
          {...{
            locale,
            cards,
            c,
            board,
            question,
            notes,
            setQuestion,
            setNotes,
            panel,
            setPanel,
            start,
            notice,
          }}
          onCut={(n) => arrange("cut", n)}
        />
      )}
    </main>
  );
}
