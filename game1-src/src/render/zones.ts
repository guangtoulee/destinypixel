// Menu art uses an 800 × 450 perspective painted in layers. In play the
// orthographic atlas is rasterised at 2 world units per pixel. All texture
// variation uses Brush's local generator so map choice never changes combat RNG.
import { Brush, glow, layer } from './street'

type Ctx = CanvasRenderingContext2D
type Beacon = { x: number; y: number; size: number; color: string }
type Scenic = { image: HTMLCanvasElement; lights: Beacon[] }
const pi = Math.PI,
  tau = 2 * pi
const dark = '#070d1c',
  warm = '#ff8b36',
  aqua = '#42ffe6'
const wide = 1216,
  tall = 960
const red = '#ff4329',
  gold = '#ffb45a'
const r = Math.round

class Scene extends Brush {
  lights: Beacon[] = []
  point(x: number, y: number, size: number, color: string, bright = 0.65) {
    glow(this.g, x, y, size, color, bright)
    const m = this.g.getTransform()
    this.lights.push({
      x: m.a * x + m.c * y + m.e,
      y: m.b * x + m.d * y + m.f,
      size: size * Math.hypot(m.a, m.b),
      color,
    })
  }
  stamp(x: number, y: number, scale: number, paint: () => void, flip = 1) {
    this.g.save()
    this.g.translate(r(x), r(y))
    this.g.scale(scale * flip, scale)
    paint()
    this.g.restore()
  }
  disc(x: number, y: number, rx: number, ry: number, c: string) {
    for (let i = -Math.floor(ry); i <= ry; i++) {
      const dx = r(rx * Math.sqrt(1 - (i / (ry + 0.4)) ** 2))
      this.box(x - dx, y + i, dx * 2 + 1, 1, c)
    }
  }
  cable(x: number, y: number, endX: number, endY: number, sag: number, c: string, width = 1) {
    const path: number[] = []
    for (let i = 0; i <= 20; i++) {
      const u = i / 20
      path.push(x + (endX - x) * u, y + (endY - y) * u + sag * 4 * u * (1 - u))
    }
    this.path(c, width, ...path)
  }
  reflect(x: number, y: number, h: number, w: number, c: string, strength = 1) {
    glow(this.g, x, y + h * 0.5, w, c, 0.18 * strength, (h / w) * 0.8)
    this.g.save()
    for (let i = 0; i < h; i++) {
      this.g.globalAlpha = this.rand(0.57) * strength
      const a = w * (0.4 + Math.sin((i / h) * pi) * 0.45)
      this.box(x + Math.sin(i * 0.4) * 3 + this.rand(a) - 0.74 * a, y + i, this.rand(a * 0.65) + 1, 1, c)
    }
    this.g.restore()
  }
}

function sky(p: Scene, port: boolean) {
  const colors = port
    ? ['#020f26', '#0e3d58', '#26869a', '#a9edc7']
    : ['#271538', '#842944', '#f6693d', '#ffb356']
  p.box(0, 0, 800, 450, p.grad(0, 245, ...colors))
  const x = port ? 454 : 448,
    y = port ? 96 : 116,
    rad = port ? 38 : 52,
    tone = port ? '#95fff5' : '#ffb843'
  glow(p.g, x, y, 202, tone, 0.45)
  for (let i = 0; i < 300; i++) p.box(p.rand(800), p.rand(185), p.rand() < 0.15 ? 2 : 1, 1, '#e7ffff66')
  p.disc(x, y, rad, rad, port ? '#cdfffb' : '#ffeb99')
  for (let i = 0; i < 64; i++) {
    const a = p.rand(tau),
      d = p.rand(rad * 0.8)
    p.disc(x + Math.cos(a) * d, y + Math.sin(a) * d, p.rand(5), p.rand(3), port ? '#3fa9c02d' : '#ff692017')
  }
  glow(p.g, x, y, rad * 2.1, tone, 0.67)
  for (let i = 0; i < 51; i++) {
    const a = p.rand(890) - 100,
      b = p.rand(164) + 7,
      width = p.rand(124) + 26
    const color = port
      ? p.pick(['#9cfffd1d', '#0e214938', '#d8fafe23'])
      : p.pick(['#ffcb792e', '#781b4736', '#44244232'])
    for (let j = 0; j < 16; j++) {
      const k = p.rand(width)
      p.box(
        a + k,
        b - Math.sin((pi * k) / width) * p.rand(14),
        p.rand(width * 0.45) + 3,
        1 + p.rand(3),
        color,
      )
    }
    p.box(a + width * 0.33, b + 3, width * 0.66, 1, port ? '#c6fff941' : '#ffe29855')
  }
  // Four bands of ridges and mist.
  for (let d = 0; d < 4; d++) {
    let step = 0
    const color = (
      port ? ['#3a8897', '#25677c', '#174968', '#112940'] : ['#ca4d42', '#9d374b', '#632a48', '#361b36']
    )[d]
    for (let k = 0; k < 800; k++) {
      step = step * 0.971 + p.rand(3) - 1.5
      const yy = 170 + d * 20 + Math.sin(k * 0.024 - d * 1.41) * 17 + Math.cos(k * 0.071 + d * 5) * 5 + step
      p.box(k, yy, 1, 259 - yy, color)
      if (!port && p.rand() < 0.1) p.box(k, yy - p.rand(5), 1, 10, color)
    }
    p.box(0, 120 + d * 22, 800, 87, p.grad(120 + d * 22, 87, tone + '00', tone + '82'))
  }
}

function crane(p: Scene, x: number, y: number, size: number, flip: number) {
  p.stamp(
    x,
    y,
    size,
    () => {
      const a = '#0b253a',
        b = '#3c7887'
      for (const sign of [-1, 1]) {
        p.path(a, 7, 22 * sign, 0, 6 * sign, -58, 6 * sign, -88)
        p.path(b, 1, 22 * sign + 3, 0, 6 * sign + 3, -58, 6 * sign + 3, -88)
      }
      for (let i = 0; i < 5; i++) p.path(a, 2, -6 - i * 3, -62 + i * 12, 9 + i * 3, -50 + i * 12)
      p.box(-22, -44, 45, 6, a)
      p.box(-24, -46, 49, 1, b)
      p.box(-8, -93, 17, 9, a)
      p.box(-14, -82, 28, 13, a)
      p.box(-11, -79, 10, 6, b)
      p.box(-12, -78, 7, 4, '#ffc579')
      p.path(a, 3, -10, -85, 0, -121, 14, -89)
      p.path(a, 1, -27, -83, 0, -121, 96, -81)
      p.path(a, 1, 0, -121, 57, -85)
      p.box(-30, -89, 128, 2, a)
      p.box(-30, -92, 128, 1, b)
      p.box(-30, -82, 128, 3, a)
      p.box(-29, -88, 19, 19, a)
      for (let i = -29; i < 98; i += 8) p.path(a, 1, i, -88, i + 4, -81, i + 8, -88)
      p.box(69, -81, 14, 5, a)
      p.box(72, -81, 1, 34, a)
      p.box(79, -81, 1, 34, a)
      p.path(a, 1, 72, -48, 63, -42, 88, -42, 79, -48)
      p.box(61, -42, 30, 12, '#5f343f')
      for (let i = 63; i < 91; i += 3) p.box(i, -41, 1, 10, '#2f2639')
      for (const i of [-21, 21]) p.box(i - 5, -5, 11, 5, a)
      p.box(-1, -123, 3, 2, '#ffd991')
      p.point(0, -123, 10, red)
      p.box(96, -90, 3, 2, '#feffd7')
      p.point(97, -89, 10, red)
    },
    flip,
  )
}

