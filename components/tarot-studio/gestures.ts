import { useRef, useEffect, type PointerEvent, type RefObject } from "react";
import { clamp, wrap, type Point } from "@/lib/tarot-studio/table";
import type { TableCue } from "@/lib/tarot-studio/foley";

export type Source = { index: number } | { id: string };
export type Origin = { x: number; y: number; width: number };
type Frame = {
  pointer: number;
  phase: "armed" | "drag" | "browse" | "wash";
  source: Source;
  button: HTMLButtonElement;
  start: Point;
  now: Point;
  origin: Origin;
  rect: DOMRect;
  area: DOMRect;
  slots: DOMRect[];
  target: number;
  fan: HTMLElement;
  layer: HTMLElement;
  stage: HTMLElement;
  slide: number;
  pitch: number;
  meter: HTMLElement;
  packets: HTMLElement[];
  raf: number;
  topOfFan: number;
};
type Handlers = {
  root: RefObject<HTMLDivElement | null>;
  locked: boolean;
  free: boolean;
  stacked: boolean;
  sound: (cue: TableCue) => void;
  unlock: () => void;
  scroll: (n: number) => void;
  shuffle: () => void;
  tap: (source: Source, origin: Origin) => void;
  drop: (source: Source, origin: Origin, slot: number, point: Point) => void;
  returnToDeck: (id: string) => void;
};

export function center(rect: DOMRect): Origin {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, width: rect.width };
}
function end(frame: Frame) {
  cancelAnimationFrame(frame.raf);
  frame.layer.hidden = true;
  frame.button.style.removeProperty("opacity");
  frame.fan.style.removeProperty("transform");
  frame.stage.removeAttribute("data-hand");
  frame.meter.removeAttribute("data-progress");
  frame.packets.forEach((el) => el.style.removeProperty("translate"));
  frame.stage.querySelector("[data-drop]")?.removeAttribute("data-drop");
  if (frame.button.hasPointerCapture(frame.pointer)) frame.button.releasePointerCapture(frame.pointer);
}
function ghost(frame: Frame): Origin {
  // Preserve the grab point in both axes. The free table clamps the card edges on release.
  return {
    x: frame.origin.x + frame.now.x - frame.start.x,
    y: frame.origin.y + frame.now.y - frame.start.y,
    width: frame.rect.width,
  };
}
function destination(f: Frame, free: boolean) {
  const {
    now: { x, y },
    area,
  } = f;
  if (y > f.topOfFan && "id" in f.source) return -2;
  if (x < area.left - 8 || x > area.right + 8 || y < area.top - 8 || y > area.bottom + 10) return -1;
  if (free) return 0;
  return f.slots.findIndex(
    (r) => x >= r.left - 9 && x <= r.right + 9 && y >= r.top - 28 && y <= r.bottom + 38,
  );
}
function paint(f: Frame, free: boolean) {
  f.raf = 0;
  if (f.phase === "wash") {
    const dx = clamp(f.now.x - f.start.x, -80, 80);
    f.packets.forEach((el, i) => {
      el.style.translate = (i % 2 ? dx : -dx * 0.55) + "px " + Math.abs(dx * (i % 3) * 0.08) + "px";
    });
    return;
  }
  if (f.phase === "browse") {
    const index = Number(f.button.dataset.pick);
    const n = Number(f.meter.dataset.count);
    f.meter.dataset.progress = 1 + wrap(index + f.slide, n) + " / " + n;
    const dx = f.now.x - f.start.x;
    f.fan.style.transform = `translate3d(${Math.tanh(dx / 140) * 60}px,0,0)`;
    return;
  }
  if (f.phase !== "drag") return;
  const p = ghost(f);
  f.layer.style.transform = `translate3d(${p.x}px,${p.y}px,0) translate(-50%,-50%) rotate(${clamp((f.now.x - f.start.x) * 0.035, -6, 6)}deg)`;
  const target = destination(f, free);
  if (target === f.target) return;
  f.target = target;
  f.stage.dataset.hand = target === -2 ? "return" : target >= 0 ? "place" : "move";
  f.stage.querySelector("[data-drop]")?.removeAttribute("data-drop");
  if (target >= 0) f.stage.querySelector(`[data-slot="${target}"]`)?.setAttribute("data-drop", "");
}

