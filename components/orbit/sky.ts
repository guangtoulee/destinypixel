type Ctx = CanvasRenderingContext2D;
export const tau = 2 * Math.PI;
const { sin, cos, floor, exp } = Math;
export function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function glow(
  c: Ctx,
  x: number,
  y: number,
  radius: number,
  rgb: string,
  strength: number,
) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(${rgb},${strength})`);
  g.addColorStop(0.22, `rgba(${rgb},${strength * 0.46})`);
  g.addColorStop(0.6, `rgba(${rgb},${strength * 0.11})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}
export function spark(c: Ctx, x: number, y: number, r: number, hot: boolean) {
  const color = hot ? "255,172,81" : "94,209,255";
  glow(c, x, y, r * 7, color, 0.49);
  glow(c, x, y, r * 2.5, color, 0.89);
  c.fillStyle = hot ? "#fff1ce" : "#dcfcff";
  c.beginPath();
  for (let j = 0; j < 8; j++) {
    const rad = r * (j % 2 ? 0.26 : j % 4 ? 2.65 : 1.9);
    c.lineTo(x + cos((j * tau) / 8) * rad, y + sin((j * tau) / 8) * rad);
  }
  c.fill();
}
export function disc(c: Ctx, x: number, y: number, r: number, ink: string) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = ink;
  c.fill();
}
export function ring(
  c: Ctx,
  radius: number,
  ink: string,
  width = 0.65,
  start = 0,
  end = tau,
) {
  c.beginPath();
  c.arc(0, 0, radius, start, end);
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.stroke();
}
export function surface(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h);
  return canvas.getContext("2d")!;
}

// Domain-warped value noise gives the two streams a soft, dusty outer edge.
// Rasterized only on resize. All coordinates are relative to the instrument.
function clouds(w: number, h: number, cx: number, cy: number, unit: number) {
  const random = randomSequence(309);
  const table = Float32Array.from({ length: 256 * 256 }, () => random() - 0.5);
  const value = (x: number, y: number) => table[(x & 255) + ((y & 255) << 8)];
  const smooth = (v: number) => v * v * (3 - 2 * v);
  function noise(x: number, y: number) {
    const i = floor(x),
      j = floor(y),
      u = smooth(x - i),
      v = smooth(y - j);
    return (
      (value(i, j) * (1 - u) + value(i + 1, j) * u) * (1 - v) +
      (value(i, j + 1) * (1 - u) + value(i + 1, j + 1) * u) * v
    );
  }
  function field(x: number, y: number) {
    let n = 0,
      a = 1;
    for (let i = 0; i < 7; i++) {
      n += a * noise(x, y);
      const tx = x * 1.72 + y * 1.18;
      y = y * 1.72 - x * 1.18 + 17.2;
      x = tx + 6.02;
      a *= 0.58;
    }
    return n;
  }
  const scale = Math.min(0.78, 940 / w);
  const dst = surface(w * scale, h * scale);
  const image = dst.createImageData(dst.canvas.width, dst.canvas.height);
  for (let j = 0, p = 0; j < image.height; j++) {
    for (let i = 0; i < image.width; i++, p += 4) {
      const x = (i / scale - cx) / unit,
        y = (j / scale - cy) / unit;
      const d = Math.sqrt(x * x + y * y);
      const arc = y + 0.32 * x - 0.21 * sin(x * 2.6);
      const dust = field(2.5 * x, 3.6 * arc);
      const n = field(x * 3.1 + dust * 1.4, arc * 5.4 + dust * 1.6);
      const v = exp(-2.8 * (arc + 0.39 * dust) ** 2 - 0.29 * d * d);
      const wisp = v * (0.13 + Math.pow(Math.abs(n + 0.5 * dust + 0.34), 1.8));
      const f = 0.5 + 0.5 * Math.tanh(2.9 * x - 2 * y + 0.7 * dust);
      const halo = exp(-3.3 * (d - 0.64) ** 2);
      const grain = random() * 3.8;
      image.data[p] = 2 + grain + wisp * (6 + 93 * f) + halo * (4 + 13 * f);
      image.data[p + 1] =
        6 + grain + wisp * (63 - 18 * f) + halo * (17 - 6 * f);
      image.data[p + 2] =
        14 + grain + wisp * (93 - 81 * f) + halo * (33 - 26 * f);
      image.data[p + 3] = 255;
    }
  }
  dst.putImageData(image, 0, 0);
  return dst.canvas;
}
export function sky(
  w: number,
  h: number,
  cx: number,
  cy: number,
  r: number,
  ratio: number,
) {
  const c = surface(w * ratio, h * ratio);
  c.scale(ratio, ratio);
  c.drawImage(clouds(w, h, cx, cy, r), 0, 0, w, h);
  const rand = randomSequence(393);
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < (w * h) / 300; i++) {
    const x = rand() * w,
      y = rand() * h;
    const size = 0.21 + rand() ** 7 * 0.79;
    const hot = rand() > 0.55;
    c.globalAlpha = 0.15 + rand() ** 2 * 0.7;
    if (rand() < 0.019) spark(c, x, y, size * 2.1 + 0.7, hot);
    else disc(c, x, y, size, hot ? "#ffc886" : "#c4f0ff");
  }
  c.translate(cx, cy);
  c.scale(r / 250, r / 250);
  // A suspended equatorial dust belt, viewed nearly edge-on.
  c.rotate(-0.286);
  for (let j = 0; j < 98; j++) {
    const width = 260 + rand() ** 1.3 * 360,
      height = 57 + rand() * 42;
    c.globalAlpha = 0.032 + 0.1 * rand() ** 4;
    c.beginPath();
    c.ellipse(0, 0, width, height, rand() * 0.09 - 0.045, 0, tau);
    c.strokeStyle = j % 3 ? "#92dfff" : "#f3c589";
    c.lineWidth = rand() * 0.7 + 0.21;
    c.stroke();
  }
  for (let i = 0; i < 17800; i++) {
    const a = rand() * tau,
      s = rand(),
      x = cos(a) * (218 + s * 410);
    const y =
      sin(a) * (54 + s * 39) +
      (rand() + rand() + rand() - 1.5) * (16 + 64 * rand());
    const hot = x + rand() * 190 > 100;
    c.globalAlpha = (0.08 + 0.62 * rand() ** 2) * (1 - s);
    disc(c, x, y, rand() ** 5 * 1.22 + 0.25, hot ? "#ffb15d" : "#73d6ff");
  }
  return c.canvas;
}

export function astrolabe() {
  const c = surface(1260, 1260);
  c.translate(630, 630);
  c.scale(2.25, 2.25);
  ring(c, 251, "#d9af72aa", 0.85);
  ring(c, 248, "#e6d7a965");
  ring(c, 232, "#b2946670");
  ring(c, 207, "#e7c59683");
  ring(c, 204, "#fcd19357");
  for (let i = 0; i < 360; i++) {
    const major = i % 30 === 0,
      long = i % 5 === 0;
    c.fillStyle = major ? "#ffe3a6" : long ? "#f7d29ac9" : "#deb98882";
    c.fillRect(-0.4, -248, major ? 1.2 : 0.7, major ? 42 : long ? 12 : 5);
    if (major) {
      c.save();
      c.translate(0, -251);
      c.rotate(tau / 8);
      c.fillStyle = "#f6d398";
      c.fillRect(-2, -2, 4, 4);
      c.restore();
      ring(c, 255, "#dbb3796a", 0.8, -1.55, -1.074);
    }
    c.rotate(tau / 360);
  }
  return c.canvas;
}