function freighter(p: Scene, x: number, y: number, scale: number) {
  p.stamp(x, y, scale, () => {
    p.path('#0b1d33', 0, -125, -26, 75, -23, 94, -32, 123, -32, 107, -5, 90, 0, -112, 0)
    p.box(-114, -7, 221, 4, '#753336')
    p.box(-113, -4, 211, 2, '#3a3342')
    p.box(-118, -25, 211, 1, '#80c7c1')
    p.box(-99, -56, 36, 31, '#20374b')
    p.box(-101, -53, 40, 4, '#7bb2ac')
    p.box(-105, -62, 46, 11, '#1b384a')
    for (let i = 0; i < 9; i++) p.box(-102 + i * 5, -60, 3, 4, p.pick(['#ffcf8b', '#abeeee', '#246788']))
    p.box(-99, -66, 33, 4, '#061733')
    p.box(-80, -91, 2, 28, '#0f283a')
    p.box(-94, -82, 26, 2, '#0f283a')
    p.box(-96, -72, 21, 2, '#0f283a')
    p.box(-80, -91, 2, 2, '#ffd6a3')
    p.point(-79, -91, 9, red)
    p.box(-51, -69, 11, 32, '#162b3e')
    p.box(-51, -64, 11, 5, '#bb4731')
    for (let i = 0; i < 7; i++) {
      const left = -56 + i * 20
      for (let j = 0; j < 2 + (i % 3); j++) {
        p.box(left, -26 - j * 8 - 8, 19, 8, p.pick(['#8d413c', '#196473', '#306f88', '#8d674e']))
        p.box(left, -27 - j * 8, 19, 1, '#07182d')
        for (let k = 1; k < 19; k += 3) p.box(left + k, -32 - j * 8, 1, 6, '#1221438c')
      }
    }
    p.box(104, -61, 1, 30, '#0b1d32')
    p.box(94, -51, 18, 1, '#0b1d32')
    p.box(103, -63, 3, 3, '#b7fff8')
    p.point(104, -62, 12, aqua)
    for (let i = 0; i < 17; i++) p.box(i * 13 - 109, -18, 3, 1, i % 5 ? '#586573' : '#e6cb8c')
  })
}

function dockLamp(p: Scene, x: number, y: number, scale: number, side: number, amber = false) {
  p.stamp(
    x,
    y,
    scale,
    () => {
      const color = amber ? gold : aqua
      p.box(-6, -5, 13, 6, dark)
      p.box(-3, -45, 7, 42, '#191f2c')
      p.box(-2, -45, 1, 40, '#5b7b82')
      p.box(-3, -18, 7, 2, '#f3883a')
      p.box(-2, -88, 4, 63, '#0a1a29')
      p.box(1, -88, 1, 61, '#64a69f')
      p.path(dark, 2, 0, -66, 17, -86)
      p.box(-3, -89, 28, 5, '#132432')
      p.box(-3, -90, 29, 2, '#7a8f8c')
      p.box(19, -85, 3, 5, '#0c1b32')
      p.path('#0b1527', 0, 11, -77, 18, -82, 23, -82, 30, -77, 30, -73, 11, -73)
      p.box(13, -74, 15, 3, '#d4ffff')
      p.box(15, -71, 11, 2, color)
      p.box(-3, -91, 6, 4, '#d39145')
      p.path(p.grad(-73, 73, color + '40', color + '00'), 0, 13, -72, 28, -72, 49, 0, -8, 0)
      p.point(20, -72, 32, color, 0.68)
      glow(p.g, 20, 0, 56, color, 0.4, 0.52)
    },
    side,
  )
}

function pierPost(p: Scene, x: number, y: number, size: number) {
  p.stamp(x, y, size, () => {
    p.box(-7, -31, 14, 32, '#091326')
    p.box(-5, -29, 9, 29, '#253041')
    p.box(-4, -29, 2, 28, '#4b5260')
    p.box(-7, -16, 14, 7, '#162335')
    for (let i = 0; i < 4; i++) p.box(-8, -16 + i * 2, 15, 1, '#9c724b')
    p.box(-8, -32, 16, 4, '#13213a')
    p.box(-6, -32, 12, 1, '#8ea498')
    p.box(-5, -31, 4, 1, '#9ce4ec')
    p.box(-7, -23, 14, 3, '#ae582e')
  })
}

function ocean(p: Scene, y: number, height: number, width = 800) {
  p.box(0, y, width, height, p.grad(y, height, '#367e87', '#103d5b', '#0b263e', '#061828'))
  for (let i = 0; i < width * height * 0.025; i++) {
    const a = p.rand(width),
      b = p.rand(height)
    p.box(a, y + b, 3 + p.rand(21), 1, p.pick(['#4de4d93c', '#c6fff32c', '#0b14294d', '#33699c62']))
  }
}

