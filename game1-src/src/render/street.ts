// Static pixel layers are rasterised once. Coordinates in the atlas are half
// world units, so neither the pavement grain nor the buildings swim on pan.
type Ctx = CanvasRenderingContext2D
type Paint = string | CanvasGradient
const tau = Math.PI * 2
const pink = '#ff287f',
  cyan = '#35f6ff',
  ink = '#050c1c',
  purple = '#864cff'
export function layer(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  g.imageSmoothingEnabled = false
  return g
}
export function glow(g: Ctx, x: number, y: number, r: number, color: string, alpha: number, aspect = 1) {
  g.save()
  g.translate(x, y)
  g.scale(1, aspect)
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, r)
  grad.addColorStop(0, color)
  grad.addColorStop(0.4, color + '68')
  grad.addColorStop(1, color + '00')
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha *= alpha
  g.fillStyle = grad
  g.fillRect(-r, -r, r * 2, r * 2)
  g.restore()
}
export class Brush {
  private seed = 71231
  constructor(readonly g: Ctx) {}
  rand(n = 1) {
    this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0
    return (this.seed / 0x100000000) * n
  }
  pick<T>(list: T[]) {
    return list[Math.floor(this.rand(list.length))]
  }
  box(x: number, y: number, w: number, h: number, c: Paint) {
    this.g.fillStyle = c
    this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  grad(y: number, h: number, ...colors: string[]) {
    const fill = this.g.createLinearGradient(0, y, 0, y + h)
    colors.forEach((c, i) => fill.addColorStop(i / (colors.length - 1), c))
    return fill
  }
  path(color: Paint, line: number, ...coords: number[]) {
    const g = this.g
    g.beginPath()
    for (let i = 0; i < coords.length; i += 2) g.lineTo(coords[i], coords[i + 1])
    if (line) {
      g.strokeStyle = color
      g.lineWidth = line
      g.stroke()
    } else {
      g.closePath()
      g.fillStyle = color
      g.fill()
    }
  }
  text(s: string, x: number, y: number, size: number, c: string) {
    const g = this.g
    g.font = '900 ' + size + 'px "PingFang SC","Microsoft YaHei",sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = c
    g.fillText(s, x, y)
  }
  sign(x: number, y: number, w: number, s: string, color: string, neon = true) {
    const h = Math.round(w * (s.length + 0.45))
    const g = this.g
    this.box(x - 2, y - 2, w + 4, h + 4, ink)
    this.box(x, y, w, h, color)
    this.box(x + 1, y + 1, w - 2, h - 2, neon ? '#081032' : color)
    this.box(x + 2, y + 2, w - 4, h - 4, neon ? color + '20' : '#ffffff40')
    this.box(x - 1, y + h, w + 3, 2, ink)
    g.save()
    g.shadowColor = color
    g.shadowBlur = 3
    for (let i = 0; i < s.length; i++) {
      const py = y + w * (i + 0.73)
      this.text(s[i], x + w / 2, py, w * 0.92, neon ? '#f4ffff' : ink)
      glow(g, x + w / 2, py, w * 1.75, color, neon ? 0.34 : 0.18)
    }
    g.restore()
  }
}

function sky(p: Brush) {
  const { g } = p,
    x = 483,
    y = 95
  p.box(0, 0, 800, 450, p.grad(0, 280, '#030d24', '#11335f', '#146a96', '#49def7'))
  glow(g, x, y, 204, '#2785cd', 0.7)
  glow(g, 390, 242, 170, '#ff2384', 0.35)
  for (let i = 0; i < 320; i++) p.box(p.rand(800), p.rand(230), p.rand() < 0.07 ? 2 : 1, 1, '#c4fffe80')
  // Clouds are clusters of low, stepped ribbons.
  function cloud(cx: number, cy: number, w: number, c: string) {
    for (let i = 0; i < 20; i++) {
      const q = p.rand(w)
      p.box(cx + q, cy - Math.sin((Math.PI * q) / w) * p.rand(8), p.rand(w / 2), 1 + p.rand(3), c)
    }
  }
  for (let i = 0; i < 55; i++) cloud(p.rand(800), p.rand(217), p.rand(110) + 12, '#0a143d39')
  g.save()
  glow(g, x, y, 100, '#2cd8fe', 0.52)
  glow(g, x, y, 52, cyan, 0.8)
  g.strokeStyle = '#c6ffff7c'
  g.lineWidth = 0.55
  for (const r of [43, 53, 55, 73]) {
    g.beginPath()
    g.arc(x, y, r, 0, tau)
    g.stroke()
  }
  for (let i = 0; i < 60; i++) {
    const angle = (i * tau) / 60
    const u = Math.cos(angle),
      v = Math.sin(angle),
      r = i % 5 === 0 ? 62 : 57
    p.path('#c6ffff90', 0.7, x + u * 54, y + v * 54, x + u * r, y + v * r)
  }
  for (let i = -33; i <= 33; i++) {
    const n = Math.round(Math.sqrt(33.5 ** 2 - i * i))
    p.box(x - n, y + i, n * 2, 1, i < 15 ? '#f3feff' : '#dcfdff')
    for (let j = 0; j < 4; j++) {
      const t = Math.floor(p.rand(n * 2))
      p.box(x - n + t, y + i, Math.min(n * 2 - t, p.rand(12)), 1, '#85eaff43')
    }
  }
  for (let i = 0; i < 10; i++)
    cloud(x - 120 + p.rand(123), y + 17 + p.rand(37), p.rand(121) + 12, '#3889b23c')
  g.restore()
  // Several depth bands of towers, rooftop antennas and small lit windows.
  for (let d = 0; d < 4; d++) {
    let x0 = 135 - p.rand(90)
    while (x0 < 780) {
      const w = Math.round(8 + p.rand(20) + d * 5)
      const edge = Math.min(1.1, Math.abs(x0 + w * 0.5 - 486) / 150)
      const h = Math.round((30 + p.rand(85) + Math.pow(edge, 1.5) * d * 60) * (1 - d * 0.037))
      const y0 = 271 - h
      const body = ['#2a96bd', '#246a9a', '#113262', '#081831'][d]
      p.box(x0, y0, w, h, body)
      p.box(x0 + w * 0.72, y0, w * 0.28, h, '#05234944')
      p.box(x0 + w * 0.12, y0 - 4, w * 0.6, 4, body)
      if (p.rand() < 0.6) {
        const m = 8 + p.rand(30)
        p.box(x0 + w * 0.48, y0 - m, 1, m, body)
        p.box(x0 + w * 0.48, y0 - m, 1, 2, '#ff7498')
        glow(g, x0 + w * 0.48, y0 - m, 4, pink, 0.9)
      }
      const wc = p.pick([cyan, '#ff59a4', '#72a4ff', '#ffcb93'])
      if (p.rand() < 0.4) {
        p.box(x0 + 2, y0 + 3, 1, h - 3, wc + '9c')
        p.box(x0 + 5, y0 + 3, 1, h - 3, wc + '38')
      }
      const step = p.pick([3, 4, 5])
      for (let j = y0 + 4; j < 266; j += step + 1) {
        if (p.rand() < 0.3) continue
        if (p.rand() < 0.05) p.box(x0, j, w, 1, wc + '68')
        for (let k = x0 + 3; k < x0 + w - 2; k += step)
          if (p.rand() < 0.46)
            p.box(
              k,
              j,
              step - 2,
              p.pick([1, 2]),
              p.pick([wc, '#9feaff', '#c4dcff']) + p.pick(['29', '46', '70', 'aa']),
            )
      }
      x0 += w + p.rand(6)
    }
    p.box(0, 148, 800, 124, p.grad(148, 124, '#339dff00', '#47d3fe65'))
  }
  // The elevated metro spans the atmospheric vanishing point.
  const bridge = '#0c2b4c'
  p.box(312, 237, 335, 7, bridge)
  p.box(312, 237, 335, 1, '#67cbff')
  p.box(312, 239, 335, 1, '#1d5783')
  p.box(312, 232, 335, 1, bridge)
  for (let i = 312; i < 650; i += 7) p.box(i, 233, 1, 4, bridge)
  for (let i = 348; i < 630; i += 73) {
    p.path(bridge, 0, i - 9, 244, i + 16, 244, i + 7, 249, i + 7, 272, i, 272, i, 249)
    p.box(i + 1, 248, 1, 24, '#509cd6')
    p.box(i + 11, 244, 4, 1, '#9ffeff')
  }
  for (let i = 0; i < 4; i++) {
    const xx = 366 + i * 41
    p.box(xx, 225, 40, 10, '#12284c')
    p.box(xx, 225, 40, 1, '#3d89c2')
    for (let k = xx + 2; k < xx + 37; k += 5) p.box(k, 227, 4, 4, '#beeefa')
    p.box(xx, 232, 40, 1, pink)
  }
  glow(g, 486, 259, 74, '#41dfff', 0.66, 0.88)
  glow(g, 454, 231, 113, '#36bdff', 0.34, 0.1)
}

// A row of facades in one-point perspective. The signs turn to face the viewer.
function shops(p: Brush, side: number) {
  const { g } = p,
    vx = 484,
    vy = 268
  const at = (u: number) => vx + side * u
  const floor = (u: number) => vy + u * 0.13
  const tone = side > 0 ? pink : cyan
  const distances = [34, 45, 58, 77, 104, 146, 204, 289, 419, 590]
  for (let i = 0; i < distances.length - 1; i++) {
    const a = distances[i],
      b = distances[i + 1] + 1
    const h = 1.09 + p.rand(0.85)
    const body = p.pick(['#050e24', '#07102a', '#0c1634', '#060d1d'])
    const neon = p.pick([tone, tone, '#247aff', cyan, pink, '#be41ff'])
    const frame = (l: number, r: number, lo: number, hi: number, c: Paint) => {
      p.path(
        c,
        0,
        at(l),
        floor(l) - l * lo,
        at(l),
        floor(l) - l * hi,
        at(r),
        floor(r) - r * hi,
        at(r),
        floor(r) - r * lo,
      )
    }
    p.box(at(a), floor(a) - a * h, side * (b - a), a * h, body)
    frame(a, b, 0, h, body)
    frame(a, b, h - 0.03, h, '#102954')
    frame(a, b, h - 0.008, h, neon + '80')
    for (let j = 0; j < 4; j++) {
      const k = a + p.rand(b - a),
        y = floor(k) - k * h
      p.box(at(k), y, Math.max(1, k * 0.016), -p.rand(30), body)
    }
    const n = i <= 2 ? 2 : 3
    for (let l = 0.47; l < h - 0.18; l += 0.22) {
      const light = p.pick(['#3064c8', '#175180', neon, '#73baff'])
      frame(a, b, l, l + 0.011, '#122b4b')
      frame(a, b, l + 0.01, l + 0.018, '#020916')
      for (let j = 0; j < n; j++) {
        const left = a + ((b - a) * (j + 0.14)) / n,
          right = left + ((b - a) * 0.72) / n
        const c = p.rand() < 0.43 ? light : '#16365f'
        frame(left, right, l + 0.038, l + 0.19, c + p.pick(['4e', '96', 'b6']))
        frame(left, right, l + 0.05, l + 0.12, ink + '7c')
        frame(left, right, l + 0.13, l + 0.137, ink)
        frame((left + right) / 2, (left + right) / 2 + 1, l + 0.034, l + 0.2, ink)
        if (p.rand() < 0.36) frame(left, right, l + 0.18, l + 0.186, '#e2ffff9e')
      }
      if (p.rand() < 0.45) {
        frame(a, b, l + 0.013, l + 0.032, ink)
        frame(a, b, l + 0.032, l + 0.038, neon + '7b')
        frame(a, b, l + 0.064, l + 0.071, ink)
        for (let j = a; j < b; j += Math.max(2, a * 0.025)) frame(j, j + 1, l + 0.025, l + 0.07, ink)
      }
    }
    for (let j = 0; j < 6; j++) {
      const k = a + ((b - a) * j) / 6
      frame(
        k + 0.8,
        k + (b - a) / 6 - 0.4,
        0.013,
        0.285,
        p.grad(floor(a) - b * 0.26, b * 0.26, neon + 'aa', '#18284dc7', neon + '57'),
      )
      frame(k, k + (b - a) / 6, 0.19, 0.195, ink)
      frame(k, k + (b - a) / 6, 0.06, 0.08, ink)
      if (j % 3 === 1) frame(k + 0.8, k + (b - a) * 0.11, 0.11, 0.19, '#d7f6ff6b')
    }
    frame(a, b, 0.278, 0.303, ink)
    frame(a, b, 0.301, 0.398, neon + '98')
    frame(a, b, 0.292, 0.3, neon)
    frame(a, b, 0.31, 0.316, '#ffffffd0')
    frame(a, b, 0.396, 0.4, neon)
    for (let j = a + 2; j < b - 1; j += Math.max(2, a * 0.041)) {
      frame(j, j + a * 0.023, 0.326, 0.383, '#ffffffe6')
      frame(j, j + a * 0.018, 0.334 + p.rand(0.02), 0.363, '#0c213db8')
    }
    glow(g, at((a + b) / 2), vy - a * 0.216, a * 0.46, neon, 0.25, 0.46)
    frame(a, b, 0.435, 0.449, ink)
    if (i > 0) {
      const u = at(a),
        w = Math.round(a * 0.132),
        y = vy - a * (i === 6 ? 1.19 : 0.85 + p.rand(0.19))
      for (const off of [w * 0.4, w * 2.4]) p.box(u, y + off, -side * w, 3, ink)
      const lines =
        side < 0
          ? ['酒', '藥局', '喫茶', '修繕', '銀河', '夜行', '霓虹街', '青龍會', '深夜營業']
          : ['茶', '飯店', '遊戲', '麵館', '靈視', '便利店', '不夜城', '天宮', '商場']
      const c = i === 6 ? tone : i === 5 ? (side < 0 ? pink : cyan) : neon
      p.sign(u - side * w * 0.35 - w * 0.5, y, w, lines[i], c, i % 3 !== 1)
    }
    if (i < 4) frame(a, b, 0, h, '#36afff' + ['54', '36', '29', '1a'][i])
  }
}
function avenue(p: Brush) {
  const { g } = p
  // The curb, a crosswalk and lights reflected down the wet street.
  g.save()
  g.beginPath()
  g.moveTo(0, 331)
  g.lineTo(484, 266)
  g.lineTo(800, 309)
  g.lineTo(800, 450)
  g.lineTo(0, 450)
  g.clip()
  p.box(0, 267, 800, 185, p.grad(267, 180, '#177fb0', '#142959', '#0e1c40', '#070f25'))
  for (let k = 0; k < 5000; k++) {
    const y = 267 + p.rand(185)
    p.box(p.rand(800), y, p.rand(16), 1, p.pick(['#65cdf317', '#06132a40', '#a1c8ff12']))
  }
  for (const side of [-1, 1]) {
    p.path('#132859', 0, 483, 267, 483 + side * 520, 321, 483 + side * 520, 354)
    p.path('#537ca4', 1, 483, 267, 483 + side * 520, 354)
    p.path('#010c26', 3, 483, 267, 483 + side * 520, 357)
    p.path('#85b9dc70', 0, 483, 267, 483 + side * 490, 440, 483 + side * 520, 440)
    for (let i = 0; i < 11; i++) {
      const x = side * i
      p.path(
        '#71bee152',
        0,
        483 + x * 43,
        327,
        483 + x * 43 + 22,
        327,
        483 + x * 73 + 37,
        370,
        483 + x * 73,
        370,
      )
    }
  }
  p.box(32, 319, 740, 2, '#75b9cc64')
  const mirror = layer(800, 188)
  for (let y = 0; y < 182; y++) {
    const shift = p.rand(1 + y * 0.11) - y * 0.055
    const source = Math.max(0, 266 - y - p.rand(y * 0.29))
    mirror.globalAlpha = 0.58 + p.rand(0.42)
    mirror.drawImage(g.canvas, 0, source, 800, 1, shift, y, 800, 1)
  }
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = 0.36
  g.drawImage(mirror.canvas, 0, 268)
  g.restore()
  for (const [x, c, w] of [
    [460, cyan, 14],
    [486, '#79f7ff', 27],
    [314, cyan, 32],
    [242, pink, 8],
    [336, pink, 11],
    [590, cyan, 21],
    [653, pink, 31],
    [715, pink, 10],
    [417, '#4392ff', 10],
    [155, '#2566ff', 20],
  ] as const) {
    const y = 267 + Math.abs(x - 483) * 0.136
    const len = p.rand(64) + 83
    glow(g, x, y + len * 0.5, w * 1.85, c, 0.31, len / w)
    for (let j = 0; j < 240; j++) {
      const t = p.rand(),
        size = (t + 0.38) * p.rand(w * 0.89)
      p.box(
        x + p.rand(w) - w * 0.5 - size * 0.5,
        y + t * len,
        size,
        1,
        c + p.pick(['27', '12', '38', '4c', '78']),
      )
    }
  }
  for (let j = 0; j < 1000; j++) {
    const y = 267 + p.rand(182),
      x = p.rand(800)
    p.box(x, y, p.rand(33), 1, p.pick(['#070d2644', '#070d2680', '#59bdff23']))
  }
  g.restore()
  glow(g, 485, 267, 150, '#69efff', 0.6, 0.1)
  for (let j = 0; j < 9; j++) {
    const px = 445 + p.rand(75),
      py = 260 + p.rand(11)
    const c = j % 2 ? '#ff354c' : '#ffe3aa'
    p.box(px, py, 3, 1, c)
    glow(g, px, py, 9, c, 0.9)
  }
}
function poles(p: Brush) {
  const { g } = p
  function wire(x: number, y: number, x1: number, y1: number, dip: number, w: number) {
    g.strokeStyle = ink
    g.lineWidth = w
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo((x + x1) / 2, (y + y1) / 2 + dip * 2, x1, y1)
    g.stroke()
  }
  for (const [x, y, side] of [
    [270, 41, 1],
    [670, 25, -1],
    [379, 167, 1],
    [576, 146, -1],
  ]) {
    const h = 268 - y + Math.abs(484 - x) * 0.152,
      w = Math.floor(h / 36)
    const arm = Math.round(h * 0.48)
    p.box(x, y, w, h, ink)
    p.box(x + (side * w) / 2 + w * 0.5, y, 1, h, '#356298')
    p.box(x - w * 0.25, y + h * 0.78, 1.5 * w, h * 0.22, ink)
    for (const off of [0.055, 0.136]) {
      p.box(x - w * 3, y + h * off, 7 * w, w * 0.65, ink)
      for (let j = -3; j <= 3; j++) p.box(x + w * j, y + h * off - w * 0.85, w * 0.51, w, ink)
    }
    for (let j = 0; j < 4; j++)
      wire(x + w * (j - 1), y + h * 0.05, x - side * 320, y - h * 0.58 + j * 9, 54 + j * 7, 1.2)
    if (w > 4)
      for (let j = 0; j < 4; j++)
        wire(x, y + h * (0.05 + j * 0.022), x + side * 107, y + 120 + j * 3, 22 + j * 5, 1)
    const top = y + h * 0.48,
      x1 = x + side * arm
    p.box(x, top, side * arm, w * 0.66, ink)
    p.path(ink, w * 0.4, x, top - h * 0.1, x + side * arm * 0.38, top)
    p.box(x1 - w * 3, top - w, w * 6, w * 2.5, ink)
    p.box(x1 - w * 3, top - w, w * 6, 1, '#498ad2')
    for (let i = -1; i < 2; i++) {
      const c = side === 1 ? pink : cyan,
        on = i === side
      const x2 = x1 + i * w * 1.8
      p.box(x2 - w * 0.6, top - w * 0.52, w * 1.25, w * 1.25, on ? c : '#183459')
      if (on) {
        p.box(x2 - w * 0.3, top - w * 0.26, w * 0.6, w * 0.6, '#ffe6e1')
        glow(g, x2, top, w * 4, c, 0.93)
      }
    }
    p.box(x, top + w * 2.1, side * w * 6, w * 2.2, '#176aa9')
    p.text('四 维 路', x + side * w * 3, top + w * 3.25, w * 1.35, '#bdffff')
    for (let k = 0; k < 5; k++) p.box(x, y + h * 0.81 + k * w, w + 1, 1, '#f1a8519c')
  }
  wire(270, 55, 670, 35, 106, 1.3)
  wire(270, 57, 670, 47, 109, 0.86)
  wire(270, 78, 670, 44, 118, 0.74)
  wire(376, 175, 576, 152, 36, 0.75)
}
function skyline() {
  const g = layer(800, 450),
    p = new Brush(g)
  sky(p)
  shops(p, -1)
  shops(p, 1)
  // A few storefront vending machines and curb bollards.
  for (const [x, w] of [
    [95, 49],
    [147, 37],
    [343, 14],
    [648, 26],
    [689, 27],
    [778, 36],
  ]) {
    const y = 267 + Math.abs(484 - x) * 0.13 - w * 1.72
    p.box(x - 3, y - 2, w + 5, w * 1.75, ink)
    p.box(x, y, w, w * 1.7, p.pick(['#762945', '#16386b']))
    p.box(x + 1, y + 1, w - 2, w * 0.79, '#72cce9')
    for (let i = 0; i < 3; i++) {
      p.box(x, y + w * (0.17 + i * 0.25), w, w * 0.06, '#ecfbff')
      for (let j = 0; j < 7; j++)
        p.box(
          x + w * (0.05 + j * 0.135),
          y + w * (0.04 + i * 0.25),
          w * 0.09,
          w * 0.15,
          p.pick(['#4a72b8', '#812758', '#22547a']),
        )
    }
    p.box(x + 3, y + w * 1.24, w * 0.68, w * 0.21, ink)
    p.box(x + w * 0.73, y + w * 0.9, w * 0.18, w * 0.15, '#93e6f9')
    glow(g, x + w * 0.5, y + w * 0.5, w * 1.29, cyan, 0.32)
  }
  avenue(p)
  for (const x of [33, 200, 246, 320, 367, 582, 625, 714, 766]) {
    const w = Math.abs(483 - x) * 0.027
    const y = 267 + Math.abs(483 - x) * 0.164
    p.box(x, y, w, -4 * w, ink)
    p.box(x, y - 3 * w, w, w * 0.36, '#ffd69c')
    p.box(x, y - 3.5 * w, w, w * 0.2, '#ffd69c')
    p.box(x, y - w * 4, w, 1, '#82efff')
    p.box(x, y - w * 4, 1, w * 4, '#3b6c97')
  }
  poles(p)
  glow(g, 472, 261, 108, '#2faaff', 0.38, 0.5)
  const rim = g.createRadialGradient(490, 196, 135, 465, 195, 481)
  rim.addColorStop(0, '#04061500')
  rim.addColorStop(1, '#040615b3')
  p.box(0, 0, 800, 450, rim)
  p.box(0, 0, 800, 450, p.grad(0, 450, '#03061d44', '#03061d00', '#03061d00', '#03061d88'))
  return g.canvas
}

// Ground atlas. A crossroad sits in the middle of each 544 × 416 tile.
// Roadside pieces are deliberately low contrast, since they share space with mobs.
const xStep = 544,
  yStep = 416,
  aw = 2304,
  ah = 1664
const whitePaint = '#486688',
  yellowPaint = '#8b613a'
type Lamp = { x: number; y: number; dir: number; offset: number }
type Fissure = { x: number; y: number; color: string }
function markings(p: Brush, a: number, b: number) {
  const { g } = p
  const paint = whitePaint
  // Stop lines, interrupted center markings and turn arrows.
  for (const sign of [-1, 1]) {
    g.save()
    g.scale(sign, sign)
    p.box(a + 40, -b + 7, 3, b - 9, paint)
    p.box(a + 7, -b + 4, 3, 2 * b - 8, paint + '86')
    for (let y = -b + 9; y < b - 8; y += 14) p.box(a + 13, y, 22, 7, paint)
    p.box(a + 47, -3, 99, 1, yellowPaint)
    p.box(a + 47, 2, 99, 1, yellowPaint)
    for (let i = 0; i < 4; i++) {
      p.box(a + 49 + i * 30, -b / 2, 16, 2, paint)
      p.box(a + 49 + i * 30, b / 2, 16, 2, paint)
    }
    p.box(a + 46, -b + 1, 110, 2, paint)
    p.box(a + 46, b - 3, 110, 2, paint)
    for (const q of [0, 1]) {
      g.save()
      g.translate(a + 66, -b * (0.24 + q * 0.48))
      p.path(paint, 0, -13, 0, -2, -5, -4, -2, 13, -2, 13, 2, -4, 2, -2, 5)
      if (q) p.path(paint, 0, 3, -2, 3, -9, -1, -8, 5, -16, 11, -8, 7, -9, 7, -2)
      g.restore()
    }
    g.restore()
  }
}
function sidewalk(p: Brush) {
  const { g } = p
  // Curb island corners and clipped concrete paving.
  const pts = [23, 0, 233, 0, 250, 17, 250, 181, 230, 200, 20, 200, 0, 180, 0, 23]
  p.path('#080f20', 0, ...pts)
  p.path('#3a537a', 4, ...pts, 23, 0)
  p.path('#243355', 1, ...pts, 23, 0)
  g.save()
  g.clip()
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 10; x++) {
      const xx = x * 25,
        yy = y * 20
      p.box(xx, yy, 24, 19, p.pick(['#1c2b46', '#1a2742', '#182a43', '#132441']))
      p.box(xx, yy, 24, 1, '#34456368')
      p.box(xx, yy, 1, 19, '#44567847')
      if (p.rand() < 0.21)
        p.path(
          '#050d2380',
          0.55,
          xx + p.rand(15),
          yy,
          xx + 11,
          yy + 7,
          xx + 8,
          yy + 9,
          xx + p.rand(18),
          yy + 19,
        )
    }
  for (const [x, y, w, h] of [
    [47, 10, 158, 7],
    [47, 183, 158, 7],
    [13, 41, 7, 116],
    [230, 41, 7, 116],
  ]) {
    p.box(x, y, w, h, '#655035')
    for (let i = 1; i < w; i += 3) for (let j = 1; j < h; j += 3) p.box(x + i, y + j, 2, 2, '#987649')
  }
  for (const x of [10, 232])
    for (const y of [68, 115]) {
      p.box(x, y, 8, 17, ink)
      for (let j = 0; j < 16; j += 3) p.box(x + 1, y + 1 + j, 6, 1, '#47526d')
    }
  g.restore()
}
function manhole(p: Brush, x: number, y: number) {
  const { g } = p
  g.save()
  g.translate(x, y)
  g.scale(1, 0.75)
  g.beginPath()
  g.arc(0, 0, 11, 0, tau)
  g.fillStyle = '#0a1429'
  g.fill()
  g.lineWidth = 1.4
  g.strokeStyle = '#2d4464'
  g.stroke()
  g.beginPath()
  g.arc(0, 0, 8, 0, tau)
  g.strokeStyle = '#20385b'
  g.stroke()
  for (let i = -5; i < 6; i += 3) p.box(-5, i, 10, 1, '#263657')
  g.restore()
}
function puddle(p: Brush, x: number, y: number, rx: number, ry: number, tint: string) {
  // Offset horizontal runs leave broken reflections on rough asphalt.
  const { g } = p
  const lit = p.rand() < 0.5
  const size = p.rand(0.65) + 0.15
  g.save()
  for (let i = -ry; i <= ry; i++) {
    const w = rx * Math.sqrt(1 - (i / ry) ** 2)
    const dx = Math.sin(i * 0.24) * rx * 0.2 + Math.sin(i * 0.07) * rx * 0.24 + p.rand(6)
    const left = x - w + dx
    p.box(left, y + i, w * 2, 1, '#060d2349')
    if (lit) {
      const col = tint + p.pick(['26', '12', '0d', '36', '12', '09', '17'])
      p.box(x - w * size * 0.7 + dx * 0.28 + p.rand(6), y + i, w * size * (1 + p.rand(0.5)), 1, col)
      if (p.rand() < 0.28) p.box(x - w * size * 0.8 + dx * 0.32, y + i, w * 0.09, 1, tint + '63')
    }
    if (p.rand() < 0.16) p.box(left, y + i, 4 + p.rand(12), 1, tint + '37')
    if (p.rand() < 0.08) p.box(left + w * 2 - 5, y + i, 2 + p.rand(14), 1, tint + '36')
    if (p.rand() < 0.2) p.box(x - w + p.rand(w), y + i, p.rand(w), 1, '#748ad928')
  }
  if (lit) glow(g, x, y, rx, tint, 0.11, ry / rx)
  g.restore()
}
function fracture(p: Brush, x: number, y: number, color: string, points: Fissure[]) {
  const { g } = p
  const ax = p.pick([-1, 1]),
    ay = p.pick([-1, 1])
  for (let i = 0; i < 15; i++) {
    const x1 = x + p.rand(12) * ax,
      y1 = y + (p.rand(16) - 5) * ay
    const power = Math.sin((i / 15) * Math.PI)
    p.path('#04031b', 3.8 * power + 0.8, x, y, x1, y1)
    p.path(color + '91', power * 1.8, x, y, x1, y1)
    p.path('#c8fbffb0', power * 0.69, x, y, x1, y1)
    if (p.rand() < 0.28) {
      const x2 = x - ax * p.rand(12),
        y2 = y + ay * p.rand(11)
      p.path('#050922', 2.2, x, y, x2, y2, x2 + ax * 2, y2 + ay * 7)
      p.path(color, 0.62, x, y, x2, y2, x2 + ax * 2, y2 + ay * 7)
    }
    if (i % 3 === 1) {
      points.push({ x, y, color })
      glow(g, x, y, p.rand(6) + 11, color, 0.27)
      p.box(x + p.rand(16) - 8, y + p.rand(14) - 7, 1, 1, color)
    }
    x = x1
    y = y1
  }
}
function signal(p: Brush, x: number, y: number, dir: number, offset: number, lamps: Lamp[]) {
  const { g } = p
  g.save()
  g.translate(x, y)
  g.scale(dir, 1)
  p.path('#0006179c', 0, -8, 2, 8, 2, 14, 35, 6, 34)
  p.box(-6, -5, 13, 8, ink)
  p.box(-5, -5, 10, 3, '#37486a')
  p.box(-3, -66, 6, 63, ink)
  p.box(-2, -66, 2, 62, '#263c5e')
  p.box(-2, -64, 1, 58, '#4f6385')
  p.box(-5, -22, 11, 21, ink)
  p.box(-4, -21, 8, 16, '#19304d')
  for (let j = 0; j < 3; j++) {
    p.path('#eaaa50', 0, -4, -21 + j * 5, 0, -21 + j * 5, 4, -18 + j * 5, 0, -18 + j * 5)
  }
  p.box(-2, -61, 59, 4, ink)
  p.box(-2, -61, 59, 1, '#4d709b')
  p.path(ink, 2, 1, -47, 20, -59)
  p.box(26, -65, 33, 15, '#41506c')
  p.box(25, -64, 35, 14, ink)
  p.box(26, -62, 33, 10, '#15223e')
  for (let i = 0; i < 3; i++) {
    p.box(28 + i * 10, -61, 8, 8, ink)
    p.box(29 + i * 10, -60, 6, 5, ['#491d39', '#543533', '#113a4e'][i])
  }
  g.restore()
  // Nameplates double as landmarks when circling the map.
  const name =
    dir > 0
      ? ['甲木路', '乙木路', '丙火路', '丁火路'][Math.floor(x / xStep) + 2]
      : ['子水街', '丑土街', '寅木街', '卯木街'][Math.floor(y / yStep) + 2]
  const xx = dir === 1 ? 5 : -39
  p.box(x + xx, y - 46, 35, 13, '#334d72')
  p.box(x + xx + 1, y - 45, 33, 11, '#133462')
  p.text(name, x + xx + 17.5, y - 39, 9, '#90ccdc')
  p.box(x + xx, y - 34, 35, 1, ink)
  lamps.push({ x: x + dir * 42, y: y - 57, dir, offset })
}
function barricade(p: Brush, x: number, y: number, w: number) {
  // Reflective cones and sagging warning tape.
  function cone(xx: number, yy: number) {
    p.box(xx - 8, yy, 16, 3, ink)
    p.box(xx - 6, yy - 1, 12, 2, '#ae3f29')
    p.path('#ed5a29', 0, xx - 5, yy, xx - 1, yy - 15, xx + 1, yy - 15, xx + 5, yy)
    p.box(xx - 2, yy - 10, 4, 3, '#ffdbb7')
    p.box(xx - 3, yy - 5, 6, 2, '#d8cac1')
    p.box(xx - 2, yy - 14, 1, 6, '#ff9860')
  }
  for (let i = 0; i < w; i++) {
    const yy = y - 11 + Math.sin((i * Math.PI) / w) * 4
    p.box(x + i, yy, 1, 5, ink)
    p.box(x + i, yy, 1, 4, '#cc9444')
    for (let j = 0; j < 4; j++) if ((i + j) % 9 < 4) p.box(x + i, yy + j, 1, 1, '#0f1424')
  }
  cone(x, y)
  cone(x + w, y)
}
function ground(lamps: Lamp[], fissures: Fissure[]) {
  const g = layer(aw, ah),
    p = new Brush(g)
  g.translate(aw / 2, ah / 2)
  p.box(-aw / 2, -ah / 2, aw, ah, '#121e37')
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const x = i * xStep,
        y = j * yStep
      g.save()
      g.translate(x, y)
      markings(p, 147, 108)
      g.rotate(Math.PI / 2)
      markings(p, 108, 147)
      g.rotate(-Math.PI / 2)
      g.translate(147, 108)
      sidewalk(p)
      g.restore()
      manhole(p, x - 88, y + 49)
      manhole(p, x + 208, y - 35)
      for (let k = 0; k < 34; k++) {
        const l = p.rand(xStep),
          t = p.rand(yStep)
        p.box(x + l, y + t, p.rand(60), p.rand(6), '#020d2235')
        if (k % 2) p.box(x + l, y + t, 1, 1 + p.rand(55), '#06112654')
      }
      glow(g, x - 200, y + 137, 194, '#106efa', 0.14)
      glow(g, x + 196, y - 105, 208, '#f61790', 0.13)
    }
  // Wet tar grain and paint erosion.
  for (let k = 0; k < 125000; k++) {
    const x = p.rand(aw) - aw / 2,
      y = p.rand(ah) - ah / 2
    p.box(x, y, p.rand(4) + 0.8, 1, p.pick(['#070b254a', '#080d1c7a', '#88b4e61b', '#549af319']))
    if (!(k % 18)) p.box(x, y, 4 + p.rand(10), 1, '#0a143548')
  }
  for (let i = -2; i <= 1; i++)
    for (let j = -2; j <= 1; j++) {
      const x = i * xStep,
        y = j * yStep
      for (let k = 0; k < 15; k++) {
        const l = x + p.rand(xStep),
          t = y + p.rand(yStep)
        if (Math.abs(l) < 80 && Math.abs(t) < 58) continue
        puddle(
          p,
          l,
          t,
          18 + p.rand(41),
          12 + Math.round(p.rand(50)),
          p.pick([cyan, purple, pink, '#87abff']),
        )
      }
      const flip = (i + j) % 2 === 0
      signal(p, x + 163, y + 124, 1, flip ? 2 : 6, lamps)
      signal(p, x + 381, y + 292, -1, flip ? 6 : 2, lamps)
      barricade(p, x + 162, y + 288, 68)
      barricade(p, x + 316, y + 122, 57)
      const fx = x + 55 + p.rand(100)
      fracture(p, fx, y + 54, flip ? purple : cyan, fissures)
      fracture(p, x + 420, y + 337, flip ? cyan : purple, fissures)
      fracture(p, x + 212, y + 190, flip ? '#bd57ff' : cyan, fissures)
    }
  const ads = ['灯火', '药局', '拉面', '便利店', '电器', '剧场']
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const x = i * xStep,
        y = j * yStep
      reflection(p, x + 214, y - 25, ads[i + 2 * j + 3] ?? '夜市', pink)
      reflection(p, x - 217, y - 69, ads[3 + i - j], cyan)
      reflection(p, x + 71, y - 156, ads[2 + j - i], purple)
    }
  border(p)
  for (let i = lamps.length - 1; i >= 0; i--) {
    const lamp = lamps[i]
    if (Math.abs(lamp.x) > 725 || lamp.y > 525 || lamp.y < -583) lamps.splice(i, 1)
  }
  for (let i = fissures.length - 1; i >= 0; i--) {
    const point = fissures[i]
    if (Math.abs(point.x) > 725 || Math.abs(point.y) > 525) fissures.splice(i, 1)
  }
  g.setTransform(1, 0, 0, 1, 0, 0)
  p.box(0, 0, aw, ah, '#030d2524')
  return g.canvas
}
// Reflect a vertical shop sign with a separate horizontal displacement per scanline.
function reflection(p: Brush, x: number, y: number, name: string, color: string) {
  const { g } = p
  const strip = layer(28, 92)
  new Brush(strip).sign(4, 3, 20, name, color)
  glow(g, x, y, 46, color, 0.13, 1.63)
  g.save()
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 85; i++) {
    if (p.rand() < 0.2) continue
    const k = 1.5 + 0.6 * Math.sin(i * 0.23)
    const shift = Math.round(Math.sin(i * 0.56) * k + p.rand(7))
    g.globalAlpha = 0.035 + p.rand(0.19)
    g.drawImage(strip.canvas, 0, 84 - i, 28, 1, x - 22 + shift, y - 47 + i, 35, 1)
    if (p.rand() < 0.4) p.box(x - 26 + shift + p.rand(24), y - 47 + i, 3 + p.rand(12), 1, color + 'aa')
  }
  g.restore()
}
function shopWall(p: Brush, x: number, y: number, w: number, title: string, c: string) {
  const { g } = p
  g.save()
  g.translate(x, y)
  p.box(0, -245, w, 205, '#091427')
  for (let storey = 0; storey < 3; storey++) {
    const py = -130 - storey * 53
    p.box(1, py, w - 2, 49, '#101d3b')
    p.box(4, py, w - 7, 1, '#223456')
    for (let xx = 8; xx < w - 12; xx += 21) {
      p.box(xx - 1, py + 5, 19, 34, ink)
      p.box(xx, py + 6, 17, 30, p.pick(['#25395c', '#173456', '#244477', c + '59']))
      p.box(xx, py + 8, 17, 15, p.pick(['#040d2259', '#09122a72', c + '36']))
      p.box(xx, py + 13, 17, 1, ink)
      p.box(xx + 8, py + 6, 1, 30, ink)
      p.box(xx - 1, py + 39, 19, 1, '#20355d')
    }
    p.box(6, py + 27, 35, 16, '#162138')
    p.box(6, py + 27, 34, 1, '#366185')
    for (let k = 0; k < 5; k++) p.box(10, py + 30 + k * 2, 26, 1, ink)
    p.box(0, py + 47, w, 1, '#263867')
  }
  p.box(0, -75, w, 75, ink)
  p.box(3, -72, w - 6, 67, '#1d3053')
  p.box(7, -71, w - 14, 65, ink)
  const door = p.rand() < 0.3
  if (door) {
    p.box(9, -49, w - 18, 41, '#1b2540')
    for (let yy = -45; yy < -7; yy += 3) p.box(9, yy, w - 18, 1, '#33456a')
    p.box(9, -10, w - 18, 2, '#435072')
  } else {
    for (let xx = 9; xx < w - 15; xx += 18) {
      p.box(xx, -49, 16, 40, p.grad(-49, 40, c + '96', '#162046', '#151d39'))
      p.box(xx, -46, 16, 1, c)
      p.box(xx, -42, 2, 33, '#6fafe044')
      p.box(xx, -32, 16, 2, ink)
      if (p.rand() < 0.45) p.box(xx + 3, -29, 9, 13, c + '70')
      for (let j = 0; j < 6; j++) p.box(xx + p.rand(12), -13 - p.rand(6), 2, 5, '#071327')
    }
  }
  p.box(3, -74, w - 6, 22, c)
  p.box(4, -73, w - 8, 20, ink)
  p.box(6, -72, w - 12, 18, c + '44')
  p.text(title, w / 2, -63, 15, '#e2eeff')
  p.box(1, -78, w - 2, 4, ink)
  p.box(4, -79, w - 8, 1, '#395783')
  p.box(1, -52, w - 2, 4, ink)
  p.box(3, -50, w - 6, 1, c)
  for (let j = 0; j < 4; j++) p.box(2, -42 + j * 9, 3, 5, '#41587f')
  glow(g, w / 2, -63, w * 0.62, c, 0.36, 0.45)
  glow(g, w / 2, 4, w * 0.65, c, 0.23, 0.84)
  puddle(p, w / 2, 30, w * 0.4, 29, c)
  g.restore()
}
function roof(p: Brush, x: number, y: number, w: number, h: number) {
  p.box(x, y, w - 1, h - 1, '#1a3050')
  p.box(x + 2, y + 3, w - 6, h - 7, '#0d1c33')
  p.box(x + 5, y + 6, w - 12, h - 14, '#10213a')
  for (let i = 0; i < 9; i++)
    p.box(x + 5 + p.rand(w * 0.6), y + 6 + p.rand(h - 18), p.rand(w * 0.3), 2, '#162743')
  p.box(x + 15, y + 30, w - 16, 2, ink)
  p.box(x + 15, y + 30, 2, h - 30, ink)
  p.box(x + 17, y + 30, 1, h - 30, '#344766')
  for (let i = 0; i < 2; i++) {
    const left = x + 21 + 36 * i
    p.box(left, y + 18, 31, 31, ink)
    p.box(left, y + 14, 31, 30, '#233555')
    p.box(left + 1, y + 15, 30, 1, '#3b5780')
    p.box(left + 3, y + 18, 25, 23, ink)
    for (let j = 0; j < 6; j++) p.box(left + 4 + j * 4, y + 18, 2, 23, '#192743')
  }
}
function border(p: Brush) {
  const { g } = p
  const names = [
    '灵 视 眼 镜',
    '夜 行 便 利 店',
    '浪 潮 音 像',
    '七 星 药 房',
    '青 龙 食 堂',
    '无 限 网 咖',
  ]
  for (const side of [-1, 1]) {
    g.save()
    g.scale(side, side)
    g.translate(0, -554)
    p.box(-aw / 2, -300, aw, 300, '#040b1b')
    for (let i = -6; i <= 6; i++) {
      const x = i * 118
      if (side === 1) shopWall(p, x - 58, 0, 116, names[(i + 6) % 6], p.pick([cyan, pink, '#9f4aff']))
      else {
        roof(p, x - 58, -235, 116, 134)
        p.box(x - 58, -100, 116, 95, '#0f1934')
        p.box(x - 58, -87, 116, 72, '#1a2a48')
        p.box(x - 57, -85, 114, 70, '#131f39')
        p.box(x - 56, -85, 112, 65, '#172641')
        for (let j = 0; j < 6; j++) p.box(x - 42, -59 + j * 5, 31, 3, ink)
        p.box(x - 57, -13, 114, 2, i % 2 === 0 ? cyan : pink)
        glow(g, x, -6, 73, i % 2 === 0 ? cyan : pink, 0.28, 0.76)
      }
    }
    // End-of-map guard rail at the edge of playable space.
    for (let k = -730; k < 731; k += 73) barricade(p, k, 21, 73)
    g.restore()
    g.save()
    g.scale(side, side)
    p.box(746, -ah / 2, 435, ah, '#040c1d')
    p.box(740, -ah / 2, 4, ah, '#2e4160')
    for (let y = -880; y < 876; y += 98) {
      const neon = p.pick([cyan, pink, '#9f4aff'])
      roof(p, 857, y, 206, 96)
      p.box(747, y, 112, 93, '#111f39')
      p.box(747, y, 16, 93, '#172444')
      p.box(748, y + 3, 3, 87, neon)
      p.box(736, y - 5, 44, 14, ink)
      p.box(736, y - 6, 44, 1, '#20365b')
      for (let i = 0; i < 6; i++) p.box(763, y + 26 + i * 6, 80, 3, '#081328')
      glow(g, 746, y + 41, 76, neon, 0.29)
      if (y % 3 === 0 && Math.abs(y + 39) < 483) puddle(p, 701, y + 39, 26, 39, neon)
    }
    g.restore()
  }
}