// The active hand, cached geometry and pending frame never live in React state.
// Commit the semantic change exactly once on release. Cancellation never deals.
export function useGestures(h: Handlers) {
  const active = useRef<Frame | null>(null);
  function cancel(e?: PointerEvent) {
    const f = active.current;
    if (!f || (e && e.pointerId !== f.pointer)) return;
    active.current = null;
    end(f);
  }
  useEffect(() => {
    const abort = () => cancel();
    window.addEventListener("blur", abort);
    window.addEventListener("resize", abort);
    return () => {
      abort();
      window.removeEventListener("blur", abort);
      window.removeEventListener("resize", abort);
    };
  }, []);
  function down(e: PointerEvent<HTMLButtonElement>, source: Source) {
    const stage = h.root.current;
    if (!stage || active.current || !e.isPrimary || e.button !== 0 || h.locked) return;
    h.unlock();
    const button = e.currentTarget;
    button.setPointerCapture(e.pointerId);
    const fan = stage.querySelector<HTMLElement>("[data-fan]")!;
    const meter = stage.querySelector<HTMLElement>("[data-count]")!;
    const packets = h.stacked ? Array.from(fan.querySelectorAll<HTMLElement>("[data-pick]")) : [];
    const layer = stage.querySelector<HTMLElement>("[data-ghost]")!;
    const rect = button.getBoundingClientRect();
    const area = stage.querySelector("[data-area]")!.getBoundingClientRect();
    const slots = Array.from(stage.querySelectorAll("[data-slot]"), (s) => s.getBoundingClientRect());
    const start = { x: e.clientX, y: e.clientY };
    const body = button.firstElementChild!.cloneNode(true) as HTMLElement;
    layer.dataset.up = button.dataset.up;
    layer.replaceChildren(body);
    layer.style.width = button.offsetWidth + "px";
    active.current = {
      pointer: e.pointerId,
      phase: "armed",
      source,
      button,
      fan,
      meter,
      packets,
      layer,
      stage,
      rect,
      origin: center(rect),
      area,
      slots,
      start,
      now: start,
      slide: 0,
      pitch: Math.max(18, fan.clientWidth / Math.max(1, fan.childElementCount)),
      target: -3,
      raf: 0,
      topOfFan: fan.getBoundingClientRect().top + 15,
    };
  }
  function move(e: PointerEvent) {
    const f = active.current;
    if (!f || e.pointerId !== f.pointer) return;
    f.now = { x: e.clientX, y: e.clientY };
    const dx = f.now.x - f.start.x,
      dy = f.now.y - f.start.y;
    if (f.phase === "armed") {
      if (Math.hypot(dx, dy) < 7) return;
      if ("index" in f.source && Math.abs(dx) > 1.6 * Math.abs(dy)) {
        f.phase = h.stacked ? "wash" : "browse";
        if (h.stacked) h.sound("slide");
      } else {
        f.phase = "drag";
        f.button.style.opacity = ".22";
        f.layer.hidden = false;
        h.sound("index" in f.source ? "draw" : "slide");
      }
    }
    // A single gesture may browse horizontally then lift the chosen card.
    // Lock before a diagonal lift can cross into an adjacent card.
    if (f.phase === "browse" && dy < -9 && "index" in f.source) {
      const count = Number(f.meter.dataset.count);
      if (count) {
        f.source = { index: wrap(f.source.index + f.slide, count) };
        f.origin = { ...f.origin, x: f.now.x };
        f.start = { ...f.start, x: f.now.x };
        f.fan.style.removeProperty("transform");
        f.meter.removeAttribute("data-progress");
        f.phase = "drag";
        f.layer.hidden = false;
        f.button.style.opacity = ".22";
        h.sound("draw");
      }
    }
    if (f.phase === "browse") {
      const slide = Math.round(-dx / f.pitch);
      if (slide !== f.slide) {
        h.sound("slide");
        f.slide = slide;
      }
    }
    if (!f.raf) f.raf = requestAnimationFrame(() => paint(f, h.free));
  }
  function up(e: PointerEvent) {
    const f = active.current;
    if (!f || e.pointerId !== f.pointer) return;
    move(e);
    active.current = null;
    end(f);
    if (h.locked) return;
    if (f.phase === "armed") return h.tap(f.source, f.origin);
    if (f.phase === "wash") return h.shuffle();
    if (f.phase === "browse") {
      if (f.slide) h.scroll(f.slide + Number(f.button.style.getPropertyValue("--i")));
      return;
    }
    const p = ghost(f);
    const slot = destination(f, h.free);
    if (slot === -2 && "id" in f.source) return h.returnToDeck(f.source.id);
    if (slot < 0) return;
    const { area, stage } = f;
    const bounds = stage.querySelector("[data-size]")!.getBoundingClientRect();
    const point = {
      x: clamp((p.x - area.left - bounds.width / 2) / Math.max(1, area.width - bounds.width)),
      y: clamp((p.y - area.top - bounds.height / 2) / Math.max(1, area.height - bounds.height)),
    };
    h.drop(f.source, p, slot, point);
  }
  return {
    bindings: (source: Source) => ({
      onPointerDown: (e: PointerEvent<HTMLButtonElement>) => down(e, source),
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        if (e.detail === 0 && !h.locked && !active.current) {
          h.unlock();
          h.tap(source, center(e.currentTarget.getBoundingClientRect()));
        }
      },
      onDragStart: (e: React.DragEvent) => e.preventDefault(),
    }),
    events: {
      onPointerMove: move,
      onPointerUp: up,
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    },
  };
}