function harborMenu(p: Scene) {
  sky(p, true)
  ocean(p, 246, 204)
  for (let x = 0; x < 810; x += 31) {
    const h = 15 + p.rand(28)
    p.box(x, 245 - h, 32, h, '#163748')
    p.box(x, 245 - h, 28, 1, '#479b9e')
    for (let k = 0; k < 6; k++)
      for (let j = 0; j < 3; j++)
        if (p.rand() < 0.6)
          p.box(x + k * 5, 248 - h + j * 5, 3, 2, p.pick(['#ffc768', '#81ede4', '#2a6d73']))
    p.reflect(x, 247, p.rand(75) + 36, 5, p.pick([gold, aqua]), 0.55)
  }
  for (let i = 0; i < 7; i++) crane(p, 120 + i * 91, 240, p.rand(0.38) + 0.45, i % 2 ? 1 : -1)
  glow(p.g, 466, 212, 250, '#56f8e0', 0.39, 0.32)
  freighter(p, 480, 266, 0.93)
  crane(p, 269, 259, 1.55, 1)
  crane(p, 770, 257, 1.97, -1)
  p.box(0, 242, 800, 43, p.grad(242, 43, '#83ead400', '#83ead44a', '#83ead400'))
  for (const x of [246, 319, 406, 482, 578, 637, 679, 759]) p.reflect(x, 264, 156, 14, p.pick([aqua, gold]))
  // Perspective wooden jetty. The converging edges keep the horizon visible around the character.
  const vx = 520
  const edge = (y: number) => 18 + (y - 272) * 2.3
  for (let i = 0, y = 272; y <= 450; i++) {
    const h = 1 + Math.floor((y - 271) * 0.155),
      next = y + h
    p.path(
      p.pick(['#212e39', '#192634', '#192d39', '#1f3742']),
      0,
      vx - edge(y),
      y,
      vx + edge(y),
      y,
      vx + edge(next),
      next,
      vx - edge(next),
      next,
    )
    p.box(vx - edge(y), y, edge(y) * 2, 1, '#081225')
    p.box(vx - edge(y), y + 1, edge(y) * 2, 1, '#6896a58a')
    for (let j = 0; j < 120; j++) {
      const x = vx + p.rand(edge(y) * 2) - edge(y)
      p.box(
        x,
        y + 1 + p.rand(h - 1),
        p.rand(Math.min(22, vx + edge(y) - x)),
        1,
        p.pick(['#0b1b2e7c', '#76bfc045']),
      )
    }
    y = next
  }
  p.reflect(526, 274, 179, 42, aqua, 0.55)
  for (const side of [-1, 1]) {
    for (const ratio of [0.65, 0.7, 0.98, 1])
      p.path(
        ratio === 0.7 ? '#61939f' : '#091423',
        ratio === 0.65 ? 4 : 2,
        vx + side * ratio * 18,
        272,
        vx + side * ratio * edge(450),
        450,
      )
    let prev = { x: vx + side * 19, y: 265 }
    for (const k of [4, 9, 17, 29, 49, 82, 134]) {
      const s = (k + 6) / 54,
        x = vx + side * edge(272 + k),
        y = 272 + k
      p.cable(prev.x, prev.y, x, y - 19 * s, s * 12, '#07192b', 0.5 + s * 2)
      p.cable(prev.x, prev.y + 5 * s, x, y - 12 * s, s * 11, '#07192b', 0.6 + s)
      if (k === 82 || k === 29) {
        dockLamp(p, x, y, s, -side, k === 82)
        p.reflect(x - 20 * side * s, y, 120 * s, 17 * s, k === 82 ? gold : aqua, 0.7)
      }
      pierPost(p, x, y, s)
      prev = { x, y: y - 19 * s }
    }
  }
  // Lighthouse and its two red warning bands.
  p.stamp(404, 246, 1, () => {
    p.path('#222b3e', 0, -19, 0, -10, -83, 10, -83, 19, 0)
    p.path('#5f969c', 0, 4, -82, 10, -82, 18, -4, 4, -4)
    for (const y of [-34, -64]) p.box(-13, y, 27, 8, '#a75145')
    p.box(-16, -87, 32, 5, dark)
    p.box(-8, -101, 16, 14, '#fffca4')
    p.box(-2, -103, 2, 16, '#22314a')
    p.path(dark, 0, -13, -101, 0, -111, 13, -101)
    p.box(0, -117, 1, 9, dark)
    p.point(0, -94, 29, gold)
  })
  p.box(0, 317, 800, 133, p.grad(317, 133, '#03071c00', '#040a2091'))
}

function lantern(p: Scene, x: number, y: number, size: number) {
  p.stamp(x, y, size, () => {
    p.box(-1, -20, 2, 10, '#5d1926')
    p.box(-5, -12, 11, 4, '#331121')
    p.disc(0, 0, 9, 10, '#bb2125')
    p.disc(0, -2, 7, 8, '#fb4a21')
    p.disc(-1, -1, 5, 8, '#ff8832')
    p.disc(-1, -2, 3, 6, '#ffcf52')
    for (let i = -8; i < 9; i += 4) p.box(-7, i, 15, 1, '#aa391866')
    p.box(-4, 10, 9, 3, '#4d171c')
    p.box(-4, 10, 9, 1, '#ffad48')
    p.box(-1, 13, 2, 4, '#e96427')
    p.box(-2, 17, 5, 6, '#d02b22')
    p.box(-1, 17, 1, 6, '#ff942c')
    p.point(0, 0, 24, red, 0.54)
  })
}

function eaves(p: Scene, x: number, y: number, s: number) {
  // Upturned tiled roof, painted row by row to keep the stepped edges.
  p.stamp(x, y, s, () => {
    p.box(-56, -4, 112, 13, '#401425')
    for (let k = -54; k < 57; k += 6) {
      p.box(k, 1, 4, 8, '#741d21')
      p.box(k + 1, 1, 1, 7, '#de7638')
      p.box(k - 1, 7, 5, 2, '#30142a')
    }
    p.box(-57, 4, 114, 2, '#402137')
    p.box(-57, 4, 114, 1, '#ffab5c')
    for (let i = -73; i <= 73; i++) {
      const d = Math.abs(i)
      const top = -26 + Math.max(d - 36, 0) * 0.66 - Math.pow(d / 73, 9) * 11
      const bottom = 3 - Math.pow(d / 73, 6) * 16
      p.box(
        i,
        top,
        1,
        Math.max(1, bottom - top),
        i % 4 === 0 ? '#13203a' : i % 4 === 1 ? '#38405b' : '#29283f',
      )
      p.box(i, top, 1, 2, '#ff9450')
      p.box(i, top + 2, 1, 2, '#8f3e3c')
      p.box(i, bottom - 2, 1, 3, '#180d22')
      p.box(i, bottom, 1, i % 5 === 0 ? 3 : 1, '#d96936')
    }
    for (const sign of [-1, 1]) {
      p.path('#1b1328', 3, sign * 69, -10, sign * 76, -17, sign * 76, -22)
      p.path('#ffc17d', 1, sign * 66, -12, sign * 76, -19, sign * 76, -23)
      p.path('#301325', 3, sign * 32, -25, sign * 39, -28, sign * 42, -35)
      p.box(sign * 41 - 1, -35, 4, 2, '#ffcf7e')
    }
    p.box(-37, -28, 74, 2, '#261b2d')
    p.box(-37, -29, 74, 1, '#ffad6b')
  })
}

function pavilion(p: Scene, x: number, y: number, scale: number, floors: number) {
  p.stamp(x, y, scale, () => {
    for (let i = 0; i < floors; i++) {
      const s = 1 - i * 0.08
      p.stamp(0, -i * 50, s, () => {
        p.box(-53, -54, 106, 54, '#1d1023')
        p.box(-48, -36, 96, 28, '#501729')
        for (let j = -4; j <= 4; j++) {
          const q = j * 10
          p.box(q - 4, -34, 8, 24, p.pick(['#e35624', '#8e2824', '#d33a1e', '#44162b', '#ee7630']))
          p.box(q - 3, -33, 5, 18, p.pick(['#ffb14a', '#f77319', '#541531', '#ff7930']))
          p.box(q, -35, 1, 26, '#601326')
          p.box(q - 5, -29, 10, 1, '#621527')
          p.box(q - 5, -18, 10, 2, '#391222')
        }
        for (const j of [-51, -19, 19, 51]) {
          p.box(j - 4, -45, 8, 46, '#4d1323')
          p.box(j - 4, -44, 2, 45, '#ce4126')
          p.box(j - 5, -9, 10, 3, '#bb6437')
        }
        p.box(-61, -3, 122, 4, '#281128')
        p.box(-61, -4, 122, 1, '#bb4a24')
        eaves(p, 0, -48, 1)
        if (i + 1 === floors) {
          p.box(-1, -106, 3, 31, '#281327')
          for (let a = 0; a < 4; a++) p.disc(0, -82 - a * 5, 6 - a, 1, '#542027')
          p.disc(0, -107, 2, 3, gold)
        }
      })
    }
  })
}

