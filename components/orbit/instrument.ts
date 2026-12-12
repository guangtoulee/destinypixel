import type { OrbitData } from "@/lib/celestial/orbit-data";
import { swim } from "./koi";
import {
  astrolabe,
  disc,
  glow,
  randomSequence,
  ring,
  sky,
  spark,
  surface,
  tau,
} from "./sky";

type Ctx = CanvasRenderingContext2D;
const { sin, cos, PI, abs, min, max } = Math;
const signs = Array.from("♈♉♊♋♌♍♎♏♐♑♒♓");
const glyphs = Array.from("☉☽☿♀♂♃♄♅♆♇");
const bodies = [
  "#ffbb50",
  "#e4eeff",
  "#bfbfd9",
  "#e3bea3",
  "#fc8656",
  "#e9bd94",
  "#f2dfab",
  "#74d6df",
  "#6b9ef6",
  "#d7b799",
];
const petals = ["#7aeec7", "#ff8c61", "#ffd086", "#fcf3d3", "#63bcff"];
const fonts = '"Songti SC","STSong","Noto Serif CJK SC",serif';
const symbols = '"Apple Symbols","Segoe UI Symbol","DejaVu Sans",serif';
const rad = PI / 180;
const clamp = (v: number) => min(1, max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

function coreTexture() {
  const c = surface(680, 680);
  c.translate(340, 340);
  c.scale(3, 3);
  const rnd = randomSequence(211);
  c.globalCompositeOperation = "lighter";
  glow(c, 0, 0, 110, "196,144,67", 0.34);
  for (let j = 0; j < 3400; j++) {
    const a = rnd() * tau,
      r = 70 + 27 * rnd() ** 4;
    c.globalAlpha = rnd() ** 2 * 0.56;
    disc(
      c,
      r * cos(a),
      r * sin(a),
      0.28 + rnd() ** 3 * 0.74,
      sin(a - 0.6) < 0 ? "#ffb74b" : "#8beaff",
    );
  }
  c.globalAlpha = 1;
  const g = c.createRadialGradient(-9, -19, 3, 0, 0, 72);
  g.addColorStop(0, "#182735");
  g.addColorStop(0.61, "#040d16");
  g.addColorStop(0.9, "#15202b");
  g.addColorStop(1, "#4a5965");
  c.globalCompositeOperation = "source-over";
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 71, 0, tau);
  c.fill();
  c.globalCompositeOperation = "lighter";
  for (let j = 0; j < 70; j++) {
    const a = (tau * j) / 70;
    glow(
      c,
      70 * cos(a),
      70 * sin(a),
      11,
      sin(a + 0.7) < 0 ? "255,158,45" : "74,182,255",
      0.22 + 0.13 * cos(2 * a),
    );
  }
  ring(c, 70.5, "#ffebba", 1.45);
  ring(c, 63, "#e7c88185", 0.56);
  ring(c, 81, "#ffd786a6", 0.45);
  for (let i = 0; i < 120; i++) {
    c.fillStyle = i % 5 ? "#ffd99978" : "#ffdb98";
    c.fillRect(0, 75, 0.52, i % 5 ? 2 : 4);
    c.rotate(tau / 120);
  }
  spark(c, -63, -32, 4, true);
  spark(c, 62, 33, 3, false);
  return c.canvas;
}

