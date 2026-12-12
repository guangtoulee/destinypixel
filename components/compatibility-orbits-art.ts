import { fiveElements, type FiveElement } from "@/lib/compatibility/elements";
import type {
  CompatibilityResult,
  Dimension,
  Portrait,
} from "@/lib/compatibility/model";
import {
  disc,
  glow,
  randomSequence,
  ring,
  spark,
  surface,
  tau,
} from "./orbit/sky";

// Keep these in sync with the inputs to combinePortraits. The score comes
// directly from that function, never from a measurement of the drawing.
const bodies = {
  personality: ["Sun"],
  communication: ["Mercury"],
  affection: ["Venus", "Moon"],
  rhythm: ["Moon", "Mars"],
} as const;

export function orbitFacts(result: CompatibilityResult, dimension: Dimension) {
  return result.people.map((person: Portrait) => {
    const total = fiveElements.reduce((s, e) => s + person.elements[e], 0);
    const distribution = fiveElements.map((element) => ({
      element,
      portion: total ? person.elements[element] / total : 0,
    }));
    const lights =
      result.mode === "date-only"
        ? []
        : bodies[dimension].flatMap((body) => {
            const placement = person.planets.find((p) => p.body === body);
            return placement ? [{ body, placement }] : [];
          });
    return {
      pillar: person.pillars.day,
      dayElement: person.dayElement as FiveElement,
      animal: person.animal.name,
      distribution,
      lights,
    };
  });
}
type Facts = ReturnType<typeof orbitFacts>;
type Ctx = CanvasRenderingContext2D;
const { sin, cos, PI } = Math;
const hues = ["247,104,117", "57,200,207"];
const metals = ["#ffd29a", "#b2fff1"];
export const phaseInk = {
  Wood: "#80dfaf",
  Fire: "#ff927a",
  Earth: "#f6c37d",
  Metal: "#f8ecce",
  Water: "#76c6ff",
};

function paintPearl(
  c: Ctx,
  x: number,
  y: number,
  radius: number,
  item: Facts[number],
  side: number,
  balance: boolean,
) {
  c.save();
  c.translate(x, y);
  const ink = metals[side];
  c.globalCompositeOperation = "lighter";
  glow(c, 0, 0, radius * 1.8, hues[side], 0.34);
  ring(c, radius * 1.21, ink + "44");
  for (let i = 0; i < 120; i++) {
    c.fillStyle = i % 10 === 0 ? ink : ink + "68";
    c.fillRect(
      0,
      -radius * 1.17,
      i % 10 === 0 ? 1 : 0.6,
      radius * (i % 10 === 0 ? 0.09 : 0.038),
    );
    c.rotate(tau / 120);
  }
  // The inner ring is a symbolic illustration of the day element.
  // The rhythm view instead divides a full circle by known element shares.
  if (balance) {
    let cursor = -PI / 2;
    for (const { element, portion } of item.distribution) {
      if (!portion) continue;
      const end = cursor + portion * tau;
      ring(
        c,
        radius * 0.73,
        phaseInk[element],
        Math.max(2.5, radius * 0.055),
        cursor + 0.023,
        end - 0.023,
      );
      cursor = end;
    }
  } else {
    ring(c, radius * 0.73, phaseInk[item.dayElement], 1.4);
  }
  if (!item.lights.length) ring(c, radius, ink + "96", 0.75);
  for (const [i, light] of item.lights.entries()) {
    // Same orientation on both sides: Aries at the top, longitudes anticlockwise.
    const a = -PI / 2 - (light.placement.longitude * PI) / 180;
    const d = radius * (1.01 - i * 0.15);
    ring(c, d, ink + "80", 0.85);
    ring(c, d, ink, 1.55, a - 0.25, a + 0.025);
    glow(c, cos(a) * d, sin(a) * d, radius * 0.55, hues[side], 1);
    spark(c, cos(a) * d, sin(a) * d, Math.max(1.7, radius * 0.047), side === 0);
  }
  c.globalCompositeOperation = "source-over";
  const glass = c.createRadialGradient(
    -radius * 0.15,
    -radius * 0.24,
    0,
    0,
    0,
    radius * 0.61,
  );
  glass.addColorStop(0, side ? "#255563" : "#67384a");
  glass.addColorStop(0.64, side ? "#0a1c2c" : "#241727");
  glass.addColorStop(0.88, side ? "#123241" : "#4e2836");
  glass.addColorStop(1, side ? "#6fa3a6" : "#cf8d78");
  c.fillStyle = glass;
  c.beginPath();
  c.arc(0, 0, radius * 0.61, 0, tau);
  c.fill();
  ring(c, radius * 0.61, ink, 1.1);
  ring(c, radius * 0.54, ink + "69", 0.65);
  c.restore();
}