function maple(p: Scene, x: number, y: number, s: number, flip: number) {
  p.stamp(
    x,
    y,
    s,
    () => {
      p.path('#1b1025', 0, -15, 2, 1, -49, -9, -99, 5, -139, 2, -88, 14, -46, 8, -11, 13, 0)
      p.path('#87302b', 2, 12, -4, 12, -38, 6, -58, 1, -79)
      p.path('#1d1425', 6, 5, -43, 28, -77, 58, -92)
      p.path('#2b1724', 4, -1, -69, -32, -89, -55, -94)
      p.path('#241226', 4, 4, -82, 26, -98, 34, -121)
      p.path('#5f2030', 1, 4, -71, -23, -91, -46, -95)
      for (let j = 0; j < 44; j++) {
        const dx = p.rand(136) - 61,
          dy = -80 - j * 1.55 + Math.abs(dx) * 0.26 + p.rand(10)
        const w = 12 + p.rand(17),
          h = 6 + p.rand(9)
        const shade = p.pick(['#5d1624', '#8a1c21', '#75132b'])
        p.disc(dx, dy, w, h, shade)
        for (let k = 0; k < 60; k++) {
          const a = p.rand(tau),
            len = p.rand(1.3)
          const xx = Math.cos(a) * len,
            yy = Math.sin(a) * len
          const tint =
            yy < -0.55
              ? p.pick(['#fc7f23', '#e84315', '#ffc048', '#ce2917'])
              : yy < 0.1
                ? p.pick(['#9c161f', '#bc1e1b', '#d82d1a'])
                : p.pick(['#761723', '#bd2b13'])
          p.box(dx + w * xx, dy + h * yy, p.rand(5) + 1, p.rand(3) + 1, tint)
        }
      }
      for (let j = 0; j < 42; j++)
        p.box(p.rand(150) - 75, -77 + p.rand(78), 3, 2, p.pick([gold, red, '#ca391a']))
    },
    flip,
  )
}

function gate(p: Scene, x: number, y: number, s: number) {
  p.stamp(x, y, s, () => {
    for (const sign of [-1, 1]) {
      for (const x of [sign * 59, sign * 114]) {
        const h = Math.abs(x) === 59 ? 148 : 104
        p.box(x - 9, -h, 18, h, '#23122a')
        p.box(x - 6, -h, 13, h - 9, '#781d26')
        p.box(x - 5, -h, 3, h - 9, '#e54c2f')
        for (const j of [13, 25, h - 7, h - 36]) {
          p.box(x - 8, -j, 16, 3, '#d49346')
          p.box(x - 8, -j + 3, 16, 3, '#351927')
        }
        p.box(x - 13, -11, 26, 12, '#301d2b')
        p.box(x - 11, -14, 22, 8, '#63505a')
        p.box(x - 10, -14, 20, 1, '#ffc279')
      }
      p.box(sign * 86 - 32, -109, 64, 23, '#4e1125')
      p.box(sign * 86 - 31, -89, 62, 1, '#ffb656')
      eaves(p, sign * 86, -107, 0.58)
      lantern(p, sign * 87, -71, 0.9)
    }
    p.box(-65, -147, 130, 46, '#301427')
    for (let i = -60; i < 61; i += 10) {
      p.box(i - 3, -145, 6, 40, '#77242a')
      p.path('#ce6b35', 1, i - 5, -119, i, -110, i + 5, -119, i, -128, i - 5, -119)
    }
    for (const high of [-108, -133]) {
      p.box(-70, high, 140, 5, '#971e17')
      p.box(-70, high, 140, 1, '#fcae4a')
    }
    eaves(p, 0, -147, 1.27)
    p.box(-32, -137, 64, 30, '#f1ad50')
    p.box(-31, -136, 62, 28, '#331225')
    p.box(-27, -133, 54, 22, '#832d26')
    p.text('赤霞门', 0, -121, 15, '#ffe796')
    lantern(p, 42, -86, 0.85)
    lantern(p, -42, -86, 0.85)
    glow(p.g, 0, -93, 92, '#f12f15', 0.32, 0.56)
  })
}

function lanternChain(
  p: Scene,
  x: number,
  y: number,
  ex: number,
  ey: number,
  count: number,
  sag: number,
  s: number,
) {
  p.cable(x, y, ex, ey, sag, '#331528', 1.6 * s)
  for (let i = 1; i < count; i++) {
    const k = i / count
    lantern(
      p,
      x + (ex - x) * k,
      y + (ey - y) * k + sag * 4 * k * (1 - k) + s * 18,
      s * (0.84 + 0.23 * Math.sin(i * 7)),
    )
  }
}

function cityMenu(p: Scene) {
  sky(p, false)
  for (let j = 0; j < 20; j++) pavilion(p, j * 44, 278, 0.39 + p.rand(0.16), 1 + Math.floor(p.rand(3)))
  p.box(0, 194, 800, 95, p.grad(194, 95, '#ff734500', '#ffac4aaa'))
  pavilion(p, 494, 269, 0.52, 4)
  glow(p.g, 435, 175, 127, '#ff912a', 0.38)
  p.box(0, 267, 800, 183, p.grad(267, 183, '#be5d42', '#54293a', '#301a31', '#161326'))
  for (let y = 268, row = 0; y < 450; row++) {
    const next = y + r(3 + (y - 267) * 0.23)
    for (let col = -48; col < 50; col++) {
      const k = col + (row % 2) * 0.5
      const x = 497 + k * (y - 246) * 0.67,
        ex = 497 + k * (next - 246) * 0.67
      p.path(
        p.pick(['#ef8e4f19', '#0c081c38', '#1c072742', '#f8884b15']),
        0,
        x,
        y,
        x + (y - 246) * 0.67,
        y,
        ex + (next - 246) * 0.67,
        next,
        ex,
        next,
      )
      p.path('#2c1126', 0.7, x, y, ex, next)
    }
    p.box(0, y, 800, 1, '#461626')
    p.box(0, y + 1, 800, 1, '#ffc06b30')
    y = next
  }
  for (const side of [-1, 1]) {
    for (const d of [63, 99, 156, 246, 389, 617]) {
      const x = 497 + side * d,
        y = 259 + d * 0.31,
        s = d * 0.0079
      pavilion(p, x, y, s, 2)
      lantern(p, x - 40 * side * s, y - s * 36, s * 0.72)
      p.reflect(x - 40 * side * s, y, 77 * s, 17 * s, gold, 0.62)
    }
  }
  gate(p, 501, 291, 0.54)
  maple(p, 322, 344, 1.31, 1)
  maple(p, 786, 325, 1.73, -1)
  lanternChain(p, 213, -3, 728, 67, 13, 110, 0.71)
  lanternChain(p, 321, 46, 805, -54, 10, 84, 1.02)
  for (let i = 0; i < 470; i++) {
    const x = p.rand(800),
      y = 309 + p.rand(145)
    if (Math.abs(491 - x) < 100 + p.rand(105)) continue
    p.box(x, y, 1 + p.rand(4), 1 + p.rand(2), p.pick(['#d84120', '#8a2822', '#f4932d', '#d6551a']))
  }
  glow(p.g, 495, 269, 110, '#ff9534', 0.69, 0.41)
}

