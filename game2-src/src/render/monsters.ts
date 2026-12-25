// Ink silhouettes are painted once in a common, floating point coordinate system.
// Every path is layered from broad wash to outline, gilding and dry brush.
import type { Kind } from '../core/model'
import { tierOf } from '../entities/bestiary'

const black = '#121b21',
  silk = '#fff1c8',
  red = '#bd3425',
  gilt = '#edba62'
const jade = '#22988c',
  plum = '#965077',
  iron = '#536779',
  cloud = '#eae2c9'
export const heroKeys = ['qian', 'dui', 'li', 'zhen', 'xun', 'kan', 'gen', 'kun']
type Paint = string | CanvasGradient
type Draw = () => void

function painter(scale: number) {
  const sheet = document.createElement('canvas')
  sheet.width = 256 * scale
  sheet.height = 168 * scale
  const c = sheet.getContext('2d', { willReadFrequently: true })!
  c.scale(scale, scale)
  c.translate(128, 36)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  function path(d: string, fill: Paint | null = black, stroke: Paint | null = null, width = 1.6) {
    const p = new Path2D(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = width
      c.stroke(p)
    }
  }
  function line(d: string, color: Paint = black, size = 1) {
    path(d, null, color, size)
  }
  function dot(x: number, y: number, w: number, h: number, col: Paint, angle = 0) {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
    c.fill()
  }
  function at(x: number, y: number, sx: number, sy: number, angle: number, fn: Draw) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(sx, sy)
    fn()
    c.restore()
  }
  function both(fn: Draw) {
    fn()
    at(0, 0, -1, 1, 0, fn)
  }
  function wash(a: string, b = black, y = 0, end = 90, slope = 18) {
    const g = c.createLinearGradient(-slope / 2, y, slope / 2, end)
    g.addColorStop(0, a)
    g.addColorStop(1, b)
    return g
  }
  // Sparse directional ink stains on the silhouette. A small deterministic
  // grain on the paint gives even large cut-ins a paper surface.
  function finish() {
    const w = sheet.width,
      h = sheet.height
    const data = c.getImageData(0, 0, w, h)
    const p = data.data
    let l = w,
      r = 0,
      t = h,
      b = 0
    let seed = 0x1faf4
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const k = (x + y * w) * 4
        if (p[k + 3] < 6) continue
        if (x < l) l = x
        if (x > r) r = x
        if (y < t) t = y
        if (y > b) b = y
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        const noise = (seed >>> 27) - 15
        p[k] += noise
        p[k + 1] += noise
        p[k + 2] += noise
      }
    const out = document.createElement('canvas')
    out.width = r - l + 5
    out.height = b - t + 5
    out.getContext('2d')!.putImageData(data, 2 - l, 2 - t, l, t, r - l + 1, b - t + 1)
    return out
  }
  return { path, line, dot, at, both, wash, finish }
}