function ripples(g: Ctx, w: number, h: number, t: number, top: number, cx = 0, cy = 0) {
  g.save()
  g.lineWidth = 1
  const step = 0.754877666,
    step2 = 0.56984029
  const spanY = h - top + 8,
    spanX = w + 18
  const offX = spanX - (Math.round(cx) % spanX),
    offY = spanY - (Math.round(cy) % spanY)
  for (let i = 0; i < 99; i++) {
    const tick = t * 2.13 + i * 0.526,
      age = tick % 1,
      index = Math.floor(tick)
    const x = ((((i * step + index * 0.21) % 1) * spanX + offX) % spanX) - 9
    const y = top + ((((i * step2 + index * 0.43) % 1) * spanY + offY) % spanY) - 4
    g.globalAlpha = 0.45 * (1 - age)
    g.strokeStyle = i % 6 === 1 ? '#fc8eff' : '#83dcff'
    const r = 1 + age * 8
    g.beginPath()
    g.ellipse(x, y, r, r * 0.26, 0, 0.5, 2.7)
    g.moveTo(x + r * Math.cos(3.7), y + r * 0.26 * Math.sin(3.7))
    g.ellipse(x, y, r, r * 0.26, 0, 3.7, 5.8)
    g.stroke()
  }
  g.restore()
}

