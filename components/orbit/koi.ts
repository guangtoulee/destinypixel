// Butterfly koi viewed from above. Each cross section rides the moving spine.
// The lateral wave travels from the shoulders to the fork in the tail.
type Ctx = CanvasRenderingContext2D;
type P = [number, number];
type Shade = [string, string, string, string, string];
const amber: Shade = ["#713421", "#eb853c", "#ffc878", "#fff3c5", "#fffaf0"];
const pearl: Shade = ["#124465", "#2598bb", "#72ebfa", "#d8fcff", "#ffffff"];
const { sin, cos, PI, sqrt, pow } = Math;

function curve(
  c: Ctx,
  points: P[],
  ink: string,
  width: number,
  opacity: number,
) {
  c.beginPath();
  c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  c.strokeStyle = ink;
  c.globalAlpha = opacity;
  c.lineWidth = width;
  c.stroke();
}
function bead(c: Ctx, p: P, r: number, color: string, opacity: number) {
  c.globalAlpha = opacity;
  c.fillStyle = color;
  c.beginPath();
  c.arc(...p, r, 0, 2 * PI);
  c.fill();
}
const positions = [
  0, 0.014, 0.048, 0.09, 0.152, 0.22, 0.32, 0.42, 0.52, 0.64, 0.78, 0.88, 0.96,
  1.04,
];
const widths = [0, 9.5, 17, 22, 26, 29, 31, 29, 25, 19, 12, 8.5, 7.2, 0];
function breadth(u: number) {
  let i = 1;
  while (i < positions.length - 1 && positions[i] < u) i++;
  const k = (u - positions[i - 1]) / (positions[i] - positions[i - 1]);
  return widths[i - 1] * (1 - k) + k * widths[i];
}