function build(port: boolean, menu: boolean): Scenic {
  const ctx = layer(menu ? 800 : wide * 2, menu ? 450 : tall * 2)
  const p = new Scene(ctx)
  if (menu) {
    if (port) harborMenu(p)
    else cityMenu(p)
  } else {
    ctx.translate(wide, tall)
    if (port) harborFloor(p)
    else cityFloor(p)
  }
  return { image: ctx.canvas, lights: p.lights }
}
function shimmer(g: Ctx, scene: Scenic, t: number, x: number, y: number, w: number, h: number) {
  for (const b of scene.lights) {
    if (Math.abs(b.x - x) > w / 2 + b.size || Math.abs(b.y - y) > h / 2 + b.size) continue
    const k = 0.5 + 0.32 * Math.sin(t * 3 + b.x) + 0.16 * Math.sin(t * 8 + b.y)
    glow(g, b.x, b.y, b.size, b.color, 0.06 + 0.32 * k)
  }
}
function weather(g: Ctx, w: number, h: number, t: number, port: boolean, cx = 0, cy = 0) {
  g.save()
  const wrap = (x: number, n: number) => ((x % n) + n) % n
  if (port) {
    for (let i = 0; i < 12; i++) {
      const x = wrap(i * 481 + t * (31 + i * 3) - cx * 0.39, w + 920) - 460
      const y = wrap(((i * 0.618) % 1) * (h + 150) - cy * 0.39 + 15 * Math.sin(t * 0.44 + i), h + 150) - 75
      glow(g, x, y, 450, '#9ce1e8', 0.06, 0.155)
    }
    g.fillStyle = '#b7fff699'
    for (let i = 0; i < 63; i++) {
      const x = wrap(i * 391 - t * 19 - cx * 0.6, w + 20) - 10
      const y = wrap(i * 151 - t * 13 - cy * 0.55 + 7 * Math.sin(i + t * 1.7), h + 20) - 10
      g.globalAlpha = 0.4 + 0.38 * Math.sin(t * 3 + i)
      g.fillRect(r(x), r(y), 2, 2)
    }
  } else {
    for (let i = 0; i < 77; i++) {
      const x = wrap(i * 471 + t * (42 + (i % 5) * 8) + Math.sin(i + t * 1.3) * 28 - cx * 0.74, w + 60) - 30
      const y = wrap(i * 247 + t * (21 + (i % 9) * 4) + Math.cos(i + t * 1.8) * 16 - cy * 0.66, h + 60) - 30
      if (i % 5 === 0) glow(g, x, y, 10, warm, 0.37)
      g.fillStyle = i % 5 === 0 ? '#ffe585' : i % 2 ? '#ff7c24' : '#fb432a'
      g.globalAlpha = 0.48 + 0.32 * Math.sin(i + t * 4)
      const dx = r(Math.cos(i + t * 3) * 3)
      g.fillRect(r(x), r(y), dx || 1, 3)
      g.fillRect(r(x + dx), r(y - 1), dx || 1, 2)
    }
  }
  g.restore()
}

export class Zones {
  private skies: Record<number, Scenic> = {}
  // Only the active map needs a full-size raster.
  private atlas?: Scenic
  private current = -1
  menu(ctx: Ctx, w: number, h: number, t: number, mapId: number) {
    const port = mapId === 1
    const scene = (this.skies[mapId] ??= build(port, true))
    ctx.save()
    ctx.imageSmoothingEnabled = false
    const scale = Math.max(w / 800, h / 450)
    ctx.translate(r((w - 800 * scale) * 0.6), r((h - 450 * scale) * 0.28))
    ctx.scale(scale, scale)
    ctx.drawImage(scene.image, 0, 0)
    shimmer(ctx, scene, t, 400, 225, 800, 450)
    if (port) {
      const f = 0.5 + 0.5 * Math.sin(t * 0.84)
      const gradient = ctx.createLinearGradient(404, 152, 800, 152)
      gradient.addColorStop(0, '#ffe0a878')
      gradient.addColorStop(1, '#d7fffb00')
      ctx.beginPath()
      ctx.moveTo(404, 152)
      ctx.lineTo(800, -55 + 212 * f)
      ctx.lineTo(800, 5 + 212 * f)
      ctx.fillStyle = gradient
      ctx.fill()
      for (let i = 0; i < 126; i++) {
        const x = (i * 211 + t * 17) % 800,
          y = 251 + ((i * 71) % 103)
        if (Math.abs(x - 520) < (y - 271) * 2.3 + 19) continue
        ctx.fillStyle = i % 3 ? '#a8fff78c' : '#ffe7b25a'
        ctx.fillRect(r(x), r(y + 2 * Math.sin(t * 2 + i)), 3 + (i % 13), 1)
      }
    }
    ctx.restore()
    weather(ctx, w, h, t, port)
  }
  draw(ctx: Ctx, w: number, h: number, cx: number, cy: number, t: number, mapId: number) {
    const port = mapId === 1
    if (this.current !== mapId || !this.atlas) {
      this.current = mapId
      this.atlas = build(port, false)
    }
    const ox = wide + cx / 2,
      oy = tall + cy / 2
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = port ? '#061828' : '#1b1123'
    ctx.fillRect(0, 0, w, h)
    ctx.translate(r(w / 2 - cx) - wide * 2, r(h / 2 - cy) - tall * 2)
    ctx.scale(2, 2)
    ctx.drawImage(this.atlas.image, 0, 0)
    shimmer(ctx, this.atlas, t, ox, oy, w / 2, h / 2)
    if (port) {
      ctx.fillStyle = '#63fff878'
      for (let i = 0; i < 230; i++) {
        const x = r((t * 9 + i * 177) % 860) - 430 + r(ox),
          y = r((i * 199) % 602) - 301 + r(oy)
        if (
          Math.abs(x - wide) < 975 &&
          y - tall > -667 &&
          (Math.abs(x - wide) > 743 || Math.abs(y - tall) > 559)
        )
          ctx.fillRect(x, y, 2 + (i % 12), 1)
      }
    }
    ctx.restore()
    weather(ctx, w, h, t, port, cx, cy)
  }
}

