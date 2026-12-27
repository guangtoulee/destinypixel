/** Paint dry paper in streamed tiles. Keep brush randomness separate from the battle RNG. */
type C = CanvasRenderingContext2D
type R = () => number
type Pigment = string | CanvasGradient
const pi = Math.PI,
  tau = pi * 2
const palette = [
  {
    paper: '#f0ead6',
    haze: '#d9e3d4',
    sky: '#aec8b8',
    wash: '#70968b',
    deep: '#254e4b',
    water: '#8cbbac',
    ink: '#152e30',
    leaf: '#3b7768',
    accent: '#bc4930',
  },
  {
    paper: '#efeee4',
    haze: '#dce6ea',
    sky: '#c5d9de',
    wash: '#7d939f',
    deep: '#354f66',
    water: '#91b6c4',
    ink: '#182c3e',
    leaf: '#536f7b',
    accent: '#a6392c',
  },
  {
    paper: '#f3e2bf',
    haze: '#edcfac',
    sky: '#d59773',
    wash: '#be7959',
    deep: '#814531',
    water: '#e2b378',
    ink: '#3d2928',
    leaf: '#973728',
    accent: '#c33420',
  },
]
type Palette = (typeof palette)[number]
const parchment = '#fffbed'

function random(seed: number): R {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}
function page(w: number, h: number) {
  const sheet = document.createElement('canvas')
  sheet.width = w
  sheet.height = h
  const c = sheet.getContext('2d')!
  c.lineJoin = 'round'
  c.lineCap = 'round'
  return c
}
function wash(c: C, x: number, y: number, w: number, h: number, color: string, opacity: number) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.globalAlpha *= opacity
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
function dot(c: C, x: number, y: number, w: number, h: number, color: Pigment, angle = 0) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, w, h, angle, 0, tau)
  c.fill()
}
function stroke(c: C, col: string, width: number) {
  c.strokeStyle = col
  c.lineWidth = width
  c.stroke()
}
function trail(c: C, x: number, y: number, a: number, b: number, col: string, width: number) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(a, b)
  stroke(c, col, width)
}
// A tapered pressure stroke doubles as bamboo leaves, brush hairs and feathers.
function tip(c: C, x: number, y: number, u: number, v: number, col: string, weight: number, bend = 0) {
  const dx = u - x,
    dy = v - y,
    len = Math.hypot(dx, dy) || 1
  const a = dy / len,
    b = -dx / len
  c.fillStyle = col
  c.beginPath()
  c.moveTo(x, y)
  c.quadraticCurveTo(x + dx * 0.46 + a * (bend + weight), y + dy * 0.46 + b * (bend + weight), u, v)
  c.quadraticCurveTo(x + dx * 0.48 + a * (bend - weight), y + dy * 0.48 + b * (bend - weight), x, y)
  c.fill()
}
function rough(c: C, r: R, x: number, y: number, w: number, h: number, col: Pigment, amount = 0.15) {
  c.beginPath()
  for (let i = 0; i < 25; i++) {
    const a = (tau * i) / 25,
      m = 1 + (r() - 0.5) * amount
    c.lineTo(x + w * m * Math.cos(a), y + h * m * Math.sin(a))
  }
  c.closePath()
  c.fillStyle = col
  c.fill()
}
function paperGrain() {
  const c = page(281, 241),
    r = random(237)
  const img = c.createImageData(c.canvas.width, c.canvas.height)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r() > 0.46 ? 255 : 28
    img.data[i] = v
    img.data[i + 1] = v
    img.data[i + 2] = v * 0.92
    img.data[i + 3] = r() * 21
  }
  c.putImageData(img, 0, 0)
  for (let i = 0; i < 1000; i++) {
    const x = r() * 280,
      y = r() * 240
    trail(c, x, y, x + (r() - 0.46) * 13, y + 5 * r(), r() > 0.5 ? '#fffae94a' : '#442f1114', r() * 0.8)
  }
  for (let i = 0; i < 84; i++) {
    dot(c, r() * 281, r() * 241, 0.7 + r(), r() * 0.8, '#75512d22', 6 * r())
  }
  return c.canvas
}
function coat(c: C, grain: HTMLCanvasElement) {
  c.save()
  c.resetTransform()
  c.fillStyle = c.createPattern(grain, 'repeat')!
  c.fillRect(0, 0, c.canvas.width, c.canvas.height)
  c.restore()
}