export function spiritPainting(key: string) {
  const tier = tierOf(key as Kind) ?? -1
  const hero = heroKeys.indexOf(key)
  const {
    path: p,
    line: l,
    dot: d,
    at,
    both,
    wash: w,
    finish,
  } = painter(tier === 4 || hero >= 0 ? 6 : tier === 3 ? 3 : 2)
  const metal = w('#fff8ca', '#98632d', 12, 68)
  const moon = w('#fffdf1', '#aa9b79', 16, 70)
  function jewel(x: number, y: number, r: number, col = red) {
    at(x, y, r, r, 0, () => {
      p('M0 -1 L.68 0 0 1 -.68 0 Z', col, gilt, 0.16)
      p('M0 -.78 L0 .2 -.42 0Z', silk)
    })
  }
  function sparks(col: string, r: number, y: number) {
    for (let i = 0; i < 21; i++) {
      const x = (i % 2 ? 1 : -1) * (r + 7 * Math.sin(2.2 * i))
      const height = y + 16 * Math.sin(i * 7.41)
      d(x, height, 0.3 + (i % 3) * 0.34, 0.55 + (i % 2) * 0.72, i % 3 ? col : black, -x * 0.01)
    }
  }
  function ribbon(col: string) {
    p(
      'M0 0 C18 -22 34 8 48 -22 C42 2 21 -7 18 4 C23 -1 36 0 39 -3 C32 9 13 2 0 9Z',
      w(col, black, -15, 12, 0),
    )
    l('M3 2 C19 -14 36 5 47 -18', gilt, 0.75)
    l('M20 -5 Q34 -4 40 -9 M10 7 Q35 8 39 1', col, 0.72)
    d(43, -6, 1, 2, col, 0.5)
  }
  function flame(col: string) {
    p(
      'M0 5 C-20 -8 -11 -18 -16 -30 Q-11 -29 -10 -20 C-10 -33 5 -36 4 -51 C13 -32 2 -30 8 -19 Q10 -25 16 -28 C11 -17 22 -4 0 5Z',
      w(col, black, -45, 3),
      black,
      1,
    )
    p('M0 1 C-15 -9 1 -18 1 -32 C7 -23 1 -20 5 -13 L8 -18 Q13 -6 0 1', col)
    p('M0 0 Q-7 -7 1 -17 Q0 -12 4 -9 Q6 -6 0 0', silk)
  }
  function cloudScroll(col: string) {
    p(
      'M0 0 C14 8 34 -16 23 -22 C17 -26 13 -17 20 -18 C14 -13 11 -23 18 -26 C30 -29 33 -15 28 -10 Q47 -20 49 -1 Q42 -13 31 -7 Q44 -8 42 2 C37 -6 29 -2 21 2 Q10 8 0 0',
      col,
    )
    l('M0 3 Q11 10 24 3 Q36 -3 40 4', gilt, 0.9)
  }
  function feather(col: string) {
    p(
      'M0 0 C7 -5 12 1 21 -4 L18 -2 Q29 -3 42 -12 Q31 3 18 5 L23 3 Q7 10 0 0Z',
      w(col, black, -6, 7),
      black,
      1.25,
    )
    l('M3 1 Q23 1 35 -7', gilt, 0.64)
    l('M16 1 l-4 3 M21 -1 l-4 4 M26 -2 l-4 4', silk, 0.45)
  }
  function wings(col: string, leather = false) {
    both(() => {
      if (leather) {
        p(
          'M9 48 Q35 33 42 10 L40 25 Q67 6 82 9 Q56 26 76 47 Q53 38 53 65 Q37 52 21 73 L7 62Z',
          w(col, black, 5, 70),
          black,
          2.8,
        )
        p(
          'M13 48 Q36 32 42 11 L40 25 Q63 7 82 9 Q48 21 44 32 Q58 26 71 44 Q49 31 45 36 Q54 43 53 64 Q46 43 40 39 Q31 43 21 72 Q23 53 13 48Z',
          black,
        )
        l('M17 49 Q29 43 40 31 Q58 10 77 10 M45 36 Q53 45 52 58', gilt, 1.05)
        p('M43 29 Q55 17 66 17 Q56 29 59 32 Q53 27 43 29', col)
        return
      }
      p('M6 48 Q23 19 42 23 Q62 16 81 -4 Q80 8 70 18 L86 11 Q75 32 60 38 Q68 37 72 35 Q51 67 21 74Z', black)
      for (let i = 0; i < 7; i++)
        at(23, 33 + 4 * i, 1.62 - i * 0.11, 1.35, -0.4 + i * 0.155, () => feather(i % 2 ? iron : col))
      for (let i = 0; i < 5; i++)
        at(10, 32 + i * 5, 1 - i * 0.05, 1.05, -0.29 + i * 0.19, () => feather(col))
      p('M4 50 Q27 12 50 23 Q33 23 22 40 L29 38 L11 55', col)
      l('M12 41 Q24 19 48 22', gilt, 1.5)
    })
  }
  function horns(type: 'bull' | 'ram' | 'fork' | 'thorn', col: Paint = metal) {
    both(() => {
      if (type === 'bull') {
        p('M16 -8 Q54 -3 46 -38 Q67 -2 24 6Z', col, black, 2.3)
        l('M25 -7 Q29 -3 28 5 M31 -8 Q36 -5 36 3 M38 -11 Q43 -10 44 -2', black, 1.4)
        l('M22 -5 Q52 -2 49 -28', silk, 0.88)
      } else if (type === 'ram') {
        p('M12 -7 C29 -37 59 -19 47 4 C42 16 25 12 29 2 Q32 9 38 5 Q45 -13 22 0Z', col, black, 2)
        l(
          'M18 -14 L26 -4 M25 -19 L31 -8 M35 -20 L35 -9 M44 -16 L39 -8 M48 -9 L40 -5 M49 -1 L41 0 M45 7 L39 4',
          black,
          1.4,
        )
      } else if (type === 'fork') {
        p(
          'M9 -8 Q17 -15 17 -36 L23 -22 Q33 -25 31 -43 Q41 -29 28 -18 Q37 -16 43 -29 Q43 -12 25 -12 L17 0Z',
          col,
          black,
          1.6,
        )
        l('M14 -8 L23 -18 L32 -26', silk, 0.91)
      } else {
        p('M11 -7 Q25 -15 23 -36 Q38 -13 21 1Z', col, black, 1.75)
        l('M18 -9 Q27 -17 25 -30', silk, 1.2)
      }
    })
  }
  function eyes(col: string) {
    both(() => {
      p('M1 -1 Q12 -3 21 -12 Q19 1 11 6 Q2 7 1 -1Z', black)
      p('M4 1 L17 -5 Q12 6 4 1', col)
      d(10, 0.3, 1.8, 1.9, silk)
      l('M5 -3 Q18 -8 20 -14', gilt, 0.8)
    })
  }
  function teeth() {
    p('M-16 11 Q0 17 16 11 Q16 27 0 25 Q-16 27 -16 11Z', black)
    both(() => {
      p('M10 14 L15 12 Q13 20 9 22Z M3 16 L8 15 6 19Z M5 24 L9 19 10 23Z M0 24 L2 20 4 24Z', silk)
    })
  }
  function face(col: string, lit: string = red, beast = false) {
    p(
      'M0 -23 Q16 -21 22 -11 L26 -17 Q35 -3 23 5 L28 11 Q16 12 14 23 L0 31 L-14 23 Q-16 12 -28 11 L-23 5 Q-35 -3 -26 -17 L-22 -11 Q-16 -21 0 -23',
      w(col, '#453639', -15, 26),
      black,
      2.2,
    )
    both(() => {
      p('M4 -9 C8 -16 29 -12 33 -23 Q33 -10 20 -6 Q29 -8 33 -10 Q30 -3 19 2 L13 -7 L2 -2Z', black)
      p('M4 4 L20 2 15 7 23 7 12 16 8 11Z', col)
      l('M7 -7 Q26 -13 31 -19 M17 15 L21 10', gilt, 1.05)
      p('M1 -17 L13 -16 5 -13 2 -7Z', lit)
    })
    eyes(lit === red ? '#ff4b23' : '#96ffeb')
    teeth()
    if (beast) {
      both(() => {
        d(7, 10, 8, 6, cloud, 0.43)
        l('M12 9 Q32 5 41 11 M12 12 Q31 12 36 18', black, 0.88)
        d(8, 10, 0.82, 1, black)
      })
      p('M-8 6 Q0 2 8 6 L0 13Z', black)
    } else {
      p('M0 -2 L7 10 L0 7 -7 10Z', black)
      both(() => p('M14 20 Q25 19 21 6 Q20 12 14 14Z', silk, black, 0.85))
    }
    jewel(0, -11, 4.4, lit)
  }
  function mane(col: string) {
    both(() => {
      for (let i = 0; i < 7; i++)
        at(0, 3, 1 + 0.15 * Math.sin(i * 2), 1, -1.2 + i * 0.43, () => {
          p(
            'M14 -5 Q29 -19 48 -12 L40 -9 Q43 -4 52 -1 Q39 4 34 0 L42 8 Q27 8 14 3',
            w(col, black, -7, 6, 0),
            black,
            1,
          )
          p('M24 -7 Q37 -13 45 -11 Q35 -10 28 -5 L37 -7 L42 -4 Q32 -5 24 -2Z', col)
          l('M32 -10 Q38 -10 42 -11 M29 1 L34 3', col, 0.8)
          l('M18 0 Q31 -7 42 -3', gilt, 0.85)
        })
    })
  }
  function paw(col: string) {
    p('M-14 -9 Q-9 -18 10 -14 L16 -6 Q21 6 9 7 L-11 7 Q-20 3 -14 -9', w(col, black, -15, 7), black, 2)
    for (let i = -1; i <= 1; i++)
      at(i * 10, 0, 1, 1, i * 0.18, () => {
        p('M-5 0 Q-4 -7 4 -3 Q8 -1 6 5 L5 4 L4 11 Q-3 8 -5 0Z', moon, black, 1.4)
        l('M-4 -4 Q0 -9 5 -5', gilt, 1.16)
      })
  }
  function leg(col: string) {
    p('M-11 -10 Q-21 6 -9 18 L-18 29 L11 32 Q17 13 11 1 L15 -5Z', w(col, black, -12, 32), black, 2)
    p('M-15 0 L-19 8 L-9 6 L-12 15 L10 20 L16 6 L20 -7 L4 2Z', col, black, 1.6)
    l('M-13 4 L6 11 13 3 M-11 21 L9 26', gilt, 1.2)
    at(0, 29, 1, 0.95, 0, () => paw(col))
  }
  function torso(col: string) {
    p('M-35 42 Q0 27 35 42 L24 72 L31 89 L0 98 L-31 89 L-24 72Z', w(col, black, 35, 90), black, 2)
    both(() => {
      for (let i = 0; i < 4; i++)
        at(0, 46 + i * 10, 1, 1, 0, () => {
          p('M0 2 L26 -6 L31 4 L0 14Z', w(col, black, -7, 18), black, 1.2)
          l('M1 10 L28 2', gilt, 1)
        })
      p('M24 36 Q43 25 51 43 L54 55 L46 51 L43 63 L21 56 L14 42Z', w(col, black, 38, 58), black, 2.7)
      l('M20 46 Q38 28 49 48 M22 53 L42 59 L43 50', gilt, 1.6)
      jewel(34, 46, 4)
    })
    jewel(0, 62, 9, red)
  }
  function soldier(col: string) {
    both(() => {
      at(19, 71, 0.87, 0.8, -0.16, () => leg(col))
      at(38, 49, 0.88, 0.95, -0.33, () => leg(col))
    })
    torso(col)
  }
  function lady(col: string) {
    p('M-17 9 Q-12 -17 0 -14 Q18 -15 18 10 L9 21 L-9 21Z', black)
    p('M-11 -1 Q0 -18 11 -1 L9 11 Q4 18 0 18 Q-8 15 -11 8Z', moon, black, 1)
    both(() => {
      p('M1 4 L10 1 Q6 7 1 4', black)
      l('M1 1 L8 -2 M2 6 L8 5', col, 0.95)
      p('M3 -15 Q30 -12 20 14 T35 37 Q10 40 15 11 Q10 -1 3 -15Z', black)
      l('M11 -8 Q23 -5 17 14 T26 33', col, 0.88)
      d(13, 11, 1.7, 2.7, gilt)
      l('M13 13 l-1 8', gilt, 1.5)
      p('M0 26 Q14 20 25 23 L12 49 L23 64 Q5 69 0 71 L-2 48Z', w(col, black, 20, 62), black, 1.5)
      l('M1 44 L16 24 M2 54 L14 50', gilt, 1.4)
    })
    p('M-4 11 L0 10 4 11 0 13Z', red)
    jewel(0, -2, 3, col)
    jewel(0, 53, 6, gilt)
  }
  function serpent(col: string, head: boolean) {
    const body = 'M0 0 C18 -8 -9 -15 9 -26 C25 -38 6 -53 18 -57'
    l(body, black, head ? 17 : 9)
    l(body, w(col, black, -50, -4), head ? 12 : 6)
    if (head) {
      for (let i = 0; i < 8; i++) {
        const t = i / 8
        const x = (1 - t) ** 3 * 9 + 3 * (1 - t) ** 2 * t * 25 + 3 * (1 - t) * t * t * 6 + t ** 3 * 18
        const y = (1 - t) ** 3 * -26 + 3 * (1 - t) ** 2 * t * -38 + 3 * (1 - t) * t * t * -53 + t ** 3 * -57
        at(x, y, 0.63, 0.68, Math.sin(i * 0.9) * 0.35, () => l('M-8 0 Q0 6 8 0', col, 1.4))
      }
    }
    l('M1 1 C18 -7 -8 -14 10 -25 C26 -38 9 -50 17 -55', gilt, head ? 1.65 : 0.9)
    at(18, -57, head ? 1 : 0.62, head ? 1 : 0.62, -0.1, () => {
      p(
        'M-12 -8 L-3 -14 L10 -11 L19 -5 L18 0 L7 -3 L17 7 Q-12 11 -12 -8Z',
        w(col, black, -8, 8),
        black,
        1.7,
      )
      p('M8 -2 l4 0 0 5 M14 -1 l3 0 -1 4', silk)
      p('M-5 -11 L8 -7 L-2 -4Z', black)
      d(3, -7, 2.1, 1.55, '#ffdd75')
      d(3.5, -7, 0.38, 1.4, black)
      l('M-6 -12 L6 -9 L13 -10 M-1 -2 L7 -4', col, 0.9)
      l('M-6 -12 L0 -10 M-8 -4 L-5 -1', gilt, 0.7)
      l('M-7 -8 L-19 -15 L-10 -5', gilt, 1.1)
      l('M13 3 Q19 2 24 6 l3 -1 M24 6 l2 3', red, 1.3)
    })
  }
  function tail(col: string) {
    p(
      'M-15 39 Q-28 59 0 73 C31 86 -9 95 -33 83 C-9 111 52 101 38 74 C67 77 60 50 43 56 C35 59 49 70 48 61 Q56 75 24 64 L14 44Z',
      w(col, black, 26, 100),
      black,
      2.4,
    )
    l('M-23 91 C25 107 46 77 12 65 L-13 48 M-5 62 Q51 82 5 91', gilt, 1.4)
    for (let i = 0; i < 12; i++)
      at(23 + 11 * Math.sin(i * 0.53), 66 + i * 2, 0.6, 0.6, -0.5 + i * 0.25, () =>
        l('M-5 0 Q0 9 5 0', silk, 1.3),
      )
  }
  function head(col: string, type: 'bull' | 'ram' | 'fork' | 'thorn', beast = false) {
    horns(type)
    face(col, col === jade ? '#65cfbf' : red, beast)
  }
  function cat(col: string, bright = false) {
    mane(bright ? '#ecdfbc' : col)
    both(() => {
      p('M7 -19 Q16 -28 33 -26 Q34 -10 21 -8Z', col, black, 2.4)
      p('M15 -17 Q19 -23 29 -22 L24 -11', black)
    })
    face(col, bright ? '#19acc8' : red, true)
    both(() => {
      p('M0 -23 L15 -18 2 -19 L13 -13 2 -15 L1 -5 -1 -5Z M17 2 L24 -2 19 5 13 6 22 7 14 10Z')
      l('M4 -9 Q14 -8 23 -14', bright ? '#0dd8ea' : gilt, 1.3)
    })
  }
  function wingTail(col: string) {
    for (let i = 0; i < 5; i++) at(0, 45, 1.42, 1.46, 0.97 + i * 0.3, () => feather(col))
  }
  function aloft(col: string) {
    wingTail(col)
    wings(col)
    both(() => at(12, 60, 0.64, 0.67, -0.3, () => leg(col)))
  }
  function tigerBody(col: string) {
    both(() => {
      at(16, 56, 0.8, 1, 0.21, () => leg(col))
      at(30, 55, 1.07, 1.24, -0.35, () => leg(col))
      p('M7 60 L27 49 L44 52 L50 72 L38 61 L34 72 L20 66', w(col, black, 52, 72), black, 1.5)
      p('M31 56 L45 69 L40 68 39 77 33 67 L26 76 L28 58')
    })
  }
  function pinion(col: string) {
    p(
      'M0 0 Q4 -18 25 -21 L16 -11 Q36 -23 53 -37 C55 -11 37 -9 28 5 L39 5 L19 14 Q14 9 0 10Z',
      w(col, black, -26, 7),
      black,
      1.6,
    )
    l('M4 4 Q20 -3 47 -28 M12 6 Q22 6 33 -8 M30 -11 L34 -19', gilt, 1.4)
  }
  function disc(r: number, y: number, col: string) {
    d(0, y, r, r, col)
    both(() => {
      for (let i = 0; i < 13; i++)
        at(0, y, 1, 1, (i * Math.PI) / 13, () => {
          at(0, -r + 1, 1, 1, 0, () => {
            p('M0 -5 L2 0 0 6 -2 0Z', metal, black, 0.65)
          })
        })
    })
  }
  switch (key) {
    case 'imp':
      both(() => {
        at(13, 57, 0.72, 0.93, -0.24, () => leg(iron))
        at(32, 61, 0.7, 1, -0.81, () => paw(red))
        p('M10 38 L34 42 L49 61 L25 57 L0 78Z')
      })
      at(0, 38, 1.14, 1.06, 0, () => head(red, 'thorn'))
      break
    case 'head':
      at(-8, 33, 1.2, 1.3, 1.92, () => ribbon(red))
      at(6, 27, 1.4, 1.4, 1.36, () => ribbon(plum))
      both(() => {
        p('M0 4 Q51 0 40 46 Q38 72 67 60 Q52 89 26 61 L29 68 Q11 53 11 26Z')
        l('M11 9 Q34 9 37 39 T55 66 M7 5 Q52 5 43 40', plum, 2)
      })
      at(0, 33, 1.2, 1.25, 0, () => face(cloud))
      break
    case 'wisp':
      at(0, 66, 2, 1.33, -0.1, () => flame('#376c85'))
      both(() => {
        at(10, 75, 0.85, 1.15, 0.65, () => flame(jade))
        p('M0 36 L24 45 L33 24 Q43 57 29 70 L0 91Z', black)
        p('M0 45 L17 51 28 36 L28 63 L0 86Z', moon, black, 1)
        p('M29 52 L11 60 18 49 L7 56 0 40 L15 41Z', red)
        p('M20 58 Q12 72 5 67Z')
        l('M8 71 l10 -4 M11 74 l4 -2', red, 1.3)
      })
      jewel(0, 55, 5, jade)
      d(0, 79, 3, 1.5, black)
      break
    case 'bat':
      at(0, 3, 0.85, 1, 0, () => wings(red, true))
      p('M-17 29 L-1 44 L15 32 L9 72 L18 68 L0 86 L-18 68 L-9 72Z')
      at(0, 44, 0.81, 0.82, 0, () => {
        both(() => p('M7 -12 L25 -38 L24 -8Z', red, black, 3))
        face(iron)
      })
      break
    case 'yaksha':
      at(-48, 24, 1, 1, 0.2, () => {
        l('M0 0 V81', black, 6)
        l('M-1 0 V81', gilt, 1)
        p('M0 11 Q-20 9 -12 -18 L-8 -2 -6 0 0 -29 5 1 9 -4 11 -18 Q18 6 0 11Z', metal, black, 2)
      })
      at(4, 0, 0.86, 1, 0, () => soldier('#37444f'))
      at(5, 28, 1, 1, 0, () => head(jade, 'thorn'))
      at(31, 47, 0.82, 0.75, 0.2, () => ribbon(red))
      break
    case 'harpy':
      aloft('#87405d')
      at(0, 25, 1, 1, 0, () => lady(plum))
      both(() => at(8, 17, 0.5, 0.6, 0, () => pinion(gilt)))
      break
    case 'kappa':
      d(0, 58, 46, 41, black)
      d(0, 58, 41, 38, '#46635b')
      both(() => {
        at(19, 68, 0.78, 0.69, 0.09, () => leg(jade))
        at(38, 61, 0.9, 1, -0.34, () => paw(iron))
      })
      at(0, 40, 1.18, 1.26, 0, () => face('#84ab82', '#67ebcd'))
      d(0, 21, 36, 11, black)
      d(0, 17, 34, 8, metal)
      d(0, 16, 27, 5, jade)
      l('M-26 16 Q-17 19 0 17 T23 15', silk, 1.6)
      p('M-22 56 Q0 38 22 56 L1 68 Z', metal, black, 2)
      l('M-17 57 Q0 60 17 57', black, 1.95)
      break
    case 'warden':
      soldier(iron)
      at(0, 35, 1, 0.98, 0, () => face(cloud))
      p('M-49 32 L0 2 L49 32 Q28 41 -49 32Z', w('#365564', black, 4, 36), black, 2)
      both(() => {
        l('M0 6 L33 30 L6 22 M0 11 L15 26 M1 30 L43 31', gilt, 1.18)
        at(27, 33, 0.78, 0.8, 1.4, () => ribbon(jade))
      })
      jewel(0, 26, 7, jade)
      break
    case 'gargoyle':
      wings(iron, true)
      tigerBody(iron)
      at(0, 43, 1.09, 1.1, 0, () => head('#8c9a9d', 'ram', true))
      break
    case 'golem':
      both(() => at(0, 49, 0.87, 0.9, 0, () => pinion(iron)))
      at(0, -5, 1.12, 1.08, 0, () => soldier(iron))
      both(() => at(41, 62, 1.41, 1.33, -0.2, () => paw(iron)))
      p('M-20 40 L-28 15 L-9 1 L19 6 L25 36 L13 51 L-14 51Z', w('#8c9387', iron, 5, 38), black, 2.8)
      p('M-20 21 L-2 26 L22 18 L9 38 L-9 36 Z')
      jewel(0, 30, 9, jade)
      l('M-10 2 L-5 8 L-8 16 L1 26 M13 38 L9 43 L7 49', black, 2.1)
      break
    case 'oni':
      both(() => at(15, 48, 0.87, 1, 0.4, () => flame(red)))
      soldier('#892921')
      at(0, 31, 1.25, 1.1, 0, () => head('#eb4f31', 'bull'))
      break
    case 'wyrm':
      tail(jade)
      both(() => at(21, 33, 0.97, 0.7, -0.38, () => pinion('#207b74')))
      at(-1, 33, 1.1, 0.97, 0, () => head(jade, 'fork', true))
      both(() => l('M11 49 C41 32 40 78 75 49 Q56 43 66 55', gilt, 1.45))
      break
    case 'gudiao':
      aloft('#9e593c')
      at(0, 34, 1, 1, 0, () => {
        mane('#512f34')
        face('#9d6f48')
        p('M-7 -15 Q-8 -29 2 -47 Q2 -30 8 -16Z', metal, black, 2)
        p('M-12 13 L0 2 L12 13 L0 42Z', metal, black, 2)
        l('M0 5 V32', silk, 1.3)
      })
      break
    case 'minotaur':
      at(0, 1, 1.2, 1, 0, () => soldier('#754431'))
      at(0, 30, 1.25, 1.22, 0, () => {
        mane('#672524')
        head('#b34b2c', 'bull', true)
        d(0, 12, 14, 8, black)
        d(0, 11, 12, 6, '#835142')
        both(() => d(6, 10, 2, 3, black, 0.5))
        l('M-4 14 C-12 23 12 23 4 14', gilt, 2.4)
      })
      at(-57, 49, 0.97, 1, -0.23, () => {
        l('M0 -34 V61', black, 6)
        p(
          'M-5 -23 Q-24 -27 -27 -37 Q-45 -3 -26 11 Q-25 -7 -5 -9 L13 -17 L3 -23Z',
          w(iron, black, -31, 7),
          black,
          2,
        )
        l('M-28 -31 Q-35 -12 -28 2 M-4 -17 L4 -17', silk, 2.6)
      })
      break
    case 'siren':
      disc(29, 19, '#16374a')
      tail('#256984')
      both(() => {
        at(19, 45, 1.22, 1.3, 0.62, () => ribbon('#31698d'))
        at(20, 31, 1.06, 0.95, -0.1, () => pinion(jade))
        at(11, 88, 1.36, 1, 0.12, () => cloudScroll(jade))
      })
      at(0, 20, 1.1, 0.97, 0, () => lady('#3398a5'))
      both(() => at(3, 12, 0.49, 0.62, 0, () => pinion(gilt)))
      break
    case 'qiongqi':
      wings('#ae6032')
      tigerBody('#9f542c')
      at(0, 42, 1.06, 1.04, 0, () => cat('#ec8838'))
      break
    case 'cerberus':
      both(() => {
        at(31, 60, 1.2, 1.2, -0.35, () => leg('#59282e'))
        at(19, 59, 0.94, 1.46, 0.24, () => flame(red))
      })
      torso('#743336')
      both(() =>
        at(28, 32, 0.91, 1, 0.26, () => {
          mane('#75252d')
          head('#8a3235', 'thorn', true)
        }),
      )
      jewel(0, 76, 9, red)
      break
    case 'thunder':
      both(() => {
        at(20, 33, 0.95, 1, 0.3, () => pinion(gilt))
        p('M23 48 L64 30 L49 51 L75 44 L44 79 L52 58 L30 64Z', gilt, black, 2)
      })
      tigerBody(iron)
      at(0, 36, 1, 1, 0, () => {
        mane(iron)
        head('#376278', 'fork', true)
        p('M2 -28 L-8 -11 L-2 -13 L-4 -5 L9 -20 L2 -17Z', silk, black, 0.8)
      })
      break
    case 'spider':
      both(() => {
        for (let i = 0; i < 4; i++)
          at(0, 31 + i * 11, 1 - i * 0.095, 1, 0.06 * i, () => {
            p('M14 15 L58 -16 L68 -13 L84 16 L82 43 L76 15 L60 -4 L23 28Z', black)
            l('M20 15 L59 -11 L67 -10 L80 14', red, 2.45)
            jewel(63, -10, 5, red)
          })
      })
      d(0, 63, 30, 32, black)
      d(0, 66, 27, 24, '#711026')
      at(0, 20, 1.16, 1.02, 0, () => lady(red))
      both(() => at(13, 22, 0.41, 0.46, -0.17, () => pinion(red)))
      at(0, 78, 0.75, 0.66, 0, () => face('#7b2842'))
      break
    case 'knight':
      at(-17, 18, 1.4, 1.25, 2.42, () => ribbon(red))
      at(0, -3, 0.9, 1.02, 0, () => soldier('#564164'))
      at(0, 32, 0.97, 0.87, 0, () => flame(plum))
      at(0, 70, 0.73, 0.76, 0, () => {
        mane(iron)
        both(() => p('M12 -15 L24 -34 L25 -4Z', iron, black, 2))
        p('M-22 -7 L0 -21 L22 -7 L10 37 L-10 37Z', w(iron, black, -17, 32), black, 2.1)
        eyes(red)
        jewel(0, -9, 7, plum)
        l('M-13 21 H13 M-11 29 L0 31 L11 29', gilt, 2)
      })
      at(43, 27, 0.86, 1, 0.41, () => {
        l('M0 -12 V80', black, 5)
        p('M0 -45 L8 -8 L0 5 L-7 -8Z', moon, black, 1.65)
        p('M-4 -9 L0 -36 L0 -4Z', iron)
        at(0, 0, 0.9, 0.8, 0.25, () => ribbon(red))
      })
      break
    case 'manticore':
      wings(plum, true)
      p('M30 66 C81 43 37 -19 4 0 L17 -19 C68 -23 95 53 36 81Z', w(plum, black, -15, 65), black, 2)
      p('M27 -15 Q-4 -24 -16 9 Q0 -1 17 -3Z', metal, black, 2)
      tigerBody('#743744')
      at(0, 44, 1.11, 1.12, 0, () => {
        mane('#ad3348')
        head('#bc7155', 'ram', true)
      })
      break
    case 'medusa':
      disc(44, 27, '#637149')
      both(() => {
        for (let j = 0; j < 5; j++) {
          at(4, 32 + 8 * j, 1.02 - j * 0.06, 0.82 + j * 0.02, 0.14 + 0.38 * j, () =>
            serpent(j % 2 ? '#589974' : '#337968', false),
          )
        }
        at(8, 53, 1.1, 0.86, 0.38, () => ribbon('#b59e4d'))
      })
      tail('#459e76')
      at(0, 20, 1.16, 1.06, 0, () => lady('#288a69'))
      both(() => {
        at(8, 17, 0.48, 0.65, -0.05, () => pinion(gilt))
        p(
          'M8 50 L21 41 L27 48 L34 46 Q41 30 48 46 Q29 47 39 62 L31 56 L27 59 L12 54',
          w('#23816d', black, 36, 67),
          black,
          1.2,
        )
        l('M11 51 Q24 43 24 52 Q24 56 21 53 M15 61 L25 64 L37 56', gilt, 0.85)
        l('M12 36 Q16 46 24 29 T37 25', gilt, 0.8)
        for (let i = 0; i < 5; i++) d(15 + i * 2, 33 + i * 0.8, 1, 0.85, gilt)
        l('M5.6 25.8 L11.5 23.4', '#00a485', 1.4)
      })
      jewel(0, 9, 5, jade)
      l('M-3 21 L0 23 L3 21', red, 0.85)
      break
    case 'taotie':
      disc(47, 33, '#742421')
      both(() => {
        at(30, 44, 1.2, 1.15, -0.35, () => leg('#4c635d'))
        at(32, 58, 1.08, 1, 0.23, () => cloudScroll('#655230'))
        at(0, 33, 1.34, 1.33, 0.03, () => pinion('#806742'))
      })
      at(0, 31, 1.58, 1.38, 0, () => {
        horns('bull', w('#d59c44', '#37695e', -35, 4, 0))
        horns('ram', w('#d59c44', '#276861', -17, 16, 0))
        face('#487166')
        both(() => {
          p(
            'M3 -15 L10 -24 L25 -21 L19 -10 L14 -14 L20 -18 L12 -20 L9 -14 L10 -11 L17 -15 L17 -8 L7 -4Z',
            black,
            gilt,
            0.72,
          )
          p('M19 4 L39 -3 L30 13 L37 10 L30 23 L21 28 L17 16Z', w('#48988d', black, 0, 22), black, 1.36)
          l('M21 5 L34 0 L26 12 L23 7 L29 5 M27 15 l6 -1 -6 6', gilt, 1.05)
        })
      })
      // A concentric bronze maw instead of a solid torso.
      d(0, 65, 36, 34, black)
      d(0, 65, 31, 31, '#916035')
      d(0, 65, 28, 29, '#43171e')
      d(0, 65, 19, 21, black)
      for (let i = 0; i < 18; i++)
        at(0, 65, 1, 1, (Math.PI * i) / 9, () => {
          p('M-4 -28 L3 -28 Q4 -17 -3 -14 Q-1 -21 -4 -28Z', moon, black, 1.15)
          p('M-3 -30 L0 -34 L3 -30', gilt)
        })
      at(0, 65, 1, 1, 0, () => {
        d(0, 0, 13, 14, '#581f44')
        l('M0 10 C16 5 10 -10 2 -8 S-10 2 -3 5 T2 1', '#e9687a', 1.8)
      })
      both(() => at(39, 90, 1.21, 1.43, -0.12, () => paw('#39796d')))
      break
    case 'hydra':
      // Four paired necks, then the forward head, in staggered depth order.
      both(() => {
        for (let j = 3; j >= 0; j--) {
          at(j * 3, 59 + j * 7, 1.03, 1.19, 0.29 + 0.37 * j, () =>
            serpent(j % 2 ? '#53837d' : '#68874d', true),
          )
        }
        at(13, 93, 1.23, 1.22, -0.04, () => cloudScroll('#356766'))
      })
      tail('#437066')
      at(-4, 75, 1.14, 1.08, -0.38, () => serpent('#559775', true))
      at(-10, 4, 0.46, 0.38, -0.42, () => horns('fork', metal))
      both(() => at(4, 84, 1.05, 0.79, 0.4, () => cloudScroll('#58836d')))
      jewel(0, 83, 8, jade)
      break
    case 'baihu':
      disc(40, 31, '#bc8634')
      both(() => {
        at(6, 45, 1.31, 1.37, -0.26, () => pinion('#748992'))
        at(20, 39, 1.21, 1, 0.46, () => cloudScroll(iron))
        at(13, 62, 1.13, 0.93, 0.24, () => leg(iron))
        at(35, 66, 1.36, 1.25, -0.23, () => leg(cloud))
        for (let j = 0; j < 3; j++) at(38, 72 + j * 5, 1, 1, -0.2 * j, () => p('M-8 -3 L18 1 L14 5Z'))
      })
      at(0, 37, 1.28, 1.22, 0, () => cat('#ebe6cf', true))
      both(() => {
        p('M7 66 Q19 67 32 53 L24 67 L34 64 L18 78 L17 86 L3 79Z', moon, black, 1.2)
        p('M7 70 L28 60 L16 72 L21 71 L9 77Z')
        at(21, 76, 0.82, 0.77, 0.35, () => ribbon('#2c6f7a'))
        l('M18 50 Q57 42 74 51 M21 53 Q59 51 75 65', silk, 1.05)
      })
      jewel(0, 75, 11, jade)
      break
    case 'spirit_chest':
      p('M-39 37 Q-40 9 0 10 Q40 9 39 37 V80 L0 91 -39 80Z', w('#d4482d', '#671f25', 18, 83), black, 4)
      both(() => {
        p('M0 14 Q32 14 34 36 L0 41Z', w('#306360', black, 10, 35), gilt, 2.4)
        l('M0 44 L39 38 M0 85 L34 76 V42 M22 16 Q31 21 29 38', gilt, 4.2)
        l('M16 57 H28 V67 H23 V62', gilt, 2.4)
      })
      d(0, 52, 17, 16, black)
      d(0, 52, 14, 13, gilt)
      jewel(0, 53, 11, red)
      jewel(0, 52, 4, silk)
      break
    case 'soup':
      p('M-40 36 Q-32 73 -12 75 L-14 81 H14 L12 75 Q32 73 40 36Z', w(silk, red, 34, 70), black, 4)
      d(0, 36, 42, 15, black)
      d(0, 35, 38, 12, silk)
      d(0, 36, 32, 9, red)
      for (let i = 0; i < 3; i++)
        at(i * 14 - 14, 35, 1, 1, 0, () =>
          p('M0 0 C-15 -12 13 -18 0 -32 C18 -19 -8 -13 4 0Z', cloud, black, 1.2),
        )
      l('M-29 58 Q0 72 29 58', silk, 4)
      break
    case 'magnet':
      d(0, 47, 39, 39, black)
      d(0, 47, 35, 35, gilt)
      d(0, 47, 31, 31, jade)
      d(0, 47, 17, 17, black)
      d(0, 47, 12, 12, silk)
      for (let i = 0; i < 4; i++)
        at(0, 47, 1, 1, i * Math.PI * 0.5 + 0.23, () => {
          p('M0 -12 L15 -32 H6 L0 -46 L-7 -32 H-15Z', gilt, black, 2.3)
          l('M4 -30 L0 -37 L-4 -30', silk, 1.5)
        })
      jewel(0, 47, 9, red)
      break
    case 'rod':
      at(0, 45, 1, 1, 0.49, () => {
        p('M-19 -40 L20 -40 L17 34 L1 45 L-18 34Z', metal, black, 4)
        l('M-15 30 V-34 H15 V30 L0 39 Z', red, 2.6)
        p('M7 -30 L-12 8 L1 5 L-4 31 L13 -7 L1 -4Z', red, black, 1.5)
        at(0, -20, 0.96, 1, 0.3, () => ribbon(red))
      })
      break
    default:
      if (hero < 0) {
        jewel(0, 45, 29)
        break
      }
      // A complete painted swordsman is available even without a portrait manifest.
      {
        const col = [gilt, plum, red, '#dc9636', jade, '#257a97', '#ae4e30', '#978147'][hero]
        const mask = ['111', '011', '101', '001', '110', '010', '100', '000'][hero]
        disc(28, 17, col)
        at(-18, 28, -1, 1, 0.14, () => ribbon(col))
        both(() => {
          p('M4 56 L18 69 L21 101 L30 104 Q17 111 7 105 L5 85Z')
          p('M0 43 L17 38 Q15 74 34 88 Q20 99 0 81Z', w(col, black, 30, 95), black, 2.1)
          l('M10 55 Q17 83 28 89 L14 90', gilt, 1.35)
          at(17, 17, 1, 1, -0.55, () => {
            p('M-8 4 Q10 -4 11 15 L17 40 L-5 42 Q0 25 -8 4Z', w(col, black, 5, 35), black, 1.5)
            l('M-2 36 L13 34', gilt, 2)
          })
        })
        at(0, 4, 0.89, 0.91, 0, () => lady(col))
        d(0, -8, 10, 11, black)
        l('M-12 -4 L13 -7', gilt, 1.5)
        jewel(0, -5, 4.2, col)
        if (hero === 6 || hero === 7) {
          both(() => at(28, 43, 0.73, 0.87, -0.2, () => paw(col)))
        } else if (hero === 1 || hero === 4) {
          for (let i = 0; i < 7; i++)
            at(32, 52, 1.13, 0.84, -2 + i * 0.28, () => feather(i % 2 ? col : cloud))
        } else {
          at(29, 52, 1, 1, 0.42, () => {
            p('M-1 10 L-5 -51 L0 -68 L5 -51 L1 10Z', moon, black, 1.7)
            p('M0 -62 L3 -51 L0 -4Z', col)
            l('M-7 -1 H7 M0 2 V14', black, 4)
            l('M-7 -2 H7', gilt, 2)
            if (hero === 2 || hero === 3) at(0, -8, 0.53, 1, 0, () => flame(col))
          })
        }
        d(0, 42, 11, 11, black)
        for (let i = 0; i < 3; i++) {
          const y = 38 + i * 4
          if (mask[i] === '1') l('M-7 ' + y + 'h14', silk, 2.2)
          else l('M-7 ' + y + 'h4m6 0h4', silk, 2.2)
        }
      }
  }
  if (tier === 4 || tier === 3) sparks(tier === 4 ? gilt : red, 47, 60)
  return finish()
}