function hatch(p: Scene, x: number, y: number, w: number, h: number, metal: boolean) {
  p.box(x - 3, y - 3, w + 6, h + 6, dark)
  p.box(x - 2, y - 2, w + 4, h + 4, '#3b5056')
  p.box(x, y, w, h, '#092333')
  p.box(x, y, w, h, p.grad(y, h, '#06233a', '#147c82', '#0a3b4e'))
  for (let j = 0; j < 65; j++) p.box(x + p.rand(w - 7), y + p.rand(h), p.rand(7), 1, '#46d6cd54')
  for (let j = x; j < x + w; j += metal ? 5 : 13) {
    p.box(j, y, 3, h, '#0c1d2d')
    p.box(j + 2, y, 1, h, '#325364')
  }
  for (let j = y; j < y + h; j += metal ? 19 : 7) p.box(x, j, w, 2, '#101c2d')
  for (const a of [x - 2, x + w]) for (const b of [y - 2, y + h]) p.box(a, b, 2, 2, '#adc0a3')
}

function cargo(p: Scene, x: number, y: number, palette: number) {
  const [light, wall, ribs] = [
    ['#b45433', '#733235', '#482431'],
    ['#418799', '#1f5065', '#19334b'],
    ['#bd8952', '#84532c', '#67362d'],
  ][palette]
  p.box(x - 2, y - 5, 99, 11, '#06122294')
  p.box(x - 1, y - 54, 96, 54, dark)
  p.box(x, y - 53, 94, 16, light)
  for (let k = 3; k < 94; k += 6) p.box(x + k, y - 52, 2, 14, '#0c1d2d5c')
  p.box(x, y - 39, 94, 2, '#98e4df86')
  p.box(x, y - 37, 94, 35, wall)
  for (let k = 3; k < 94; k += 6) {
    p.box(x + k, y - 35, 2, 30, ribs)
    p.box(x + k + 2, y - 34, 1, 30, light)
  }
  p.box(x, y - 36, 94, 2, '#0b1a2894')
  p.box(x + 62, y - 33, 26, 11, ribs)
  p.text('雾港', x + 75, y - 27, 8, '#dbd8c3')
  p.box(x + 6, y - 10, 12, 4, '#e7c895')
  p.box(x + 7, y - 9, 10, 2, '#362c39')
  for (const q of [x, x + 90]) for (const b of [y - 6, y - 38]) p.box(q, b, 4, 4, '#62797c')
}

function hazard(p: Scene, x: number, y: number, n: number, s = 1) {
  p.stamp(
    x,
    y,
    1,
    () => {
      p.box(-2, -1, n * 10 + 4, 7, '#091527')
      for (let j = 0; j < n; j++) {
        const k = j * 10
        p.path('#d7983e', 0, k, 0, k + 6, 0, k + 2, 5, k - 4, 5)
      }
    },
    s,
  )
}

function rope(p: Scene, x: number, y: number) {
  p.disc(x + 2, y + 2, 16, 10, '#051621')
  p.g.save()
  for (let i = 0; i < 5; i++) {
    p.g.strokeStyle = i % 2 ? '#513d30' : '#a88452'
    p.g.lineWidth = 2
    p.g.beginPath()
    p.g.ellipse(x, y, 15 - i * 2, 9 - i, 0, 0, tau)
    p.g.stroke()
  }
  p.g.restore()
  p.cable(x + 9, y, x + 37, y + 2, 11, '#372f2c', 3)
  p.cable(x + 9, y, x + 37, y + 2, 10, '#a5794d', 1)
}
function harborFloor(p: Scene) {
  const { g } = p
  p.box(-wide, -tall, wide * 2, tall * 2, '#0c2638')
  // Outside the accessible platform lie moored ships and a second strip of wharf.
  p.stamp(-wide, -tall, 1, () => ocean(p, 0, 2 * tall, wide * 2))
  p.box(-wide, -tall, wide * 2, tall - 673, '#173449')
  p.box(-wide, -678, wide * 2, 7, '#233843')
  for (let i = -5; i <= 5; i++) {
    const x = i * 149
    crane(p, x, -673, p.rand(0.69) + 1.05, i % 2 ? 1 : -1)
    if (i % 2) freighter(p, x * 0.89, -592, 0.76)
    p.reflect(x, -589, 104, 19, i % 3 ? aqua : gold, 0.65)
    p.reflect(x, 556, 220, 21, i % 3 ? aqua : gold, 0.6)
  }
  for (const d of [-1, 1]) {
    const x = d * 975
    p.box(x, -tall, 193 * d, tall * 2, '#11283f')
    p.box(x, -tall, 3 * d, tall * 2, '#365f74')
    for (let j = -8; j <= 8; j++) {
      const y = j * 117
      hazard(p, x + 3 * d, y, 15, d)
      cargo(p, x + (d === 1 ? 17 : -110), y - 11, (j + 9) % 3)
      if (j % 2) freighter(p, d * 874, y, 0.68)
      else dockLamp(p, x + 18 * d, y, 0.93, -d)
    }
  }
  for (let i = -5; i <= 5; i += 2) freighter(p, i * 126, 703 + p.rand(68), 0.96)
  p.box(-743, -538, 1486, 1097, '#061327')
  p.box(-739, -535, 1478, 1070, '#426371')
  p.box(-736, -532, 1472, 1064, '#102332')
  // Rows of old tarred boards, wet grain, rust, seams and square fasteners.
  for (let row = -38; row < 38; row++) {
    const y = row * 14
    for (let i = -5; i < 5; i++) {
      const x = i * 183 + (row % 2 ? 91 : 0)
      const l = Math.max(x, -732),
        width = Math.min(x + 182, 732) - l
      if (width < 1) continue
      p.box(l, y, width, 13, p.pick(['#203142', '#203542', '#1c303d', '#1b2d3b', '#233545', '#202e3b']))
      p.box(l, y, width, 1, '#51797c4a')
      for (let k = 0; k < 20; k++) {
        const xx = p.rand(width)
        p.box(
          l + xx,
          y + 2 + p.rand(10),
          Math.min(width - xx, p.rand(30)),
          1,
          p.pick(['#0f202f84', '#42667043', '#13182e7c']),
        )
      }
      for (const x0 of [l + 3, l + width - 5]) {
        p.box(x0, y + 3, 2, 2, '#0a1d2c')
        p.box(x0, y + 10, 2, 2, '#0a1d2c')
        p.box(x0, y + 3, 1, 1, '#4a5653')
      }
    }
  }
  for (let i = 0; i < 63; i++) {
    const x = p.rand(1380) - 690,
      y = p.rand(950) - 478
    p.reflect(x, y, 17 + p.rand(84), 10 + p.rand(34), i % 3 ? '#449bad' : '#687ea3', 0.25)
  }
  for (const d of [-1, 1]) {
    for (const x of [178, 392, 628]) {
      const left = d * x
      p.box(left - 4, -528, 8, 1056, '#0d1d2b')
      p.box(left - 3, -528, 1, 1056, '#415562')
      p.box(left + 1, -528, 2, 1056, '#263a46')
      for (let i = -20; i <= 20; i++) p.box(left - 1, i * 26, 2, 2, '#92704a')
    }
    for (const y of [104, 269, 433]) {
      const top = d * y
      p.box(-732, top - 3, 1464, 6, '#0c1d2c')
      p.box(-732, top - 2, 1464, 1, '#3d575f')
      for (let i = -25; i <= 25; i++) p.box(i * 29, top, 2, 2, '#4a6061')
    }
  }
  for (const d of [-1, 1]) {
    for (let i = -4; i <= 4; i++) {
      p.box(i * 154 - 32, d * 76, 65, 2, '#aa8e4e71')
      p.box(d * 149, 114 * i - 22, 2, 46, '#ab9f6777')
    }
    for (let i = -4; i <= 4; i++) hatch(p, d * 208 - 15, i * 116 - 39, 30, 78, i % 3 === 0)
    for (const j of [-1, 1]) {
      for (let i = 0; i < 2; i++) hatch(p, d * 496 - 62, j * (122 + i * 285) - 14, 124, 28, true)
      hazard(p, d * 231, j * 91, 8, d)
      hazard(p, d * 412, j * 257, 6, d)
      rope(p, d * 648, j * 479)
      for (const x of [257, 577]) {
        const xx = d * x,
          yy = j * (x === 257 ? 133 : 327)
        p.disc(xx, yy, 51, 13, '#08172083')
        cargo(p, xx - 46, yy, x === 257 ? (d === 1 ? 0 : 1) : 2)
        if (x === 577) cargo(p, xx - 41, yy - 45, 1)
        pierPost(p, xx - 51 * d, yy, 0.85)
        p.reflect(xx - 51 * d + 14 * d, yy, 50, 24, aqua, 0.57)
        dockLamp(p, xx - 51 * d, yy, 0.76, d, j === 1)
        rope(p, xx + 15 * d, yy + 4)
      }
    }
  }
  // Blue navigation lamps are recessed into the steel edges beside the grates.
  for (const d of [-1, 1]) {
    for (const j of [-1, 1]) {
      for (const k of [178, 392, 628]) {
        const x = d * k,
          y = 62 * j
        p.box(x - 6, y - 11, 12, 22, '#091324')
        p.box(x - 4, y - 9, 8, 18, '#28465b')
        p.box(x - 2, y - 7, 4, 14, '#4be5ef')
        p.box(x - 1, y - 6, 2, 12, '#b5fff5')
        p.point(x, y, 36, '#15dbe9', 0.47)
        p.reflect(x, y + 10, 62, 19, aqua, 0.58)
      }
    }
  }
  // A weathered eight-point rose set flush into the central planks.
  p.stamp(0, 0, 1, () => {
    g.scale(1, 0.72)
    g.rotate(-tau / 32)
    for (let i = 0; i < 32; i++) {
      g.rotate(tau / 32)
      if (i % 4 === 0) {
        const tip = i % 8 === 0 ? 92 : 67
        p.path('#3f71745a', 0, -15, 20, 0, tip, 15, 20, 0, 29)
        p.path('#3252627f', 0, 0, tip, 15, 20, 0, 29)
      }
      p.box(-1, 96, 2, i % 4 ? 3 : 8, '#54888e87')
    }
    for (const radius of [24, 35, 92, 106]) {
      g.strokeStyle = '#49858d79'
      g.lineWidth = 1
      g.beginPath()
      g.arc(0, 0, radius, 0, tau)
      g.stroke()
    }
  })
  for (const d of [-1, 1]) {
    for (let i = -10; i <= 10; i++) {
      const y = d * 532,
        x = 73 * i
      if (i < 10) p.cable(x, y - 17, x + 73, y - 17, 11, '#11142a', 3)
      pierPost(p, x, y, 1)
      if (i % 3 === 0) dockLamp(p, x, y, 1.02, i % 2 ? 1 : -1, i % 2 === 0)
    }
    for (let i = -7; i <= 7; i++) {
      const x = d * 734,
        y = 74 * i
      if (i < 7) p.cable(x, y - 10, x, y + 64, 0, '#08182a', 3)
      pierPost(p, x, y, 1)
      if (i % 3 === 0) dockLamp(p, x, y, 1.02, -d, i % 2 === 0)
    }
  }
}