function bamboo(c: C, r: R, x: number, y: number, sz: number, ink: string, lean: number) {
  c.save()
  c.translate(x, y)
  c.scale(sz, sz)
  c.rotate(lean)
  let dx = 0
  for (let i = 0; i < 6; i++) {
    const yy = -i * 55,
      xx = dx + (r() - 0.4) * 4,
      w = 6.8 - i * 0.75
    trail(c, dx, yy - 4, xx, yy - 53, ink, w)
    trail(c, dx - 1.4, yy - 7, xx - 1.4, yy - 51, parchment + '64', w * 0.22)
    trail(c, dx - w * 0.55, yy - 1, dx + w * 0.55, yy - 2, ink, w * 0.4)
    if (i >= 2) {
      const sign = r() > 0.52 ? 1 : -1
      for (let j = 0; j < 2; j++) {
        const bx = dx + sign * (34 + r() * 83),
          by = yy - 65 * r()
        c.beginPath()
        c.moveTo(dx, yy)
        c.quadraticCurveTo(dx + sign * 15, yy - 47, bx, by)
        stroke(c, ink, 1.4)
        for (let k = 0; k < 10; k++) {
          const ox = bx + sign * (r() - 0.53) * 50,
            oy = by + r() * 16
          const a = r() * 2.6 - 1.1,
            h = r() * 53 + 20
          trail(c, bx, by, ox, oy, ink, 0.8)
          tip(c, ox, oy, ox + sign * Math.cos(a) * h, oy + h * Math.sin(a), ink, r() * 6 + 1.8, 10 * sign)
        }
      }
    }
    dx = xx
  }
  c.restore()
}
function pine(c: C, r: R, x: number, y: number, sz: number, col: string, snow: boolean) {
  c.save()
  c.translate(x, y)
  c.scale(sz, sz)
  let a = 0,
    b = 0
  for (let i = 0; i < 6; i++) {
    const u = a + (r() - 0.49) * 12,
      v = b - 10 - r() * 5
    trail(c, a, b, u, v, col, 4.6 - 0.62 * i)
    if (i > 0) {
      const side = i % 2 === 0 ? -1 : 1,
        tx = u + side * (41 - i * 5),
        ty = v - 6
      trail(c, u, v, tx, ty, col, 2.6 - i * 0.27)
      for (let j = 0; j < 8; j++) {
        const l = tx + 20 * (r() - 0.5),
          t = ty - r() * 5
        rough(c, r, l, t, 5 + r() * 7, 2 + r() * 4, col, 0.8)
        if (snow) tip(c, l - 5, t - 3, l + 9, t - 3, parchment + 'b5', 3, 2)
      }
    }
    a = u
    b = v
  }
  c.restore()
}
function branch(c: C, r: R, p: Palette, x: number, y: number, sz: number, snow: boolean) {
  c.save()
  c.translate(x, y)
  c.scale(sz, sz)
  function twig(a: number, b: number, angle: number, l: number, d: number) {
    const u = a + Math.cos(angle) * l,
      v = b + Math.sin(angle) * l
    const width = d * d * 0.68 + 1
    trail(c, a, b, u, v, p.ink, width)
    tip(c, a - 2, b - 1, u, v - 1, p.ink, width * 0.9, l * 0.12)
    if (snow && d > 1) tip(c, a, b - width * 0.5, u, v - width * 0.45, parchment, width * 0.5, l * 0.1)
    if (d > 0) {
      twig(u, v, angle + (r() - 0.56) * 0.88, l * 0.82, d - 1)
      twig(u, v, angle + (r() > 0.5 ? 0.84 : -0.84), l * 0.72, d - 1)
    } else {
      for (let i = 0; i < 16; i++) {
        const xx = u + (r() - 0.5) * 64,
          yy = v + (r() - 0.5) * 38
        const color = r() > 0.5 ? p.accent + 'c6' : r() > 0.54 ? '#df673ed6' : '#962722a8'
        if (snow) {
          dot(c, xx, yy, r() * 3 + 0.7, r() * 3 + 1, color)
          dot(c, xx + 0.4, yy - 0.6, 0.95, 0.95, '#ffcb83')
        } else tip(c, xx, yy, xx + 7 - r() * 17, yy + 4 + r() * 10, color, 3 + r() * 4, 3)
      }
    }
  }
  twig(0, 0, pi * 1.13, 67, 5)
  c.restore()
}
function pagoda(c: C, r: R, x: number, y: number, sz: number, p: Palette) {
  c.save()
  c.translate(x, y)
  c.scale(sz, sz)
  const col = p.ink
  let h = 0
  for (let i = 0; i < 5; i++) {
    const w = 25 - i * 3
    c.fillStyle = col
    c.fillRect(-w * 0.65, h - 18, w * 1.3, 20)
    for (let j = -2; j <= 2; j++) {
      const dx = j * w * 0.23
      c.fillStyle = j === 0 ? '#ffc271' : r() > 0.7 ? '#fac891' : '#846047'
      c.fillRect(dx - 1.5, h - 13, 3, 9)
    }
    trail(c, -w * 0.91, h - 6, w * 0.91, h - 6, col, 1)
    trail(c, -w * 0.91, h, w * 0.91, h, col, 2)
    for (let j = -3; j <= 3; j++) trail(c, w * 0.3 * j, h, w * 0.3 * j, h - 7, col, 0.9)
    h -= 17
    c.beginPath()
    c.moveTo(-w * 1.55, h - 6)
    c.quadraticCurveTo(-w * 0.85, h - 1, 0, h - 16)
    c.quadraticCurveTo(w * 0.85, h - 1, w * 1.55, h - 6)
    c.lineTo(w, h + 1)
    c.lineTo(-w, h + 1)
    c.closePath()
    c.fillStyle = col
    c.fill()
    tip(c, -w * 1.6, h - 6, 0, h - 15, '#c98c59', 2, -5)
    h -= 9
  }
  trail(c, 0, h, 0, h - 31, col, 1.6)
  for (let i = 0; i < 4; i++) dot(c, 0, h - 9 - i * 4, 3 - i * 0.5, 2, col)
  c.restore()
}
// Displaced midpoints give each rock its own broken contour.
function edge(a: number[], b: number[], r: R, path: number[][], scale: number, depth: number) {
  if (depth <= 0) {
    path.push(b)
    return
  }
  const m = [(a[0] + b[0]) / 2 + scale * (r() - 0.5), (a[1] + b[1]) / 2 + scale * (r() - 0.5)]
  edge(a, m, r, path, scale * 0.6, depth - 1)
  edge(m, b, r, path, scale * 0.6, depth - 1)
}
function cliff(
  c: C,
  r: R,
  x: number,
  y: number,
  w: number,
  h: number,
  p: Palette,
  col: string,
  snow = false,
) {
  const top = [x, y - h],
    sides: number[][] = [[x - w * 0.67, y]]
  edge(sides[0], top, r, sides, w * 0.29, 6)
  edge(top, [x + w * 0.5, y], r, sides, w * 0.27, 6)
  const fade = c.createLinearGradient(0, y - h, 0, y)
  fade.addColorStop(0, col)
  fade.addColorStop(0.5, col + '8e')
  fade.addColorStop(1, col + '00')
  c.beginPath()
  for (const [a, b] of sides) c.lineTo(a, b)
  c.closePath()
  c.fillStyle = fade
  c.fill()
  c.save()
  c.clip()
  for (let i = 0; i < 165; i++) {
    const [u, v] = sides[1 + Math.floor(r() * 126)],
      a = u + (x - u) * r() * 0.55,
      b = v + r() * h * 0.3
    const hue = r() > 0.68 ? p.ink + '26' : parchment + '31'
    tip(c, a, b, a - w * 0.16 * r(), b + h * r() * 0.8, hue, 2 + w * r() * 0.095, w * 0.1 * r())
    if (i % 2) rough(c, r, a, b, w * r() * 0.13, h * r() * 0.07, p.ink + '08', 0.4)
  }
  for (let i = 0; i < 128; i++) {
    const [a, b] = sides[i]
    if (b > y - h * 0.22) continue
    if (snow || r() > 0.54)
      tip(
        c,
        a,
        b,
        a + (r() - 0.4) * 6,
        b + h * r() * 0.1,
        snow ? parchment + 'c9' : p.deep + '75',
        w * 0.028,
        6,
      )
  }
  c.restore()
  for (const [a, b] of sides) {
    if (b < y - h * 0.42 && r() < 0.2) {
      dot(c, a, b, w * r() * 0.03, w * r() * 0.02, col + '7c')
      if (r() < 0.09) pine(c, r, a, b, w * 0.00084, col, snow)
    }
  }
}
function boat(c: C, x: number, y: number, k: number, col: string) {
  c.save()
  c.translate(x, y)
  c.scale(k, k)
  tip(c, -64, 0, 48, -1, col, 12, -11)
  c.beginPath()
  c.moveTo(-31, 1)
  c.quadraticCurveTo(-30, -14, -21, -14)
  c.lineTo(6, -14)
  c.quadraticCurveTo(12, -13, 13, 2)
  c.closePath()
  c.fillStyle = col
  c.fill()
  trail(c, -22, -12, -26, 0, parchment, 1.1)
  trail(c, -8, -12, -12, 0, parchment, 0.5)
  trail(c, 2, -12, -1, 0, parchment, 0.5)
  dot(c, 23, -15, 3, 4, col)
  tip(c, 23, -14, 18, 4, col, 9, -2)
  tip(c, 17, -17, 29, -17, col, 5, 5)
  trail(c, 12, -18, 43, 20, col, 1.2)
  for (let i = 0; i < 8; i++)
    tip(c, -41 + Math.sin(i * 11) * 20, 10 + i * 2, 32 + Math.sin(i) * 28, 10 + i * 2, col + '58', 2)
  c.restore()
}
function sky(c: C, r: R, w: number, h: number, p: Palette, map: number, focus: number) {
  const bg = c.createLinearGradient(0, 0, w * 0.26, h)
  bg.addColorStop(0, p.sky)
  bg.addColorStop(0.48, p.paper)
  bg.addColorStop(0.7, p.haze)
  bg.addColorStop(1, p.sky)
  c.fillStyle = bg
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 68; i++)
    wash(c, r() * w, r() * h, r() * w * 0.5 + 1, h * (0.02 + r() * 0.2), parchment, 0.32)
  const sunX = focus - w * (focus <= w * 0.51 ? 0.216 : 0.143),
    sunY = h * 0.21,
    sunR = h * 0.086
  wash(c, sunX, sunY, sunR * 2.2, sunR * 2.2, '#fff0bf', 0.77)
  rough(c, r, sunX, sunY, sunR, sunR, '#cc472c', 0.012)
  for (let i = 0; i < 44; i++)
    tip(
      c,
      sunX - sunR * (r() + 0.25),
      sunY + r() * sunR,
      sunX + sunR * 1.6,
      sunY + r() * 0.09 * sunR + sunR * 0.82,
      parchment + '14',
      r() * 11,
      2,
    )
  const snow = map === 1
  for (let layer = 0; layer < 3; layer++) {
    const y = h * (0.55 + 0.124 * layer)
    const col = [p.sky, p.wash, p.deep][layer]
    for (let j = 0; j < 9; j++) {
      const x = w * j * 0.135 + r() * w * 0.075
      const sz = h * (0.27 + r() * 0.42) * Math.min(1, 0.32 + (Math.abs(x - focus) / w) * 2.6)
      c.save()
      c.globalAlpha = 0.45 + layer * 0.17
      cliff(c, r, x, y, w * (0.17 + r() * 0.16), sz, p, col, snow)
      c.restore()
    }
    for (let i = 0; i < 32; i++)
      wash(c, r() * w, y - h * r() * 0.15, r() * w * 0.72 + 0.1, h * (0.012 + r() * 0.096), parchment, 0.69)
  }
  const px = focus + (w - focus) * 0.66
  cliff(c, r, px, h * 0.77, w * 0.24, h * 0.28, p, p.deep, snow)
  pagoda(c, r, px + 3, h * 0.497, h * 0.00116, p)
  for (let j = 0; j < 7; j++)
    pine(c, r, px - 34 + r() * 82, h * 0.52 + r() * 54, 0.18 + r() * 0.33, p.deep, snow)
  wash(c, focus, h * 0.78, w * 0.55, h * 0.16, p.paper, 0.87)
  for (let i = 0; i < 310; i++) {
    const a = r() * w,
      b = h * (0.71 + 0.29 * r())
    tip(
      c,
      a,
      b,
      a + r() * 116,
      b + r() * 3 - 1,
      r() > 0.5 ? p.deep + '28' : parchment + 'c2',
      0.2 + r() * 2.5,
      2,
    )
  }
  boat(c, focus - w * 0.174, h * 0.758, h * 0.0007, p.ink)
  if (map === 0) {
    for (let i = 0; i < 6; i++)
      bamboo(
        c,
        r,
        w * (0.92 + r() * 0.12),
        h * 1.07,
        h * (0.0012 + r() * 0.0011),
        i > 3 ? p.ink : p.deep + '99',
        (r() - 0.78) * 0.39,
      )
    for (let i = 0; i < 3; i++)
      bamboo(c, r, w * (0.89 + r() * 0.2), -h * 0.29, h * 0.00135, p.ink + 'bd', -2.65 - r() * 0.8)
  } else {
    branch(c, r, p, w * 1.025, h * 0.19, h * 0.00122, snow)
    for (let j = 0; j < 7; j++)
      pine(c, r, w * (0.92 + r() * 0.13), h * 0.96, 0.41 + r() * 1.7, p.ink + 'd6', snow)
  }
  for (let i = 0; i < 4; i++)
    cliff(
      c,
      r,
      w * (0.95 + r() * 0.14),
      h * 1.11,
      w * 0.2,
      h * (0.19 + r() * 0.23),
      p,
      i % 2 ? p.deep : p.ink,
      snow,
    )
}
function stone(c: C, r: R, p: Palette, x: number, y: number, k: number, snow: boolean) {
  const h = k * (0.4 + r() * 0.41)
  dot(c, x, y, k * 1.2, h * 0.32, p.ink + '2e')
  const shape = [
    [x - k, y],
    [x - k * 0.58, y - 0.8 * h],
    [x + k * 0.23, y - h],
    [x + k * 0.87, y - 0.65 * h],
    [x + k, y],
    [x - 0.25 * k, y + h * 0.13],
    [x - k, y],
  ]
  const sides: number[][] = [shape[0]]
  for (let i = 1; i < shape.length; i++) edge(shape[i - 1], shape[i], r, sides, k * 0.12, 2)
  const fade = c.createLinearGradient(0, y - h, 0, y)
  fade.addColorStop(0, p.sky)
  fade.addColorStop(0.54, p.wash)
  fade.addColorStop(1, p.deep)
  c.beginPath()
  for (const [a, b] of sides) c.lineTo(a, b)
  c.fillStyle = fade
  c.fill()
  stroke(c, p.ink + '95', 0.94)
  c.save()
  c.clip()
  for (let i = 0; i < 24; i++) {
    const a = x + k * (r() * 2 - 1),
      b = y - r() * h
    tip(
      c,
      a,
      b,
      a - k * r() * 0.25,
      b + k * (0.1 + r() * 0.65),
      i % 4 ? p.ink + '36' : parchment + '72',
      k * r() * 0.36,
      k * r() * 0.08,
    )
  }
  rough(c, r, x, y - h * 0.91, k, h * 0.22, snow ? '#fffef7' : p.haze + 'be', 0.81)
  for (let j = 0; j < 26; j++)
    dot(
      c,
      x + k * (r() * 2 - 1),
      y - h * r(),
      k * r() * 0.11,
      k * r() * 0.056,
      r() > 0.5 ? p.deep + '74' : p.haze + 'b5',
    )
  c.restore()
}
function rush(c: C, r: R, p: Palette, x: number, y: number, k: number) {
  for (let i = 0; i < 19; i++) {
    const a = x + (r() - 0.43) * 39 * k,
      b = y - r() * k * 4
    const tx = a + k * (r() - 0.29) * 70,
      ty = b - (11 + r() * 65) * k
    tip(c, a, b, tx, ty, i % 3 ? p.leaf + 'c2' : p.deep + 'c6', k * (1 + r() * 3.4), k * 11)
    if (r() > 0.83) tip(c, tx, ty, tx + k * 9, ty - 22 * k, p.accent + 'ce', 5 * k, -2)
  }
}
function bridge(c: C, r: R, p: Palette, x: number, y: number, len: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.fillStyle = p.ink + '40'
  c.fillRect(-len * 0.5 - 6, -45, len + 19, 111)
  for (let i = -len / 2; i < len / 2; i += 18) {
    const y = -40 + r() * 6,
      h = 84 + r() * 3
    c.fillStyle = i % 11 > 4 ? '#b09873' : '#998061'
    c.fillRect(i, y, 17.6, h)
    tip(c, i, y, i + 1, y + h, p.ink + '83', 2)
    for (let j = 0; j < 12; j++) {
      const xx = i + r() * 18
      tip(c, xx, y + 28 * r(), xx - 0.55, 8 + 32 * r(), r() > 0.4 ? p.ink + '74' : parchment + 'bd', 2)
    }
  }
  for (const side of [-1, 1]) {
    const h = side * 43
    trail(c, -len / 2, h, len / 2, h, '#715943', 6)
    trail(c, -len / 2, h - 14, len / 2, h - 14, '#574536', 4)
    for (let i = -len / 2; i <= len / 2; i += len / 6) {
      trail(c, i, h, i, h - 23, '#4b362d', 8)
      dot(c, i, h - 24, 5, 3, '#bca480')
      trail(c, i - 4, h - 21, i + 4, h - 21, '#b37154', 4)
    }
  }
  c.restore()
}
// The same world-space brush marks are replayed on both sides of a tile seam.
// A new creek, frozen river or flagstone trail meanders across every valley.
const tile = 768,
  halo = 4,
  resolution = 0.75,
  valley = 1760