function bloom(
  c: Ctx,
  balance: number[],
  time: number,
  active: number,
  turn: number,
) {
  const random = randomSequence(72);
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let j = 0; j < 5; j++) {
    const count = balance[j],
      strength = 0.32 + 0.58 * min(1, count / 3);
    c.save();
    c.rotate((j * tau) / 5 - PI / 2 + turn);
    const top = 135 + min(4, count) * 13 + sin(time + j) * 3;
    for (let s = 0; s < 62; s++) {
      const f = s / 62;
      c.beginPath();
      for (let i = 0; i <= 100; i++) {
        const a = (i * tau) / 100;
        const x = 48 + (top - 48) * (0.5 - 0.5 * cos(a)) * (0.75 + 0.25 * f);
        const y =
          sin(a) *
            (1 - cos(a)) *
            (41 + 8 * sin(f * 8 + time)) *
            (0.24 + 0.76 * f) +
          19 * sin(a * 0.5) * sin(a * 0.5 + f * 2 + time * 0.6);
        c.lineTo(x, y);
        if (i % 2 === 0) {
          c.fillStyle = petals[j];
          c.globalAlpha = random() ** 3 * strength;
          const k = 0.35 + random() ** 4 * 1.4;
          c.fillRect(x + random() * 8 - 4, y + random() * 8 - 4, k, k);
        }
      }
      c.strokeStyle = petals[j];
      c.globalAlpha = (j === active ? 0.68 : 0.34) * (0.3 + 0.7 * f) * strength;
      c.lineWidth = 0.7;
      c.stroke();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    c.translate(181, 0);
    c.rotate(PI / 2 - (j * tau) / 5 - turn);
    disc(c, 0, 0, 17, "#051122");
    ring(c, 17, petals[j], 1);
    c.fillStyle = "#fff9dc";
    c.font = `17px ${fonts}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("木火土金水"[j], 0, 1);
    c.restore();
  }
  c.restore();
}

// Preserve the exact longitude of clustered bodies by separating their radii.
function lanes(data: OrbitData) {
  const used: number[] = [];
  data.planets.forEach((p, i) => {
    const taken = new Set<number>();
    data.planets.slice(0, i).forEach((q, k) => {
      const diff = abs(p.longitude - q.longitude);
      if (min(diff, 360 - diff) < 15) taken.add(used[k]);
    });
    let lane = 0;
    while (taken.has(lane)) lane++;
    used.push(lane);
  });
  return used;
}
export type FrameState = {
  scene: number;
  planet: number;
  stem: string;
  element: number;
  paused: boolean;
};
export function createInstrument(
  canvas: HTMLCanvasElement,
  data: OrbitData,
  initial: FrameState,
  select: (index: number) => void,
  pluck: (index: number) => void,
  miniature = false,
) {
  const screen = canvas.getContext("2d", { alpha: false })!;
  const haze = surface(260, 260),
    blend = surface(800, 800);
  const dial = astrolabe(),
    core = coreTexture(),
    tracks = lanes(data);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0,
    h = 0,
    cx = 0,
    cy = 0,
    r = 0,
    ratio = 1,
    bg: HTMLCanvasElement;
  let state = initial,
    raf = 0,
    visible = true,
    destroyed = false;
  let time = 0,
    spin = 0,
    velocity = 0,
    tilt = 0,
    tiltTarget = 0,
    charge = 0,
    pressed = false;
  let last = 0,
    lastScene = state.scene,
    transition = 1,
    alertTime = 3,
    pulse = 2,
    px = 0,
    py = 0;
  let touch: number | null = null,
    startX = 0,
    startY = 0,
    moved = false,
    angle = 0;
  let hover = -1;
  let knots: { x: number; y: number }[] = [];
  const lathe = randomSequence(236);
  const stars = Array.from({ length: miniature ? 380 : 1520 }, () => [
    lathe() * tau,
    lathe(),
    lathe(),
    lathe(),
  ]);
  const alpha = () => PI + data.ascendant * rad + spin;
  function size() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const narrow = !miniature && w < 900 && h > 540;
    ratio = min(
      devicePixelRatio || 1,
      miniature ? 1.5 : 2,
      Math.sqrt(3200000 / (w * h)),
    );
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    cx = w / 2;
    cy = miniature
      ? h * 0.5
      : narrow
        ? h <= 690
          ? (h - 168) * 0.5
          : (h - 175) * 0.5
        : h * 0.447;
    r = miniature
      ? min(w * 0.44, h * 0.435)
      : narrow
        ? min(w * 0.418, (h - 336) * 0.448 + (h <= 690 ? 26 : 0))
        : min((w - 400) * 0.45, h * 0.345);
    if (!narrow && w < 900 && !miniature) r = min(w * 0.252, h * 0.32);
    r = max(62, r);
    bg = sky(w, h, cx, cy, r, ratio);
    frame(0);
  }

  function renderScene(
    c: Ctx,
    mode: number,
    opacity: number,
    direction: number,
  ) {
    if (opacity < 0.001) return;
    c.save();
    const zoom = (1 + (1 - opacity) * direction * 0.45) * (1 - 0.08 * charge);
    c.scale(zoom, zoom);
    c.rotate((1 - opacity) * direction * 0.92);
    // Composite fading is handled on the intermediate layer during scene cuts.
    if (mode === 0) {
      for (let i = 0; i < 2; i++) {
        c.save();
        c.rotate(spin + time * 0.101 - 0.33 + i * PI + charge * 0.45);
        c.globalCompositeOperation = "lighter";
        for (let k = 0; k < 13; k++) {
          const a = -k * 0.17,
            d = 150 + k * 2;
          glow(
            c,
            cos(a) * d,
            sin(a) * d,
            66,
            i ? "0,116,222" : "222,95,16",
            0.19,
          );
        }
        swim(c, time, !!i, charge);
        c.restore();
      }
    } else if (mode === 1) {
      c.save();
      c.rotate(alpha());
      for (let j = 0; j < 4; j++) ring(c, 184 - j * 29, "#8dcfef62", 0.68);
      c.globalCompositeOperation = "lighter";
      for (let j = 0; j < 12; j++) {
        c.beginPath();
        c.moveTo(65, 0);
        c.lineTo(205, 0);
        c.strokeStyle = "#daba8b52";
        c.lineWidth = 0.7;
        c.stroke();
        c.rotate(tau / 12);
      }
      c.restore();
      for (let i = 0; i < data.planets.length; i++) {
        const p = data.planets[i];
        const a = alpha() - p.longitude * rad;
        const v = 184 - 29 * (tracks[i] % 4);
        c.save();
        c.rotate(a);
        c.strokeStyle = i === state.planet ? "#ffca79" : "#9cccf08f";
        c.lineWidth = i === state.planet ? 1.3 : 0.65;
        c.beginPath();
        c.moveTo(69, 0);
        c.lineTo(205, 0);
        c.stroke();
        c.translate(v, 0);
        c.rotate(-a);
        c.globalCompositeOperation = "lighter";
        glow(
          c,
          0,
          0,
          39,
          i === state.planet ? "255,167,43" : "30,149,234",
          0.46,
        );
        c.globalCompositeOperation = "source-over";
        const fill = c.createRadialGradient(-4, -5, 0, 0, 0, 13);
        fill.addColorStop(0, "#f9efe1");
        fill.addColorStop(0.26, bodies[i]);
        fill.addColorStop(0.9, "#0d192a");
        fill.addColorStop(1, bodies[i]);
        c.fillStyle = fill;
        c.beginPath();
        c.arc(0, 0, 13, 0, tau);
        c.fill();
        if (i === 6) {
          c.beginPath();
          c.ellipse(0, 0, 20, 4, -0.27, 0, PI);
          c.strokeStyle = "#ffe4b1";
          c.lineWidth = 1.8;
          c.stroke();
        }
        if (i === hover) ring(c, 23, "#c9efff", 1.6);
        if (i === state.planet) ring(c, 18 + sin(time * 2), "#ffdb8b", 1.3);
        c.font = `16px ${symbols}`;
        c.fillStyle = "white";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.shadowColor = "#000";
        c.shadowBlur = 4;
        c.fillText(glyphs[i] + "\ufe0e", 0, 1);
        c.restore();
      }
    } else bloom(c, data.balance, time, state.element, spin);
    c.restore();
  }
  // Both outputs are drawn directly at their target resolution. No DOM capture:
  // neither a form, reading, account name nor a date can enter the PNG.
  function draw(
    c = screen,
    background = bg,
    originX = cx * ratio,
    originY = cy * ratio,
    radius = r * ratio,
  ) {
    if (!background) return;
    const exporting = c !== screen;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(background, 0, 0, c.canvas.width, c.canvas.height);
    const scale = radius / 250;
    c.setTransform(scale, 0, 0, scale, originX, originY);
    c.save();
    c.globalCompositeOperation = "lighter";
    // Helical trails, drifting in the foreground and across the far plane.
    for (let k = 0; k < 26; k++) {
      const f = k / 26;
      c.beginPath();
      const a = -0.26 + 0.12 * sin(time * 0.24 + f * 3);
      c.ellipse(0, 0, 282 + f * 169, 66 + f * 57, a, 0, tau);
      c.strokeStyle = k % 2 === 0 ? "#3694bc" : "#ffb365";
      c.lineWidth = 0.48;
      c.globalAlpha = 0.16 * f;
      c.stroke();
    }
    for (let i = 0; i < stars.length; i++) {
      const [a, s, d, b] = stars[i];
      const u = a + time * (0.04 + 0.06 * d) + spin;
      const v = (s ** 1.8 * 246 + 217) * (1 - charge * 0.6);
      const x = v * cos(u),
        y = v * sin(u) * (0.86 + 0.24 * d);
      c.globalAlpha =
        (0.45 + 0.42 * sin(a * 7 + time * (1 + b))) * (1 - s * 0.74);
      if (i % 78 === 0) spark(c, x, y, 1 + 2 * d, x > 0);
      else disc(c, x, y, 0.4 + 1.12 * b ** 5, x > 0 ? "#ffbd75" : "#98eaff");
    }
    c.restore();
    c.save();
    c.transform(1, tilt * 0.09, 0, cos(tilt * 0.48), 0, 0);
    c.save();
    c.rotate(alpha());
    c.drawImage(dial, -280, -280, 560, 560);
    c.restore();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `16px ${symbols}`;
    for (let j = 0; j < 12; j++) {
      const a = alpha() - ((j + 0.5) * tau) / 12;
      c.fillStyle = "#f2d6a7";
      c.fillText(signs[j] + "\ufe0e", 219 * cos(a), 219 * sin(a) + 1);
    }
    const f = exporting ? 1 : smooth(transition);
    if (f < 1) {
      for (const [mode, amount, direction] of [
        [lastScene, 1 - f, -1],
        [state.scene, f, 1],
      ]) {
        blend.setTransform(1, 0, 0, 1, 400, 400);
        blend.clearRect(-400, -400, 800, 800);
        renderScene(blend, mode, amount, direction);
        c.globalAlpha = amount;
        c.drawImage(blend.canvas, -400, -400);
      }
      c.globalAlpha = 1;
    } else renderScene(c, state.scene, 1, 1);
    c.save();
    c.globalCompositeOperation = "lighter";
    const positions = data.planets.map((p, i) => {
      const a = alpha() - rad * p.longitude;
      const x = 251 * cos(a),
        y = 251 * sin(a);
      const primary = i === state.planet;
      spark(
        c,
        x,
        y,
        primary ? 5 + 1.3 * sin(time * 3) : 1.7,
        primary || i % 2 === 0,
      );
      if (primary) {
        c.save();
        c.translate(x, y);
        ring(c, 9, "#ffe3a7", 1);
        ring(c, 13, "#ffd58692");
        c.restore();
        if (!exporting && alertTime < 1.1) {
          const v = clamp(alertTime * 1.2);
          c.save();
          c.rotate(a);
          c.globalAlpha =
            alertTime < 1.1 ? 1 - clamp((alertTime - 0.72) / 0.38) : 0;
          c.beginPath();
          c.moveTo(72, 0);
          c.lineTo(72 + v * 179, 0);
          c.strokeStyle = "#ffc269";
          c.lineWidth = 1.5;
          c.stroke();
          spark(c, 72 + 179 * v, 0, 4, true);
          c.restore();
        }
      }
      const d = state.scene === 1 ? 184 - 29 * (tracks[i] % 4) : 251;
      return { x: d * cos(a), y: d * sin(a) };
    });
    if (!exporting) knots = positions;
    c.restore();
    c.restore();
    // Central cabochon, held upright even when the instrument turns.
    c.save();
    const mag =
      1 + charge * 0.17 + 0.04 * Math.exp(-alertTime * 2) * sin(alertTime * 15);
    c.scale(mag, mag);
    c.drawImage(core, -113, -113, 226, 226);
    c.fillStyle = "#ffdf9c";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `52px ${fonts}`;
    c.shadowBlur = 17;
    c.shadowColor = "#ef9f4775";
    c.fillText(state.stem, 0, -3);
    c.fillStyle = "#dfc9a0";
    c.font = "11px Georgia";
    c.fillText("✧", 0, -42);
    c.fillText("─  ✦  ─", 0, 38);
    c.restore();
    // Downsample the lit portions for soft optical diffusion.
    const diameter = scale * 620;
    haze.clearRect(0, 0, 260, 260);
    haze.drawImage(
      c.canvas,
      originX - diameter / 2,
      originY - diameter / 2,
      diameter,
      diameter,
      0,
      0,
      260,
      260,
    );
    c.save();
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = 0.25;
    if ("filter" in c) c.filter = "blur(6px)";
    c.drawImage(haze.canvas, -310, -310, 620, 620);
    c.restore();
    if (!exporting && (pulse < 1 || pressed)) {
      c.save();
      c.globalCompositeOperation = "lighter";
      const f = 1 - (1 - min(1, pulse)) ** 3;
      const m = pressed ? 1 : 1 - pulse;
      for (let j = 0; j < 300; j++) {
        const [a, s, d, b] = stars[j];
        const distance = pressed
          ? (1 - charge) * s * 190 + 8
          : f * (95 + s * 240);
        const angle = a + time * (1 + d) + f * 1.3;
        c.globalAlpha = clamp((0.5 + 0.5 * b) * m);
        const x = px + cos(angle) * distance,
          y = py + sin(angle) * distance;
        if (j % 15 === 0) spark(c, x, y, 2 + d, j % 2 === 0);
        else disc(c, x, y, 1.7 * d + 0.43, j % 2 ? "#c9faff" : "#ffdfa1");
      }
      c.restore();
    }
  }
  function frame(now: number) {
    cancelAnimationFrame(raf);
    if (destroyed || !visible || document.hidden) return;
    // Allow direct manipulation at display speed. Limit ambient motion on
    // phones and high-refresh displays, especially while reading the labels.
    if (
      now &&
      last &&
      !pressed &&
      transition === 1 &&
      pulse >= 1 &&
      now - last < (w < 900 ? 31 : 15)
    ) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const dt = now && last ? min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (!state.paused && !reduced.matches) time += dt;
    if (!pressed) {
      spin += velocity * dt;
      velocity *= Math.exp(-dt * 4.2);
    }
    charge += ((pressed && !moved ? 1 : 0) - charge) * (1 - Math.exp(-dt * 5));
    tilt += (tiltTarget - tilt) * (1 - Math.exp(-dt * 7));
    transition = min(1, transition + dt * 1.45);
    alertTime += dt;
    pulse += dt * 0.82;
    draw();
    if (
      (!state.paused && !reduced.matches && !miniature) ||
      transition < 1 ||
      alertTime < 1.2 ||
      pulse < 1 ||
      pressed ||
      charge > 0.002 ||
      abs(velocity) > 0.004 ||
      abs(tiltTarget - tilt) > 0.002
    )
      raf = requestAnimationFrame(frame);
  }
  function point(e: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    return [
      ((e.clientX - bounds.left - cx) * 250) / r,
      ((e.clientY - bounds.top - cy) * 250) / r,
    ];
  }
  function hit(x: number, y: number) {
    if (state.scene !== 1 || !knots.length) return -1;
    const nearest = knots.map((p) => Math.hypot(p.x - x, p.y - y));
    const d = min(...nearest);
    return d < max(21, 4900 / r) ? nearest.indexOf(d) : -1;
  }
  function highlight(i: number) {
    if (i === hover) return;
    hover = i;
    canvas.style.cursor = i === -1 ? "" : "pointer";
    if (state.paused || reduced.matches) frame(0);
  }
  function leave() {
    highlight(-1);
  }
  function down(e: PointerEvent) {
    leave();
    if (touch !== null || e.button !== 0) return;
    touch = e.pointerId;
    canvas.setPointerCapture(touch);
    [startX, startY] = [px, py] = point(e);
    angle = Math.atan2(py, px);
    velocity = 0;
    moved = false;
    pressed = true;
    frame(0);
  }
  function move(e: PointerEvent) {
    if (touch === null && e.pointerType === "mouse" && state.scene === 1) {
      const [x, y] = point(e);
      highlight(hit(x, y));
    }
    if (touch !== e.pointerId) return;
    const [x, y] = point(e);
    const a = Math.atan2(y, x);
    if (Math.hypot(startX - x, startY - y) > 7) moved = true;
    if (moved) {
      const change =
        Math.hypot(x, y) < 52
          ? (x - px) * 0.008
          : Math.atan2(sin(a - angle), cos(a - angle));
      spin += change;
      velocity = reduced.matches
        ? 0
        : max(-3, min(3, 0.66 * velocity + change * 12));
      tiltTarget = max(-1, min(1, (y - startY) * 0.0035));
      angle = a;
      px = x;
      py = y;
    }
  }
  function up(e: PointerEvent) {
    if (touch !== e.pointerId) return;
    touch = null;
    pressed = false;
    tiltTarget = 0;
    if (!moved && e.type === "pointerup") {
      const index = hit(px, py);
      if (index !== -1) select(index);
      else pluck(Math.floor(abs(px + py) / 47) % 5);
      if (!reduced.matches) pulse = 0;
    }
    frame(0);
  }
  function visibility() {
    frame(0);
  }
  const resize = new ResizeObserver(size);
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    frame(0);
  });
  resize.observe(canvas);
  watch.observe(canvas);
  if (!miniature) {
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("lostpointercapture", up);
    document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", visibility);
  }
  return {
    async wallpaper(format: "phone" | "square") {
      const phone = format === "phone";
      const width = phone ? 1200 : 1600;
      const height = phone ? 2600 : 1600;
      const art = surface(width, height);
      // Leave the upper part of a lock screen free for the clock.
      const x = width / 2,
        y = height * (phone ? 0.544 : 0.5);
      const radius = width * (phone ? 0.424 : 0.404);
      const background = sky(
        width / 2,
        height / 2,
        x / 2,
        y / 2,
        radius / 2,
        2,
      );
      try {
        draw(art, background, x, y, radius);
        art.resetTransform();
        return await new Promise<Blob>((resolve, reject) => {
          art.canvas.toBlob(
            (value) =>
              value ? resolve(value) : reject(new Error("PNG_UNAVAILABLE")),
            "image/png",
          );
        });
      } finally {
        background.width = art.canvas.width = 0;
      }
    },
    update(next: FrameState) {
      if (next.scene !== state.scene) {
        leave();
        lastScene = state.scene;
        transition = reduced.matches ? 1 : 0;
      }
      if (next.planet !== state.planet || next.stem !== state.stem)
        alertTime = reduced.matches ? 3 : 0;
      state = next;
      frame(0);
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      watch.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("lostpointercapture", up);
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", visibility);
    },
  };
}