function stoneLamp(p: Scene, x: number, y: number, s: number) {
  p.stamp(x, y, s, () => {
    p.disc(0, 1, 25, 6, '#100d1b82')
    p.box(-14, -8, 29, 9, '#1d1625')
    p.box(-13, -8, 27, 3, '#78555a')
    p.box(-9, -12, 19, 6, '#44333f')
    p.box(-6, -32, 13, 22, '#322234')
    p.box(-4, -29, 3, 17, '#946460')
    p.box(-12, -35, 25, 8, '#241527')
    p.box(-11, -31, 23, 2, '#8d5e4c')
    p.box(-9, -49, 19, 15, '#de581a')
    p.box(-7, -48, 15, 13, '#ffcc61')
    p.box(-1, -48, 2, 14, '#bb492a')
    p.box(-8, -43, 17, 1, '#bb492a')
    p.path('#211632', 0, -16, -49, 0, -63, 16, -49, 16, -47, -16, -47)
    p.path('#e57836', 1, -16, -49, 0, -63, 16, -49)
    p.disc(0, -63, 2, 4, '#ed8b3a')
    p.point(0, -42, 37, warm, 0.88)
    glow(p.g, 0, 0, 62, red, 0.32, 0.49)
  })
}

function balustrade(p: Scene, x: number, y: number, w: number) {
  const n = Math.round(w / 41)
  p.box(x, y - 17, w, 17, '#2a1724')
  p.box(x, y - 17, w, 2, '#ce6947')
  p.box(x, y - 13, w, 2, '#9f3535')
  p.box(x, y - 4, w, 2, '#6a2736')
  for (let i = 0; i < w; i += 10) p.box(x + i, y - 13, 3, 11, '#983e42')
  for (let i = 0; i <= n; i++) {
    const u = x + (i * w) / n
    p.box(u - 4, y - 25, 8, 26, '#36132b')
    p.box(u - 2, y - 25, 2, 23, '#dc4930')
    p.box(u - 5, y - 25, 10, 3, '#e4924b')
    p.box(u - 5, y - 4, 10, 4, '#513547')
    p.disc(u, y - 27, 3, 3, '#b7793a')
  }
}

function blossom(p: Scene, x: number, y: number, s: number) {
  p.stamp(x, y, s, () => {
    const { g } = p
    g.scale(1, 0.72)
    for (const r of [26, 89, 93, 109]) {
      g.beginPath()
      g.arc(0, 0, r, 0, tau)
      g.strokeStyle = '#ce88524d'
      g.lineWidth = 1.5
      g.stroke()
    }
    for (let i = 0; i < 16; i++) {
      g.rotate(tau / 16)
      p.path('#e4a65653', 1, 0, 21, 12, 58, 9, 72, 0, 86, -9, 72, -12, 58, 0, 21)
      p.path('#d7724425', 0, 0, 21, 9, 68, 0, 86)
      p.path('#dd994260', 2, 0, 95, 6, 101, 0, 107, -6, 101, 0, 95)
    }
  })
}