const seedAt = (i: number, j: number, salt: number) => {
  let v = Math.imul(i, 0x9e3779b1) ^ Math.imul(j, 0x85ebca6b) ^ Math.imul(salt, 0xc2b2ae35)
  v = Math.imul(v ^ (v >>> 16), 0x21f0aaad)
  return (((v ^ (v >>> 15)) & 0x7fffffff) % 2147483646) + 1
}
function stream(id: number, n: number, x: number) {
  const a = n * 11.74
  const offset = id === 1 ? 262 : id === 2 ? 144 : 327
  const bend =
    id === 1
      ? 192 * Math.sin(x * 0.0045 + a)
      : id === 2
        ? 251 * Math.sin(x * 0.003 + a)
        : 220 * Math.sin(x * 0.004 + 0.21 + a)
  return n * valley + offset + bend + 116 * Math.sin(x * 0.0012 - a)
}
const breadth = (id: number, n: number, x: number) =>
  (id === 1 ? 172 : id === 2 ? 93 : 118) + 25 * Math.sin(x * 0.01 + n) + 25 * Math.sin(0.0065 * x + n * 1.79)

function channel(c: C, p: Palette, id: number, n: number, left: number, top: number) {
  const winter = id === 1,
    rust = id === 2
  const colors = rust
    ? [p.ink + '2a', p.haze, parchment + '94', p.paper, p.haze + 'c2']
    : [p.wash + '7e', p.water, parchment + '8d', p.water, p.wash + '52']
  for (let layer = 0; layer < colors.length; layer++) {
    c.beginPath()
    for (const side of [1, -1]) {
      for (let k = -32; k <= tile + 32; k += 8) {
        const x = left + (side === 1 ? k : tile - k)
        const fray = seedAt(x, n, side * (layer + 1)) % 14
        c.lineTo(x, stream(id, n, x) + side * (breadth(id, n, x) - layer * 9 + fray))
      }
    }
    c.closePath()
    c.fillStyle = colors[layer]
    c.fill()
  }
  // Generate river details from fixed 128-pixel stretches, even if only a
  // sliver of the adjacent stretch is visible.
  for (let i = Math.floor(left / 128) - 1; i <= Math.floor((left + tile) / 128); i++) {
    const r = random(seedAt(i, n, id + 53))
    for (let k = 0; k < 84; k++) {
      const x = i * 128 + r() * 128,
        y = stream(id, n, x) + breadth(id, n, x) * (r() - 0.5) * 1.76
      tip(c, x, y, x + r() * 76, y + (r() - 0.5) * 6, k % 3 ? p.ink + '23' : parchment + 'cf', r() * 2 + 1, 3)
    }
    if (rust)
      for (let k = 0; k < 3; k++) {
        const x = i * 128 + k * 43
        for (let j = -1; j <= 1; j++) {
          const y = stream(id, n, x) + j * 38 + r() * 7,
            s = 24 + r() * 8
          rough(c, r, x, y, s, s * 0.58, p.ink + '3a', 0.24)
          rough(c, r, x, y - 3, s * 0.99, s * 0.6, p.paper + 'df', 0.17)
        }
      }
  }
  for (let i = Math.floor((left - 240) / 442); i <= Math.ceil((left + tile + 240) / 442); i++) {
    const r = random(seedAt(i, n, 37 + id)),
      x = i * 442 + 40 + r() * 91,
      y = stream(id, n, x),
      b = breadth(id, n, x)
    if (x < left - 200 || x > left + tile + 200 || y < top - 380 || y > top + tile + 380) continue
    if (!rust) {
      if (i % 3 === 1 || i % 3 === -2 || (winter && i % 3 === 0))
        bridge(c, r, p, x, y, b * 2 + 136, pi / 2 + (r() > 0.5 ? 0.4 : -0.4))
      else if (i % 2) boat(c, x, y, 0.8 + r() * 0.4, p.deep)
      else for (let j = -4; j <= 4; j++) stone(c, r, p, x + r() * 19, y + (j * b) / 4, 14 + 10 * r(), winter)
    }
  }
  for (let i = Math.floor(left / 85) - 2; i <= Math.ceil((left + tile) / 85) + 1; i++) {
    const r = random(seedAt(i, n, id + 28))
    const x = i * 85 + 51 * r(),
      y = stream(id, n, x) + (r() > 0.5 ? 1 : -1) * (breadth(id, n, x) + r() * 42)
    if (y < top - 70 || y > top + tile + 150) continue
    for (let j = 0; j < 3; j++) stone(c, r, p, x + r() * 71, y + r() * 21, r() * 21 + 9, winter)
    if (i % 3) rush(c, r, p, x, y, r() * 0.75 + 0.4)
  }
}
function island(c: C, r: R, p: Palette, x: number, y: number, k: number, id: number) {
  wash(c, x, y, k * 182, k * 77, p.deep, 0.4)
  for (let j = 0; j < 12; j++) {
    rough(
      c,
      r,
      x + (r() - 0.5) * 178 * k,
      y + (r() - 0.5) * 43 * k,
      k * r() * 105,
      k * r() * 35,
      p.wash + '23',
      0.43,
    )
  }
  if (id === 0)
    for (let j = 0; j < 4; j++)
      bamboo(
        c,
        r,
        x + k * (r() - 0.4) * 64,
        y,
        k * (0.4 + r() * 0.52),
        j % 2 ? p.deep + '99' : p.leaf + 'b5',
        (r() - 0.52) * 0.69,
      )
  if (id === 1) {
    for (let j = 0; j < 4; j++)
      pine(c, r, x + k * (r() - 0.57) * 87, y - 12, k * (1 + r() * 1.5), p.deep, true)
    branch(c, r, p, x, y - 75 * k, k * 0.62, true)
  }
  if (id === 2) {
    for (let j = 0; j < 3; j++)
      stone(c, r, p, x + k * (r() - 0.5) * 120, y - k * (3 - j) * 19, k * (77 - r() * 22), false)
    const tilt = (r() - 0.5) * 132
    trail(c, x, y, x + tilt * 0.5, y - k * 82, p.ink, 9 * k)
    trail(c, x + tilt * 0.5, y - k * 82, x + tilt, y - k * 124, p.ink, 7 * k)
    branch(c, r, p, x + tilt, y - k * 124, k * 0.7, false)
  }
  for (let j = 0; j < 9; j++)
    stone(c, r, p, x + (r() - 0.5) * 174 * k, y + j * 3, k * (19 + r() * 45) * (1 - j / 12), id === 1)
  for (let j = 0; j < 3; j++) rush(c, r, p, x + k * (r() - 0.5) * 180, y + 15, k * 0.65)
}
function terrain(id: number, grain: HTMLCanvasElement, left: number, top: number) {
  const side = (tile + halo * 2) * resolution
  const c = page(side, side),
    p = palette[id]
  c.fillStyle = p.paper
  c.fillRect(0, 0, side, side)
  c.scale(resolution, resolution)
  c.translate(halo - left, halo - top)
  function near(x: number, y: number, w: number, h: number) {
    return (
      x > left - w - halo && x < left + tile + w + halo && y > top - h - halo && y < top + tile + h + halo
    )
  }
  // Coordinate-jittered patches are shared by all chunks they intersect.
  function scatter(step: number, margin: number, salt: number, paint: (x: number, y: number, r: R) => void) {
    for (let j = Math.floor((top - margin) / step); j <= Math.floor((top + tile + margin) / step); j++) {
      for (let i = Math.floor((left - margin) / step); i <= Math.floor((left + tile + margin) / step); i++) {
        const r = random(seedAt(i, j, salt + id))
        const x = (i + 0.12 + 0.76 * r()) * step,
          y = (j + 0.12 + 0.76 * r()) * step
        if (near(x, y, margin, margin)) paint(x, y, r)
      }
    }
  }
  scatter(242, 590, 3, (x, y, r) => {
    const pale = r() < 0.3
    wash(c, x, y, 150 + r() * 423, 96 + r() * 321, pale ? parchment : p.wash, pale ? 0.91 : r() * 0.35)
    for (let i = 0; i < 6; i++)
      rough(c, r, x + (r() - 0.5) * 317, y + (r() - 0.5) * 214, r() * 174, r() * 86, p.ink + '06', 0.31)
  })
  for (let n = Math.ceil((top - 1180) / valley); n <= Math.floor((top + tile + 680) / valley); n++)
    channel(c, p, id, n, left, top)
  scatter(206, 110, 9, (x, y, r) => {
    for (let i = 0; i < 32; i++)
      dot(
        c,
        x + (r() - 0.5) * 166,
        y + (r() - 0.5) * 84,
        0.6 + r() * 6,
        0.4 + r() * 2,
        r() > 0.5 ? p.deep + '1a' : parchment + '67',
        r() - 0.5,
      )
    if (r() > 0.67) rush(c, r, p, x, y, 0.14 + r() * 0.41)
    if (r() > 0.82)
      for (let i = 0; i < 4; i++) stone(c, r, p, x + r() * 71, y + r() * 22, 3 + r() * 11, id === 1)
  })
  // Clusters become thinner on the banks. A few old towers mark the highlands.
  scatter(462, 560, 13, (x, y, r) => {
    if (Math.abs(x) < 265 && Math.abs(y) < 280) return
    const n = Math.round((y - 260) / valley)
    if (Math.abs(y - stream(id, n, x)) < breadth(id, n, x) * 0.79) return
    const dense = (Math.sin(x * 0.0035) + Math.cos(y * 0.0023)) * 0.16
    const size = Math.min(1.23, 0.69 + r() * 0.44 + dense)
    if (!near(x, y, 335 * size, 475 * size) || y < top - 92 * size) return
    island(c, r, p, x, y, size, id)
    if (r() > 0.84) {
      const sx = x + 107 * size
      wash(c, sx, y, 114, 32, p.deep, 0.65)
      pagoda(c, r, sx, y - 6, 1.13 * size, p)
      for (let j = 0; j < 4; j++) stone(c, r, p, sx + r() * 62 - 32, y + 2, 10 + 22 * r(), id === 1)
    }
  })
  c.fillStyle = parchment + '31'
  c.fillRect(left - halo, top - halo, tile + halo * 2, tile + halo * 2)
  c.resetTransform()
  const ox = (left - halo) * resolution,
    oy = (top - halo) * resolution
  c.translate(-ox, -oy)
  c.fillStyle = c.createPattern(grain, 'repeat')!
  c.fillRect(ox, oy, side, side)
  return c.canvas
}
function atmosphere(c: C, w: number, h: number, t: number, id: number, x: number, y: number, menu = false) {
  const p = palette[id],
    snow = id === 1
  c.save()
  for (let i = 0; i < (snow ? 131 : 57); i++) {
    const speed = 0.32 + (i % 7) * 0.09,
      dx = menu ? 0 : x % (w + 60),
      dy = menu ? 0 : y % (h + 60)
    const a =
      ((i * 347.31 + Math.sin(i + speed * t) * 47 - speed * 48 * t - dx + 1e4 * (w + 60)) % (w + 60)) - 30
    const b = ((i * 134.48 + t * (snow ? 112 : 61) * speed - dy + 1e4 * (h + 60)) % (h + 60)) - 30
    c.globalAlpha = menu ? 0.73 : 0.61
    const size = 2 + (i % 4)
    if (snow) dot(c, a, b, size * 0.5, size * 0.5, parchment)
    else {
      const rot = t * speed + i * 31
      tip(
        c,
        a,
        b,
        a + Math.cos(rot) * size * 3.8,
        b + Math.sin(rot) * size * 3.8,
        i % 3 ? p.accent : p.leaf,
        size * 0.93,
        size * 0.73,
      )
    }
  }
  c.restore()
}
export class Zones {
  private grain = paperGrain()
  private tiles = new Map<string, HTMLCanvasElement>()
  private current = -1
  private view?: HTMLCanvasElement
  private wash?: HTMLCanvasElement
  // Keep the original ink palette at the edges, with a softer combat area.
  private soften(c: C, w: number, h: number, id: number, intensity: number) {
    if (!this.wash) {
      const brush = page(240, 240)
      const grad = brush.createRadialGradient(120, 120, 0, 120, 120, 120)
      const paper = palette[id].paper
      grad.addColorStop(0, paper)
      grad.addColorStop(0.42, paper + 'ed')
      grad.addColorStop(1, paper + '00')
      brush.fillStyle = grad
      brush.fillRect(0, 0, 240, 240)
      this.wash = brush.canvas
    }
    c.save()
    c.globalAlpha = intensity > 0.8 ? 0.17 : intensity > 0.5 ? 0.32 : 0.48
    c.drawImage(this.wash, -w * 0.08, -h * 0.08, w * 1.16, h * 1.16)
    c.restore()
  }
  private vista = -1
  menu(c: C, w: number, h: number, t: number, id: number, focusX: number) {
    const portrait = w < h * 0.94
    if (!this.view || this.view.width !== w || this.view.height !== h || this.vista !== id) {
      const p = palette[id]
      const layer = page(w, h),
        r = random(id + 211)
      this.view = layer.canvas
      this.vista = id
      sky(layer, r, w, portrait ? Math.round(h * 0.5) : h, p, id, focusX)
      const shade = portrait
        ? layer.createLinearGradient(0, 0, 0, h * 0.55)
        : layer.createLinearGradient(0, 0, w * 0.6, 0)
      shade.addColorStop(0, p.paper + (portrait ? '00' : 'dc'))
      shade.addColorStop(0.6, p.paper + (portrait ? '00' : 'ea'))
      shade.addColorStop(1, p.paper + (portrait ? 'ff' : '00'))
      layer.fillStyle = shade
      layer.fillRect(0, 0, w, h)
      if (!portrait) {
        const left = layer.createLinearGradient(0, 0, 0, h)
        left.addColorStop(0, p.paper + '77')
        left.addColorStop(0.67, p.paper + '00')
        left.addColorStop(1, p.paper + '99')
        layer.fillStyle = left
        layer.fillRect(0, 0, w, h)
        for (let i = 0; i < 3; i++)
          bamboo(layer, r, w * 0.036 * r(), h + 35, 0.8 + r() * 0.53, p.deep + '42', -0.42 + r() * 0.5)
      }
      coat(layer, this.grain)
    }
    c.drawImage(this.view, 0, 0)
    const dim = portrait ? h * 0.5 : h
    for (let i = 0; i < 7; i++) {
      const x = focusX - w * (portrait ? 0.294 : 0.208) + Math.sin(t * 0.16) * 32 + i * 17,
        y = dim * 0.222 - Math.sin(t * 0.16) * 8 + Math.abs(i - 3) * 8
      const v = Math.cos(t * 3 + i * 0.5) * 6
      tip(c, x, y, x - 9, y - v, palette[id].ink, 2, 3)
      tip(c, x, y, x + 8, y - v, palette[id].ink, 1.8, -3)
    }
    atmosphere(c, w, portrait ? dim : h, t, id, 0, 0, true)
  }
  private paint(i: number, j: number, id: number) {
    const key = i + ',' + j
    const saved = this.tiles.get(key)
    if (saved) this.tiles.delete(key)
    const bitmap = saved ?? terrain(id, this.grain, i * tile, j * tile)
    this.tiles.set(key, bitmap)
    return bitmap
  }
  draw(c: C, w: number, h: number, cx: number, cy: number, t: number, id: number, intensity = 1) {
    if (this.current !== id) {
      this.tiles.clear()
      this.wash = undefined
      this.current = id
    }
    const left = cx - Math.round(w / 2),
      top = cy - Math.round(h / 2)
    const x0 = Math.floor(left / tile),
      y0 = Math.floor(top / tile)
    const x1 = Math.floor((left + w - 1) / tile),
      y1 = Math.floor((top + h - 1) / tile)
    // Four world pixels of overlap prevent subpixel interpolation from
    // pulling clear pixels into the edges of adjacent chunks.
    const span = tile + 2 * halo
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        c.drawImage(this.paint(i, j, id), i * tile - left - halo, j * tile - top - halo, span, span)
      }
    // Prefetch at most one upcoming chunk per frame, excluding distant areas.
    const guard = 155
    next: for (let j = Math.floor((top - guard) / tile); j <= Math.floor((top + h + guard) / tile); j++) {
      for (let i = Math.floor((left - guard) / tile); i <= Math.floor((left + w + guard) / tile); i++) {
        if (!this.tiles.has(i + ',' + j)) {
          this.paint(i, j, id)
          break next
        }
      }
    }
    const keep = Math.max(18, (x1 - x0 + 3) * (y1 - y0 + 3))
    while (this.tiles.size > keep) this.tiles.delete(this.tiles.keys().next().value!)
    if (intensity > 0.5) atmosphere(c, w, h, t, id, cx, cy)
    this.soften(c, w, h, id, intensity)
    if (id === 2 || intensity <= 0.5) return
    for (let n = Math.ceil((top - 915) / valley); n <= Math.floor((top + h + 420) / valley); n++) {
      for (let i = Math.floor(left / 234) - 1; i <= (left + w) / 234; i++) {
        const x = i * 234 + 91,
          X = x - left,
          Y = stream(id, n, x) - top + Math.sin(i * 29) * 51
        if (X < -70 || X > w + 70 || Y < -30 || Y > h + 30) continue
        const m = (((t * 0.36 + i * 0.7) % 1) + 1) % 1
        c.save()
        c.globalAlpha = intensity * 0.69 * (1 - m)
        for (let j = 0; j < 3; j++) {
          const r = 12 + m * 51 - j * 6
          c.beginPath()
          c.ellipse(X, Y, r, r * 0.31, 0.09, j * 1.99, j * 1.99 + 5.21)
          stroke(c, parchment, 1.5)
        }
        c.restore()
      }
    }
  }
}