export function swim(c: Ctx, t: number, cool: boolean, charge: number) {
  const colors = cool ? pearl : amber;
  const phase = 2.25 * t + (cool ? 2.7 : 0);
  const squash = 1 - charge * 0.15;
  // Sample the centreline once, including depth and the bank of each section.
  const spine: number[][] = [];
  for (let i = -8; i <= 240; i++) {
    const u = i / 120;
    const turn = -u * (1.82 - 0.105 * u);
    const wave = sin(phase - u * 6.5);
    const z = 12 * cos(turn * 2 + phase * 0.47) + 18 * u * wave;
    const r =
      (142 + 21 * u + (4 + 6 * u * u) * wave + 14 * sin(u * 4.6 - 0.5)) *
      squash;
    spine[i + 8] = [r * cos(turn), r * sin(turn), z, 0.37 * wave];
  }
  function at(u: number, v: number, h = 0): P {
    const s = u * 120 + 8,
      i = Math.floor(s),
      f = s - i;
    const p = spine[i],
      q = spine[i + 1];
    const vx = q[0] - p[0],
      vy = q[1] - p[1],
      roll = p[3];
    const d = (v * cos(roll) + h * sin(roll)) / sqrt(vx * vx + vy * vy);
    const project = 940 / (940 - p[2] - h * cos(roll) + v * sin(roll));
    return [
      (p[0] + f * vx - vy * d) * project,
      (p[1] + f * vy + vx * d) * project,
    ];
  }
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  function ribbon(
    start: number,
    length: number,
    width: number,
    side: number,
    tail: boolean,
    count: number,
  ) {
    let previous: P[] = [];
    for (let j = 0; j <= count; j++) {
      const v = j / count;
      const lengthAt =
        length *
        (tail ? 0.57 + 0.36 * v + 0.12 * sin(PI * v) : 1 - 0.47 * v * v);
      const line: P[] = [];
      for (let k = 0; k <= 24; k++) {
        const f = k / 24,
          u = start + lengthAt * f;
        const bell = sin(PI * f);
        const opening = tail
          ? (0.06 + 0.94 * v) * sin(f * 2.74) + 0.39 * v * f
          : sqrt(f) * (0.36 + 0.64 * v) * (1 + 0.16 * bell);
        const ripple = 0.11 * sin(phase - f * 6 + v * 3) * f;
        const edge =
          (tail ? v * 6 : 0.81 * breadth(start)) * (1 - f) +
          width * (opening + ripple);
        const lift = 11 * sin(phase - 5 * f + v) * f + 5 * sin(PI * v);
        line.push(at(u, side * edge, lift));
      }
      if (j) {
        c.beginPath();
        c.moveTo(...line[0]);
        for (const p of line) c.lineTo(...p);
        for (let k = previous.length - 1; k >= 0; k--) c.lineTo(...previous[k]);
        c.closePath();
        c.fillStyle = colors[j % 7 < 3 ? 1 : 2];
        c.globalAlpha = 0.12 + 0.2 * sin(PI * v);
        c.fill();
      }
      const rim = j === count || j === 0;
      curve(
        c,
        line,
        colors[rim ? 3 : j % 5 ? 2 : 4],
        rim ? 1.05 : 0.48,
        rim ? 0.95 : 0.42 + 0.23 * sin(24 * v + phase),
      );
      if (j % 4 === 0)
        bead(c, line[22 - (j % 8)], 0.8 + 0.5 * sin(j), colors[4], 0.95);
      previous = line;
    }
  }
  c.globalCompositeOperation = "lighter";
  for (const side of [-1, 1]) {
    ribbon(0.905, 0.8, 47, side, true, 25);
    ribbon(0.6, 0.34, 39, side, false, 10);
    ribbon(0.214, 0.463, 62, side, false, 19);
    // Long, fine streamers spill past the caudal fin.
    for (let j = 0; j < 9; j++) {
      const strand: P[] = [];
      for (let k = 0; k <= 44; k++) {
        const f = k / 44,
          u = 0.9 + f * (0.92 - j * 0.039);
        strand.push(
          at(
            u,
            side *
              ((47 - j * 3) * sin(f * 3.4) +
                20 * f +
                10 * sin(phase - f * 7 + j * 0.23) * f),
          ),
        );
      }
      curve(
        c,
        strand,
        colors[2 + (j % 2)],
        0.4 + 0.3 * (j % 3 === 0 ? 1 : 0),
        0.54,
      );
    }
  }
  c.globalCompositeOperation = "source-over";
  const surface = (u: number, x: number) =>
    at(u, x * breadth(u), 0.58 * breadth(u) * sqrt(Math.max(0, 1 - x * x)));
  // Longitudinal pigment bands shade the rounded back and light the flanks.
  for (let j = -25; j < 25; j++) {
    const v = j / 25;
    c.beginPath();
    for (let k = 0; k <= 65; k++) c.lineTo(...surface(0.016 * k, v));
    for (let k = 65; k >= 0; k--) c.lineTo(...surface(0.016 * k, v + 0.04));
    c.closePath();
    const light =
      0.18 +
      0.68 * pow(Math.abs(v), 2) +
      0.32 * Math.exp(-((v + 0.23) ** 2) * 7);
    c.globalAlpha = 0.88;
    c.fillStyle = cool
      ? `rgb(${12 + light * 42} ${26 + light * 119} ${48 + light * 162})`
      : `rgb(${67 + light * 175} ${23 + light * 90} ${16 + light * 32})`;
    c.strokeStyle = c.fillStyle;
    c.lineWidth = 0.83;
    c.stroke();
    c.fill();
  }
  c.globalCompositeOperation = "lighter";
  for (const side of [-1, 1]) {
    for (let edge = 0; edge < 3; edge++) {
      const outline = Array.from({ length: 75 }, (_, k) =>
        surface(k * 0.014, side * (1 - edge * 0.05)),
      );
      curve(c, outline, colors[edge ? 2 : 3], edge ? 0.75 : 1.2, 0.8);
    }
  }
  // Overlapping scales, foreshortened towards the belly.
  for (let i = 0; i < 25; i++) {
    const u = 0.225 + i * 0.031;
    for (let j = -6; j <= 6; j++) {
      const a = (j + (i % 2 ? 0.25 : -0.25)) * 0.221;
      const v = sin(a);
      const shimmer = pow(0.5 + 0.5 * cos(i * 0.79 + j * 0.76 + phase), 3);
      const line = Array.from({ length: 7 }, (_, k) =>
        surface(
          u + 0.033 * sin((PI * k) / 6),
          sin(a - 0.148 * cos((PI * k) / 6)),
        ),
      );
      const brightness =
        0.21 +
        0.44 * shimmer +
        0.16 * sin(i * 23 + j * 43) +
        0.18 * Math.abs(v);
      curve(c, line, colors[2], 2.7, brightness * 0.24);
      curve(c, line, colors[3], 0.71, brightness);
      if ((i * 7 + j * 17) % 4 === 0)
        bead(c, line[4], 0.5 + 1.18 * shimmer, colors[3], 0.95);
    }
  }
  for (let j = 0; j < 12; j++) {
    const line = Array.from({ length: 42 }, (_, k) => {
      const u = 0.22 + (k / 41) * (0.72 - j * 0.012);
      return surface(u, 0.18 * sin(6 * u - phase) + 0.022 * (j - 6));
    });
    curve(c, line, colors[j % 3 ? 2 : 4], 0.59, 0.27);
  }
  for (const side of [-1, 1]) {
    const cheek = Array.from({ length: 19 }, (_, k) =>
      surface(0.146 + 0.082 * sin((k / 18) * PI * 0.75), side * (1 - k / 18)),
    );
    curve(c, cheek, colors[1], 5, 0.5);
    curve(c, cheek, colors[3], 1.35, 0.93);
    const barb = Array.from({ length: 22 }, (_, k) => {
      const f = k / 21;
      return at(
        0.025 - 0.2 * f + 0.34 * f * f,
        side * (7 + 30 * f + 3 * sin(phase + 4 * f) * f),
      );
    });
    curve(c, barb, colors[3], 0.8, 0.9);
    for (let k = 1; k < 30; k++) {
      bead(
        c,
        surface(0.016 + (0.185 * k) / 30, side * (0.45 + 0.33 * cos(k * 115))),
        0.48 + 0.4 * sin(k),
        colors[3],
        0.82,
      );
    }
    const eye = surface(0.085, side * 0.82);
    bead(c, eye, 5, colors[2], 0.43);
    bead(c, eye, 3.2, colors[3], 0.97);
    c.globalCompositeOperation = "source-over";
    bead(c, eye, 2.14, "#122431", 1);
    bead(c, [eye[0] - 0.7, eye[1] + 0.85], 1.18, "#ffffff", 1);
    c.globalCompositeOperation = "lighter";
  }
  // Motes of nacre in the flanks and the trailing wake.
  for (let j = 0; j < 550; j++) {
    const u = 0.025 + ((j * 0.61803399 + t * 0.112) % 1) * 1.67;
    const v = sin(j * 478.12) * (0.25 + 0.75 * cos(j * 141.22));
    const p =
      u < 0.94
        ? surface(u, v)
        : at(u, v * 47 * sin((u - 0.94) * 3.3) + 8 * sin(phase - u * 6));
    const flare = pow(0.5 + 0.5 * sin(j * 71.12 + phase * 1.33), 5);
    const radius = 0.35 + 0.94 * flare;
    c.globalAlpha = 0.32 + 0.62 * flare;
    c.fillStyle = colors[j % 2 ? 2 : 4];
    c.fillRect(p[0], p[1], radius * 1.6, radius * 1.6);
    if (j % 41 === 0 && flare > 0.33) {
      c.fillRect(p[0] - 4 * flare, p[1], 9 * flare, 0.65);
      c.fillRect(p[0], p[1] - 5 * flare, 0.72, 12 * flare);
    }
  }
  c.restore();
}