function cityFloor(p: Scene) {
  const { g } = p
  p.box(-wide, -tall, wide * 2, tall * 2, '#180f22')
  // The red walls and festival avenues enclose the playable courtyard.
  for (let row = -3; row < 5; row++) {
    for (let i = -7; i <= 7; i++) {
      const x = i * 151 + (row % 2) * 67,
        y = row * 209
      if (Math.abs(x) < 697 && Math.abs(y) < 510) continue
      pavilion(p, x, y, 1.32, 3)
      if (i % 2 === 0) maple(p, x + 55, y, 1.12, row % 2 ? 1 : -1)
    }
  }
  p.box(-747, -540, 1494, 1100, dark)
  p.box(-742, -537, 1484, 1082, '#a8573d')
  p.box(-740, -535, 1480, 1074, '#211928')
  const stone = ['#342835', '#352b39', '#312837', '#372a38', '#382d39', '#312937']
  g.save()
  g.beginPath()
  g.rect(-732, -534, 1464, 1068)
  g.clip()
  for (let j = -27; j <= 26; j++) {
    const y = j * 20
    for (let i = -18; i <= 18; i++) {
      const x = i * 44 + (j % 2) * 22
      p.box(x, y, 43, 19, p.pick(stone))
      p.box(x + 1, y, 41, 1, '#89615147')
      p.box(x, y + 1, 1, 17, '#9c757024')
      p.box(x + 37, y + 17, 6, 2, '#21192978')
      for (let k = 0; k < 6; k++)
        p.box(x + 2 + p.rand(37), y + p.rand(17), 1 + p.rand(4), 1, p.pick(['#bd90711f', '#120e2533']))
      if (p.rand() < 0.083)
        p.path('#16152988', 0.65, x + 17, y, x + 19, y + 7, x + 12, y + 12, x + 14, y + 19)
    }
  }
  g.restore()
  // Gilt inlays and corner meanders.
  for (const d of [-1, 1]) {
    for (const a of [141, 374, 602]) {
      const x = d * a
      p.box(x - 9, -530, 18, 1062, '#211627')
      p.box(x - 7, -530, 14, 1062, '#583542')
      p.box(x - 5, -530, 10, 1062, '#291c2b')
      for (let j = -30; j <= 30; j++)
        p.path('#9f654885', 1, x - 5, j * 18, x, j * 18 + 7, x + 5, j * 18, x, j * 18 - 7, x - 5, j * 18)
    }
    for (const b of [93, 259, 425]) {
      const y = d * b
      p.box(-735, y - 9, 1470, 18, '#211627')
      p.box(-735, y - 7, 1470, 14, '#583542')
      p.box(-735, y - 5, 1470, 10, '#291c2b')
      for (let i = -40; i <= 40; i++)
        p.path('#9f654885', 1, i * 18, y - 5, i * 18 + 7, y, i * 18, y + 5, i * 18 - 7, y, i * 18, y - 5)
      for (const a of [-602, -374, -141, 141, 374, 602]) {
        p.path('#6e4536', 0, a - 17, y, a, y - 17, a + 17, y, a, y + 17)
        p.path('#2d1c2e', 0, a - 15, y, a, y - 15, a + 15, y, a, y + 15)
        blossom(p, a, y, 0.13)
      }
    }
  }
  for (const d of [-1, 1]) {
    for (const margin of [-1, 1]) {
      const cx = d * 257,
        cy = margin * 171
      blossom(p, d * 496, margin * 344, 0.69)
      for (let i = 0; i < 8; i++) {
        const x = (i % 2 ? d * 558 : cx) + p.rand(158) - 79
        const y = (i % 3 ? cy : margin * 431) + p.rand(86) - 43
        p.reflect(x, y, 17 + p.rand(32), 8 + p.rand(16), red, 0.32)
      }
      for (const [x, y] of [
        [cx, cy],
        [d * 492, margin * 159],
        [d * 267, margin * 411],
        [d * 658, margin * 364],
      ]) {
        p.disc(x, y + 3, 57, 12, '#100b1882')
        balustrade(p, x - 44, y, 88)
        stoneLamp(p, x - 54 * d, y + 4, 1)
        if (Math.abs(x) < 300 || Math.abs(x) > 594) maple(p, x + 31 * d, y - 3, 0.69, d)
        else lantern(p, x + 26 * d, y - 37, 0.9)
        for (let i = 0; i < 181; i++) {
          const a = p.rand(tau),
            length = p.rand(111)
          const xx = x + length * Math.cos(a),
            yy = y + length * 0.38 * Math.sin(a)
          if (i % 5 === 0) p.box(xx, yy + 1, 3, 1, '#211424')
          p.box(
            xx,
            yy,
            p.rand(3) + 1,
            1 + p.rand(1),
            p.pick(['#d87527', '#b34619', '#7c2a20', '#ad3224', '#e64e17']),
          )
        }
      }
    }
  }
  for (const d of [-1, 1]) {
    for (let j = -6; j <= 6; j++) {
      const x = d * 790,
        y = j * 93
      pavilion(p, x, y, 0.8, 1)
      lantern(p, x - d * 46, y - 21, 0.82)
      if (j % 3 === 1) maple(p, x + 16 * d, y, 1.05, -d)
      if (j % 2 === 0) stoneLamp(p, x - d * 69, y, 0.93)
    }
    for (let i = -5; i <= 5; i++) {
      if (!i) continue
      const x = i * 144,
        y = d === -1 ? -537 : 681
      pavilion(p, x, y, 1.28, 2)
      lantern(p, x - 44, y - 35, 1)
      lantern(p, x + 44, y - 35, 1)
      if (i % 2) maple(p, x + 51, y, d === 1 ? 0.78 : 1.22, d)
    }
    if (d === -1) {
      gate(p, 0, -528, 1.21)
      for (let i = -4; i < 4; i++) lanternChain(p, i * 172, -592, (i + 1) * 172, -612, 4, 43, 0.79)
    } else {
      p.box(-734, 532, 1468, 39, '#2b1329')
      balustrade(p, -733, 551, 1466)
      for (let i = -5; i <= 5; i++) stoneLamp(p, i * 134, 556, 1.08)
    }
  }
  for (let j = 0; j < 820; j++) {
    const x = p.rand(1420) - 710,
      y = p.rand(1030) - 515
    p.box(x, y, 2 + p.rand(2), 1 + p.rand(1), p.pick(['#c3331680', '#e697356b', '#c34c236b']))
  }
  for (const side of [-1, 1]) {
    for (const s of [-1, 1]) {
      const x = side * 192,
        y = s * 99
      p.box(x - 2, y - 28, 4, 30, '#2d0d20')
      p.box(x + 1, y - 28, 1, 30, '#ae4e2a')
      p.box(x - 4, y - 2, 9, 4, '#211222')
      lantern(p, x, y - 29, 0.63)
      glow(g, x, y, 48, warm, 0.3, 0.58)
    }
  }
  blossom(p, 0, 0, 0.966)
  glow(g, 0, 0, 175, '#ff4726', 0.087, 0.67)
}