export class Street {
  private skyline?: HTMLCanvasElement
  private pavement?: HTMLCanvasElement
  private lamps: Lamp[] = []
  private fissures: Fissure[] = []

  menu(ctx: Ctx, w: number, h: number, t: number) {
    this.skyline ??= skyline()
    ctx.save()
    ctx.imageSmoothingEnabled = false
    const scale = Math.max(w / 800, h / 450)
    ctx.translate(Math.round((w - 800 * scale) * 0.6), Math.round((h - 450 * scale) * 0.28))
    ctx.scale(scale, scale)
    ctx.drawImage(this.skyline, 0, 0)
    glow(ctx, 483, 95, 86, cyan, 0.085 + 0.045 * Math.sin(t * 1.7))
    glow(ctx, 334, 155, 33, pink, Math.sin(t * 19) > 0.88 ? 0.12 : 0.4)
    glow(ctx, 667, 128, 30, pink, 0.18 + 0.15 * Math.cos(t * 3))
    glow(ctx, 485, 267, 94, '#56f7ff', 0.2 + 0.14 * Math.sin(t * 1.1), 0.14)
    ripples(ctx, 800, 450, t, 282)
    ctx.restore()
  }

  draw(ctx: Ctx, w: number, h: number, cx: number, cy: number, t: number) {
    this.pavement ??= ground(this.lamps, this.fissures)
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = '#040b1b'
    ctx.fillRect(0, 0, w, h)
    ctx.translate(Math.round(w / 2 - cx), Math.round(h / 2 - cy))
    ctx.scale(2, 2)
    ctx.drawImage(this.pavement, -aw / 2, -ah / 2)
    for (const { x, y, dir, offset } of this.lamps) {
      if (Math.abs(2 * x - cx) > w * 0.5 + 134 || Math.abs(2 * y - cy) > h * 0.5 + 315) continue
      const phase = (t + offset) % 8
      const color = phase > 4 ? '#ff2041' : phase > 3 ? '#ffae20' : '#1afeda'
      const xx = x + (phase > 4 ? -10 : phase > 3 ? 0 : 10) * dir
      const power = Math.sin(t * 21 + x) > 0.97 ? 0.54 : 0.88
      ctx.fillStyle = color
      ctx.fillRect(xx - 3, y - 3, 6, 5)
      ctx.fillStyle = '#fff9e8'
      ctx.fillRect(xx - 2, y - 2, 3, 2)
      glow(ctx, xx, y, 21, color, power)
      glow(ctx, xx, y, 26, color, 0.42, 0.11)
      glow(ctx, xx, y + 90, 42, color, 0.19, 1.43)
      ctx.fillStyle = color + '45'
      for (let j = 0; j < 18; j++) {
        const q = Math.round(4 * Math.sin(j + t * 1.4))
        ctx.fillRect(xx + q - 2, y + 61 + j * 3, (j % 5) + 2, 1)
      }
    }
    ctx.globalCompositeOperation = 'lighter'
    for (const { x, y, color } of this.fissures) {
      if (Math.abs(2 * x - cx) > w * 0.5 + 50 || Math.abs(2 * y - cy) > h * 0.5 + 60) continue
      const a = (Math.sin(0.1 * x + t * 3) + 1) * 0.5
      glow(ctx, x, y, 14, color, 0.26 * a, 0.62)
      const f = (t * 0.88 + Math.abs(x)) % 1
      ctx.fillStyle = color
      ctx.globalAlpha = (1 - f) * a
      ctx.fillRect(Math.floor(x + 3 * Math.sin(t * 3 + x)), Math.floor(y - 21 * f), 1, 2)
      ctx.globalAlpha = 1
    }
    ctx.restore()
    ripples(ctx, w, h, t, 0, cx, cy)
  }
}