export function drawPair(
  canvas: HTMLCanvasElement,
  facts: Facts,
  dimension: Dimension,
  pause: boolean,
  elapsed: { seconds: number } = { seconds: 0 },
) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const offset = [
    "personality",
    "communication",
    "affection",
    "rhythm",
  ].indexOf(dimension);
  const random = randomSequence(152);
  const dust = Array.from({ length: 186 }, () => [
    random(),
    random(),
    random(),
    random(),
  ]);
  const field = surface(1, 1);
  let w = 0,
    h = 0,
    ratio = 1,
    raf = 0,
    onScreen = false,
    t = elapsed.seconds,
    prev = 0;
  // Two smooth loops meet at the centre. The width and twist of each
  // filament are offset along its tangent so the trails read as woven silk.
  function point(a: number, strand = 0) {
    const spread = strand * (0.35 + 0.65 * cos(3 * a + offset * 0.42));
    const x = w * (0.5 + (0.435 + spread * 0.032) * sin(a));
    const y =
      h *
      (0.5 +
        (0.319 + spread * 0.074) * sin(a * 2) +
        0.048 * cos(3 * a + offset * 0.4) * strand +
        0.025 * sin(a * 3 + offset));
    return { x, y };
  }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = field.canvas.width = Math.round(w * ratio);
    canvas.height = field.canvas.height = Math.round(h * ratio);
    field.setTransform(ratio, 0, 0, ratio, 0, 0);
    const rand = randomSequence(6862);
    const r = Math.min(h * 0.254, w * 0.101);
    field.globalCompositeOperation = "lighter";
    for (let i = 0; i < w * 1.8; i++) {
      const x = w * rand(),
        y = rand() * h;
      field.globalAlpha = rand() ** 3;
      if (i % 83 === 0) spark(field, x, y, rand() * 1.65 + 0.4, x < w / 2);
      else
        disc(
          field,
          x,
          y,
          0.28 + 0.9 * rand() ** 4,
          x < w / 2 ? "#ffd6ba" : "#aecbff",
        );
    }
    field.globalAlpha = 1;
    for (let side = 0; side < 2; side++) {
      const rgb = hues[side];
      const start = side === 0 ? PI : 0;
      for (let j = 0; j < 48; j++) {
        const { x, y } = point(start + (PI * j) / 48);
        glow(field, x, y, h * 0.38, rgb, 0.086);
      }
      for (let k = 0; k < 49; k++) {
        const strand = k / 24 - 1;
        field.beginPath();
        for (let j = 0; j <= 205; j++) {
          const { x, y } = point(start + (j * PI) / 205, strand);
          field.lineTo(x, y);
        }
        field.strokeStyle = k % 5 === 0 ? metals[side] : "rgb(" + rgb + ")";
        field.lineWidth = k === 24 ? 1.4 : rand() * 0.62 + 0.3;
        field.globalAlpha =
          k === 24 ? 0.87 : 0.04 + 0.21 * rand() * (1 - 0.6 * Math.abs(strand));
        field.stroke();
      }
      for (let i = 0; i < w * 1.65; i++) {
        const { x, y } = point(start + PI * rand(), rand() * 2 - 1);
        const jitter = h * rand() ** 3 * 0.33;
        field.globalAlpha = 0.15 + 0.83 * rand() ** 2;
        disc(
          field,
          x + jitter * (rand() - 0.5),
          y + jitter * (rand() - 0.5),
          rand() ** 5 * 1.43 + 0.22,
          metals[side],
        );
      }
      field.globalAlpha = 1;
    }
    facts.forEach((person, i) =>
      paintPearl(
        field,
        w * (i === 0 ? 0.24 : 0.76),
        h * 0.5,
        r,
        person,
        i,
        dimension === "rhythm",
      ),
    );
    draw();
  }
  function draw() {
    if (!w || !h || !c) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(field.canvas, 0, 0);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.globalCompositeOperation = "lighter";
    for (const [a, s, d, b] of dust) {
      const phase = a * tau + t * (0.16 + 0.16 * s);
      const { x, y } = point(phase, d * 2 - 1);
      c.globalAlpha = 0.55 + 0.43 * sin(b * tau + t * 1.8);
      disc(c, x, y, 0.55 + 1.2 * b * b, x < w / 2 ? "#ffe2b0" : "#b5faf7");
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 2; i++) {
      const phase = 0.99 + t * 0.47 + offset * 0.5 + i * PI;
      for (let j = 0; j < 22; j++) {
        const { x, y } = point(phase - j * 0.014);
        glow(
          c,
          x,
          y,
          3 + 0.076 * h * (1 - j / 22),
          hues[i],
          0.48 * (1 - j / 22),
        );
      }
      const { x, y } = point(phase);
      spark(c, x, y, 0.014 * h, i === 0);
    }
  }
  function animate(now: number) {
    if (!prev || now - prev >= 32) {
      t += prev ? Math.min(0.07, (now - prev) / 1000) : 0;
      prev = now;
      draw();
    }
    raf = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(raf);
    prev = 0;
    if (!document.hidden && onScreen && !pause && !reduced.matches)
      raf = requestAnimationFrame(animate);
  }
  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(resize);
  observer.observe(canvas);
  size.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  return () => {
    elapsed.seconds = t;
    cancelAnimationFrame(raf);
    observer.disconnect();
    size.disconnect();
    document.removeEventListener("visibilitychange", sync);
    reduced.removeEventListener("change", sync);
  };
}
