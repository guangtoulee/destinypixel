import { Zones } from './zones'
import { glow } from './street'
import type { pixel } from './art'

type Brush = ReturnType<typeof pixel>
type Make = typeof pixel
const ink = '#0e0c24',
  steel = '#405072',
  silver = '#91b2da',
  gold = '#ffb641',
  pale = '#fff4bb',
  cyan = '#78ffff',
  rose = '#ff4d72'
const tau = Math.PI * 2
const atlas: Record<string, (p: Brush) => void> = {
  wisp,
  bat,
  kappa,
  warden,
  golem,
  oni,
  wyrm,
  thunder,
  spider,
  knight,
  manticore,
  hydra,
  baihu,
}
export function mythicalSprite(key: string, make: Make): HTMLCanvasElement | undefined {
  if (key === 'hydra_full' || key === 'baihu_full') return panorama(key === 'hydra_full', make)
  if (!Object.hasOwn(atlas, key)) return
  const p = key === 'hydra' || key === 'baihu' ? make(224, 188) : make(128, 112)
  atlas[key](p)
  return p.finish()
}

function wisp({ poly, line, dot, twin, star }: Brush) {
  const base = '#493181',
    frost = '#64caff',
    light = '#afffff'
  poly(base, 59, 72, 42, 42, 52, 17, 53, 34, 74, 3, 70, 29, 80, 28, 78, 52, 89, 35, 87, 64)
  poly(frost, 49, 47, 66, 24, 65, 35, 72, 30, 71, 52, 80, 40, 75, 57)
  twin(() => {
    poly(base, 64, 94, 37, 100, 9, 74, 6, 44, 21, 64, 22, 38, 12, 28, 25, 29, 42, 57)
    poly(frost, 48, 94, 17, 79, 11, 59, 26, 74, 26, 49, 23, 34, 38, 59)
    poly(light, 41, 88, 22, 80, 33, 80, 29, 56)
    poly(ink, 64, 98, 34, 80, 32, 44, 39, 35, 59, 54, 64, 51)
    poly('#dae6ff', 64, 94, 37, 77, 35, 39, 58, 56, 64, 53)
    poly('#7354b8', 38, 46, 53, 58, 43, 68)
    poly(rose, 41, 52, 47, 58, 43, 62)
    poly('#fffaff', 64, 89, 48, 72, 56, 56, 64, 54)
    poly(ink, 41, 66, 56, 71, 60, 80, 47, 76)
    line('#b02972', 2, 46, 81, 51, 80, 56, 83)
    line('#ba297a', 2, 49, 85, 54, 86)
    line(cyan, 2, 46, 70, 53, 73)
    star(light, 34, 25, 3)
  })
  poly('#d4398a', 64, 57, 70, 64, 64, 73, 58, 64)
  dot('#ffef96', 64, 64, 2)
  poly(ink, 60, 85, 68, 85, 64, 90)
}

function bat({ poly, line, twin, dot, box }: Brush) {
  twin(() => {
    poly('#453475', 61, 62, 34, 28, 15, 25, 2, 38, 7, 86, 20, 67, 33, 87, 37, 71, 51, 88)
    poly('#9c214e', 54, 63, 30, 35, 11, 36, 7, 72, 20, 61, 30, 74, 36, 65, 50, 81)
    poly('#ff3758', 44, 61, 20, 37, 14, 41, 11, 63, 22, 52, 32, 66, 33, 56)
    line('#23213f', 4, 7, 80, 19, 34, 33, 80)
    line('#9b8ae3', 2, 3, 43, 17, 28, 35, 30, 53, 51)
    poly(pale, 16, 34, 19, 17, 23, 34)
    poly('#463363', 63, 55, 44, 13, 36, 27, 39, 57, 53, 64)
    poly(rose, 50, 53, 43, 23, 40, 41)
    poly('#482753', 64, 70, 51, 96, 63, 90)
  })
  dot(ink, 64, 62, 23, 22)
  dot('#594683', 64, 56, 19, 16)
  twin(() => {
    poly(ink, 42, 46, 60, 54, 62, 65, 49, 66)
    line(rose, 5, 49, 55, 56, 61)
    line(pale, 2, 49, 55, 55, 59)
    poly('#fff7ed', 50, 69, 53, 88, 59, 69)
    box(rose, 52, 86, 3, 6)
  })
  dot(rose, 64, 66, 5, 3)
  poly('#cb2750', 58, 77, 64, 72, 70, 77, 64, 80)
}

function kappa({ poly, dot, line, box, twin, star }: Brush) {
  const grass = '#81c661',
    stone = '#174451',
    jade = '#37a18a'
  dot(stone, 64, 65, 39, 32)
  dot('#277d65', 64, 63, 36, 28)
  twin(() => {
    line(grass, 2, 24, 66, 38, 71, 45, 55, 37, 49)
    line(ink, 12, 54, 73, 44, 85, 43, 96)
    line(jade, 9, 54, 73, 44, 85, 43, 96)
    poly(grass, 43, 89, 27, 98, 34, 103, 39, 98, 45, 104, 51, 96)
    line(stone, 13, 45, 53, 36, 72, 20, 67)
    line(jade, 10, 45, 53, 36, 72, 20, 67)
    line(grass, 3, 44, 52, 33, 69, 24, 64)
    poly(grass, 23, 74, 10, 70, 9, 56, 14, 63, 21, 56, 20, 66, 29, 62)
    for (let j = 0; j < 3; j++) box(ink, 13 + j * 5, 60 + j, 2, 4)
    poly(jade, 46, 45, 23, 26, 26, 47, 47, 53)
  })
  dot(stone, 64, 68, 20, 20)
  dot('#e8cd82', 64, 68, 17, 18)
  for (let i = 0; i < 3; i++) line('#93594d', 2, 51, 62 + i * 8, 64, 66 + i * 8, 77, 62 + i * 8)
  line('#93594d', 2, 64, 60, 64, 85)
  dot(stone, 64, 36, 30, 25)
  dot(jade, 64, 36, 28, 22)
  dot(grass, 64, 30, 24, 14)
  twin(() => {
    dot(ink, 47, 36, 8, 9)
    dot(pale, 48, 37, 6, 6)
    dot(ink, 50, 35, 3)
    box('#fff', 48, 33, 2, 3)
    poly('#0e574f', 30, 27, 34, 12, 41, 16, 43, 6, 54, 13, 64, 16, 64, 24, 40, 20)
    line(pale, 2, 43, 22, 29, 35)
  })
  poly('#a3523a', 43, 46, 63, 40, 84, 46, 68, 59, 57, 58)
  poly(gold, 43, 46, 64, 41, 84, 46, 67, 50, 58, 49)
  line(pale, 2, 53, 45, 61, 44, 74, 45)
  dot(stone, 64, 17, 27, 8)
  dot(grass, 64, 15, 23, 7)
  dot('#1d83b5', 64, 14, 19, 5)
  line(cyan, 3, 47, 13, 57, 16, 77, 14)
  star(pale, 74, 12, 4)
}

function warden({ poly, line, dot, box, twin, star }: Brush) {
  const red = '#b73d51',
    jade = '#3b917e'
  poly('#262a46', 64, 37, 42, 45, 16, 96, 61, 90, 80, 98, 105, 87, 89, 48)
  twin(() => {
    box(ink, 42, 83, 15, 22)
    box(steel, 42, 86, 11, 16)
    box(ink, 35, 98, 22, 7)
    line(gold, 2, 37, 100, 48, 99, 55, 101)
    poly('#294e5a', 63, 45, 43, 41, 33, 51, 27, 73, 39, 76, 45, 66, 36, 91, 62, 95)
    line(jade, 3, 47, 48, 37, 53, 32, 68)
    line(gold, 1, 39, 89, 61, 94)
    poly('#795448', 37, 42, 55, 45, 51, 55, 28, 52)
    line(gold, 2, 29, 51, 48, 53)
    for (let j = 0; j < 3; j++) line(ink, 2, 49, 58 + 6 * j, 63, 63 + 6 * j)
    line(gold, 1, 47, 59, 63, 64)
  })
  box(ink, 43, 71, 42, 8)
  box(gold, 57, 71, 14, 8)
  box(red, 60, 73, 8, 4)
  dot(ink, 64, 34, 20, 18)
  dot('#203348', 64, 32, 15, 14)
  twin(() => {
    line(rose, 4, 50, 33, 59, 36)
    line(pale, 2, 53, 34, 59, 35)
    line(gold, 1, 55, 41, 60, 46)
  })
  poly('#754447', 25, 31, 63, 6, 102, 31, 64, 30)
  poly('#be7544', 30, 28, 63, 7, 87, 26)
  for (let i = 0; i < 7; i++) line(gold, 1, 65, 10, 33 + 9 * i, 28)
  line(gold, 3, 26, 30, 63, 28, 102, 30)
  poly(red, 60, 22, 64, 4, 68, 22, 64, 29)
  line(ink, 5, 110, 7, 101, 104)
  line(gold, 2, 109, 8, 100, 103)
  poly(silver, 105, 40, 109, 4, 120, 23, 115, 48)
  line(pale, 2, 109, 9, 118, 26, 114, 42)
  poly(red, 107, 44, 118, 51, 120, 72, 111, 64)
  line(steel, 9, 91, 60, 104, 58)
  dot(ink, 106, 58, 6)
  line(jade, 2, 103, 55, 102, 61)
  line(ink, 7, 32, 66, 15, 53)
  box(gold, 7, 54, 16, 5)
  dot(red, 15, 68, 12, 13)
  dot('#ff7854', 15, 67, 9, 10)
  box(ink, 7, 79, 16, 4)
  box(gold, 13, 82, 4, 9)
  star(pale, 15, 66, 5)
}

function golem({ poly, line, twin, dot, star, box }: Brush) {
  const deep = '#333451',
    rock = '#635e75',
    edge = '#ac98a2',
    crystal = '#58eab5'
  function stone(x: number, y: number, w: number, h: number) {
    poly(ink, x, y + 5, x + 5, y, x + w - 4, y, x + w, y + 9, x + w - 3, y + h, x + 6, y + h, x, y + h - 6)
    poly(
      deep,
      x + 2,
      y + 6,
      x + 6,
      y + 2,
      x + w - 5,
      y + 2,
      x + w - 1,
      y + 10,
      x + w - 5,
      y + h - 2,
      x + 6,
      y + h - 2,
    )
    poly(rock, x + 3, y + 6, x + 6, y + 3, x + w - 5, y + 3, x + w - 6, y + h - 8, x + 8, y + h - 5)
    poly(
      edge,
      x + 4,
      y + 8,
      x + 6,
      y + 2,
      x + w - 5,
      y + 2,
      x + w - 8,
      y + 6,
      x + 10,
      y + 7,
      x + 7,
      y + h - 8,
    )
    line(deep, 2, x + w - 7, y + 3, x + w - 10, y + 11, x + w - 12, y + 8, x + w - 13, y + 13)
  }
  twin(() => {
    stone(37, 67, 24, 29)
    stone(28, 86, 31, 19)
    line(crystal, 2, 32, 94, 49, 94, 52, 99)
    stone(36, 37, 30, 41)
    poly('#215c61', 11, 37, 17, 14, 28, 22, 32, 6, 41, 18, 43, 40)
    poly(crystal, 17, 32, 18, 17, 25, 23, 31, 9, 33, 29)
    stone(9, 26, 35, 26)
    stone(4, 51, 30, 36)
    for (let i = 0; i < 3; i++) box(rock, 9 + 7 * i, 77, 5, 10)
    line(crystal, 2, 11, 71, 16, 58, 27, 62, 22, 68, 18, 64)
    box(ink, 15, 36, 17, 8)
    line(gold, 2, 17, 42, 30, 39)
  })
  stone(42, 8, 44, 39)
  box(ink, 45, 24, 38, 12)
  line(crystal, 5, 48, 28, 64, 32, 80, 28)
  line(pale, 2, 53, 28, 64, 31, 75, 28)
  dot(ink, 64, 56, 17)
  dot(gold, 64, 56, 15)
  dot('#206064', 64, 56, 13)
  poly('#39b5a1', 64, 44, 72, 56, 64, 68, 56, 56)
  star(cyan, 64, 56, 6)
}

function oni({ poly, line, twin, dot, star, box }: Brush) {
  const red = '#cb3544',
    maroon = '#6f2136',
    flame = '#ff8150'
  twin(() => {
    line(ink, 18, 57, 78, 47, 89, 46, 100)
    line(red, 13, 57, 78, 47, 89, 46, 100)
    box(maroon, 33, 97, 24, 9)
    box(flame, 35, 99, 18, 4)
    line(maroon, 18, 52, 49, 36, 54, 34, 68)
    line(red, 14, 52, 49, 36, 54, 34, 68)
    line(flame, 5, 46, 46, 31, 53)
    dot(ink, 34, 68, 11)
    dot(red, 34, 67, 9)
    for (let i = 0; i < 3; i++) box(flame, 27 + 5 * i, 65, 3, 8)
  })
  dot(maroon, 64, 55, 25, 23)
  dot(red, 64, 55, 22, 21)
  twin(() => {
    poly(flame, 64, 59, 51, 60, 44, 53, 46, 50, 64, 53)
    poly(gold, 64, 73, 43, 66, 37, 84, 52, 81, 57, 89, 64, 84)
    for (let i = 0; i < 3; i++) poly(ink, 44 + i * 6, 70 + i, 48 + i * 6, 71 + i, 49 + i * 6, 80 + i)
    poly(ink, 64, 19, 45, 3, 41, 16, 32, 14, 38, 29, 27, 27, 39, 42, 56, 47)
    poly(silver, 52, 27, 39, 9, 47, 16, 63, 18)
    poly(gold, 43, 27, 46, 5, 56, 24)
    line(pale, 2, 46, 7, 48, 20)
  })
  dot(maroon, 64, 34, 23, 19)
  dot(red, 64, 33, 20, 18)
  twin(() => {
    line(ink, 5, 46, 26, 61, 31)
    line(gold, 3, 50, 31, 58, 34)
    line(pale, 2, 52, 31, 58, 33)
    poly(ink, 64, 38, 48, 36, 52, 47, 64, 49)
    poly(pale, 50, 40, 53, 30, 56, 44)
    poly(pale, 57, 40, 61, 40, 59, 45)
  })
  line(gold, 2, 60, 36, 61, 40, 67, 40, 68, 36)
  star(rose, 64, 21, 4)
  line(ink, 7, 28, 85, 14, 27)
  line(steel, 4, 28, 84, 14, 27)
  poly(steel, 5, 21, 19, 17, 29, 55, 15, 59)
  for (let i = 0; i < 5; i++) {
    const x = 7 + 2 * i,
      y = 24 + 7 * i
    line(silver, 2, x - 4, y, x + 15, y - 3)
    dot(ink, x + 5, y - 1, 2)
  }
  dot(gold, 24, 57, 4)
}

// Layered elliptical scales along a cubic spine. Distinct bands outline the belly and dorsal fins.
function spine(p: Brush, points: number[], r: number, sea: boolean, taper = 0) {
  const { dot, poly, line } = p
  const [ax, ay, bx, by, cx, cy, dx, dy] = points
  const path = Array.from({ length: 50 }, (_, i) => {
    const t = i / 49,
      s = 1 - t
    const x = Math.round(s * s * s * ax + 3 * s * s * t * bx + 3 * s * t * t * cx + t * t * t * dx)
    const y = Math.round(s * s * s * ay + 3 * s * s * t * by + 3 * s * t * t * cy + t * t * t * dy)
    const m = Math.max(2, Math.round(r * (1 - s * taper)))
    const nx = s * s * (by - ay) + 2 * s * t * (cy - by) + t * t * (dy - cy)
    const ny = s * s * (ax - bx) + 2 * s * t * (bx - cx) + t * t * (cx - dx)
    const norm = Math.hypot(nx, ny) || 1
    return { x, y, m, u: nx / norm, v: ny / norm }
  })
  for (const [i, { x, y, m }] of path.entries()) {
    if (i % 5 === 0 && m > 4) poly(sea ? '#6cd5da' : gold, x - m + 3, y + 3, x - m - 5, y - 9, x, y - 3)
    dot(ink, x, y, m + 1)
  }
  for (const { x, y, m } of path) dot(sea ? '#213659' : '#125261', x, y, m)
  for (const { x, y, m } of path) dot(sea ? '#297489' : '#2aa797', x - 1, y - 1, m - 2)
  for (const { x, y, m } of path) if (m > 4) dot(sea ? '#39afb3' : '#7fd8a6', x - 3, y - 2, m - 5)
  for (const [i, { x, y, m, u, v }] of path.entries()) {
    if (m <= 5 || i % 3 !== 0) continue
    const k = m * 0.65
    line(sea ? '#224574' : '#185764', 2, x - k * u, y - k * v, x + 3 * v, y - 3 * u, x + k * u, y + k * v)
    line(
      sea ? '#50d4ce' : '#d2f586',
      1,
      x - k * u + v,
      y - k * v - u,
      x + 4 * v,
      y - 4 * u,
      x + k * u + v,
      y + k * v - u,
    )
    dot(sea ? '#a0efff' : pale, x - 4, y - 2, 1)
  }
}

function wyrm(p: Brush) {
  const { line, poly, dot, twin, star } = p
  spine(p, [18, 57, 10, 106, 115, 115, 101, 69], 10, false, 0.94)
  spine(p, [101, 69, 97, 45, 44, 94, 57, 38], 10, false)
  twin(() => {
    line('#2b2435', 5, 54, 59, 35, 68, 28, 80)
    line('#6bcc99', 3, 54, 59, 35, 68, 28, 80)
    for (let j = 0; j < 3; j++) line(pale, 2, 28, 79, 17 + j * 6, 79 + j * 4)
    poly('#205566', 64, 28, 47, 11, 46, 21, 27, 13, 37, 35, 28, 36, 46, 46, 37, 49, 51, 59, 64, 57)
    poly('#4bd591', 58, 27, 34, 20, 42, 35, 35, 37, 48, 41, 44, 49, 55, 51)
    line(gold, 4, 52, 31, 39, 8, 30, 4)
    line(pale, 2, 41, 13, 44, 3)
    poly(gold, 40, 30, 19, 19, 23, 34, 38, 41)
    line(pale, 2, 37, 31, 22, 24)
  })
  dot('#205566', 64, 34, 21, 18)
  dot('#4bb789', 64, 34, 17, 16)
  twin(() => {
    poly(ink, 63, 33, 43, 24, 49, 39, 61, 42)
    line(gold, 3, 50, 32, 59, 36)
    line(pale, 1, 51, 32, 59, 35)
    poly('#b63854', 64, 47, 52, 41, 55, 57, 64, 60)
    poly(pale, 51, 43, 58, 45, 54, 54)
    line(gold, 2, 54, 44, 30, 55, 10, 42, 6, 49, 8, 51)
    line(pale, 1, 43, 45, 24, 48, 20, 43)
  })
  dot('#a8f3a6', 64, 41, 11, 5)
  dot(ink, 58, 41, 2)
  dot(ink, 70, 41, 2)
  star(gold, 64, 22, 4)
  poly(gold, 57, 57, 64, 59, 72, 55, 64, 71)
}

function thunder({ poly, line, dot, box, twin, star }: Brush) {
  const indigo = '#4843a2',
    mauve = '#8e78d3'
  // Thunder drums and a ring of braided lightning.
  for (let i = 0; i < 7; i++) {
    const t = (i * Math.PI) / 6,
      x = Math.round(64 - 48 * Math.cos(t)),
      y = Math.round(66 - 48 * Math.sin(t))
    dot(ink, x, y, 14)
    dot(gold, x, y, 12)
    dot('#8e3643', x, y, 10)
    for (let j = 0; j < 3; j++) {
      const a = (j * tau) / 3
      dot(pale, Math.round(x + Math.cos(a) * 5), Math.round(y + Math.sin(a) * 5), 3)
      line(gold, 1, x, y, x + Math.cos(a + 0.4) * 7, y + Math.sin(a + 0.4) * 7)
    }
  }
  dot(ink, 64, 67, 34, 27)
  dot(indigo, 64, 68, 30, 25)
  twin(() => {
    poly(mauve, 62, 74, 39, 57, 27, 69, 37, 70, 23, 95, 44, 88, 39, 103, 58, 90)
    line(ink, 13, 46, 74, 51, 84, 37, 96)
    line(indigo, 11, 46, 74, 51, 84, 37, 96)
    line(cyan, 2, 45, 78, 48, 83, 36, 95)
    dot(ink, 34, 97, 14, 7)
    dot(mauve, 34, 96, 12, 6)
    for (let i = 0; i < 3; i++) poly(pale, 23 + 7 * i, 96, 27 + i * 7, 96, 20 + i * 7, 106)
    poly('#413479', 64, 57, 33, 19, 39, 43, 19, 36, 32, 57, 19, 53, 30, 69, 49, 75)
    poly('#8d77dd', 51, 56, 29, 44, 43, 58, 29, 58, 49, 68)
    poly(gold, 48, 39, 29, 24, 35, 37, 26, 37, 43, 51)
    line(pale, 2, 31, 28, 38, 40, 31, 38)
  })
  dot(ink, 64, 51, 23)
  dot(indigo, 64, 51, 21)
  twin(() => {
    poly('#9f8de7', 62, 44, 53, 33, 43, 43, 47, 58, 64, 67)
    poly(ink, 60, 52, 39, 40, 50, 57, 60, 56)
    line(cyan, 3, 49, 48, 58, 53)
    box('#fff', 53, 50, 4, 2)
    line(pale, 2, 52, 63, 43, 61, 54, 58)
    line(gold, 2, 42, 68, 51, 76, 64, 79)
    line(cyan, 3, 4, 88, 21, 70, 12, 68, 25, 52)
    line(pale, 1, 4, 88, 21, 70, 12, 68, 25, 52)
  })
  poly(ink, 56, 57, 72, 57, 64, 63)
  poly(gold, 63, 30, 70, 29, 64, 38, 70, 38, 60, 50, 63, 42, 58, 42)
  star(cyan, 64, 80, 6)
}

function spider({ poly, line, dot, box, twin, star }: Brush) {
  const purple = '#653673',
    berry = '#cc2862',
    pink = '#ffa3b7'
  dot(ink, 64, 48, 33, 37)
  dot(purple, 64, 48, 31, 35)
  twin(() => {
    poly(berry, 49, 31, 33, 36, 44, 59, 51, 50)
    for (let i = 0; i < 4; i++) {
      const x = 26 - 6 * i,
        y = 7 + i * 19,
        u = i === 0 ? 8 : 4 + 7 * i,
        v = 45 + 16 * i
      const joints = [53, 51 + i * 7, x + 7, y + 5, x, y, u, v]
      line(ink, 7, ...joints)
      line(purple, 4, ...joints)
      line(rose, 2, x + 9, y + 10, x, y, u, v)
      dot(gold, x, y, 3)
      box(pale, x - 1, y - 2, 2, 2)
      line(gold, 2, x + 4, y + 14, x + 8, y + 9)
      poly(pale, u - 1, v - 3, u + 3, v - 2, u, v + 7)
    }
    line(gold, 2, 30, 45, 52, 68, 64, 70)
  })
  dot(ink, 64, 65, 22)
  dot('#3d2456', 64, 68, 19)
  twin(() => {
    poly(ink, 60, 76, 44, 75, 48, 93, 58, 97)
    poly(gold, 57, 77, 48, 76, 52, 90, 57, 94)
    for (let i = 0; i < 3; i++) {
      dot(rose, 48 + 5 * i, 69 - i, 3)
      dot(pale, 48 + 5 * i, 69 - i, 1)
    }
    line('#c37ecd', 2, 41, 61, 50, 57, 47, 51)
  })
  dot(ink, 64, 32, 17, 22)
  dot(pink, 64, 33, 13, 15)
  dot('#ffe4cc', 64, 36, 11, 11)
  twin(() => {
    poly('#271539', 64, 12, 44, 17, 41, 38, 34, 54, 47, 50, 43, 60, 54, 56, 51, 32, 62, 25)
    line('#a35c9a', 2, 59, 16, 48, 22, 45, 34, 49, 41, 42, 50)
    line(ink, 3, 54, 33, 61, 35)
    line(rose, 2, 57, 35, 61, 36)
    dot(berry, 43, 18, 6)
    line(gold, 2, 36, 24, 62, 11)
    star(pale, 44, 17, 3)
    box(gold, 49, 33, 2, 12)
    poly(berry, 64, 56, 51, 45, 48, 51, 60, 66)
    line(pale, 2, 51, 45, 63, 57)
  })
  line('#aa304e', 1, 62, 42, 66, 42)
  poly(gold, 57, 18, 64, 4, 71, 18, 64, 27)
  dot(berry, 64, 17, 4)
  star(pale, 64, 17, 2)
}

function knight({ poly, line, dot, box, twin, star }: Brush) {
  const emerald = '#18ad8e',
    mint = '#bcffae',
    iron = '#403761'
  // Disembodied green flame above the open collar, helmet carried under the arm.
  poly(emerald, 63, 43, 43, 33, 42, 11, 54, 25, 54, 18, 68, 4, 64, 19, 79, 9, 75, 25, 86, 21, 80, 38)
  poly(mint, 62, 36, 54, 24, 62, 27, 67, 16, 69, 27, 78, 24, 71, 36)
  poly('#602258', 37, 39, 15, 90, 35, 84, 32, 104, 52, 95, 88, 95, 112, 101, 98, 48)
  poly('#a13555', 30, 56, 45, 87, 23, 84)
  twin(() => {
    line(ink, 14, 56, 71, 47, 84, 45, 100)
    line(iron, 11, 56, 71, 47, 84, 45, 100)
    dot(ink, 43, 99, 11, 5)
    line(silver, 2, 42, 84, 45, 93, 36, 98)
    poly(steel, 64, 78, 40, 86, 45, 69, 64, 64)
    for (let i = 0; i < 3; i++) line(ink, 2, 43 + i, 84 - 5 * i, 61, 77 - 5 * i)
    line(ink, 12, 45, 45, 36, 55, 32, 66)
    line(silver, 3, 44, 42, 35, 55, 30, 67)
    poly(ink, 64, 72, 41, 54, 31, 38, 39, 27, 51, 32, 62, 43)
    poly(steel, 62, 66, 44, 53, 34, 39, 39, 30, 53, 34, 64, 46)
    poly('#9293b5', 33, 41, 39, 29, 54, 35, 46, 45)
    line(gold, 2, 30, 41, 45, 47, 55, 37)
    line(cyan, 1, 41, 49, 60, 61, 64, 51)
    poly(iron, 48, 28, 50, 36, 64, 41, 64, 32)
    line(gold, 2, 48, 28, 64, 32)
  })
  star(mint, 64, 60, 4)
  line(ink, 7, 35, 82, 17, 21)
  line(gold, 4, 34, 82, 17, 24)
  poly('#116687', 29, 57, 17, 51, 4, 8, 18, 18)
  poly(silver, 26, 56, 5, 9, 14, 39)
  line(cyan, 2, 29, 56, 16, 19, 5, 9, 14, 39, 26, 56)
  line(gold, 4, 13, 63, 43, 52)
  dot(ink, 32, 67, 7)
  dot(steel, 32, 65, 5)
  dot(ink, 94, 65, 17, 20)
  dot(iron, 94, 65, 15, 18)
  dot(silver, 94, 62, 13, 13)
  box(ink, 80, 60, 29, 11)
  line(mint, 3, 82, 62, 94, 66, 107, 62)
  line(gold, 2, 94, 48, 94, 70)
  for (let j = 0; j < 5; j++) box(iron, 85 + 4 * j, 70, 2, 11)
  poly(rose, 89, 48, 94, 37, 116, 26, 122, 45, 109, 38, 98, 44, 98, 49)
}

function manticore({ poly, line, dot, twin, star }: Brush) {
  const hide = '#a03951',
    mane = '#672645',
    sun = '#f38043'
  for (let i = 0; i <= 15; i++) {
    const t = (i * 3.3) / 15 - 0.24,
      x = Math.round(82 + 28 * Math.cos(t)),
      y = Math.round(44 - 34 * Math.sin(t))
    dot(ink, x, y, 8)
    dot(mane, x, y, 6)
    dot('#d07161', x + 1, y - 2, 4)
    dot(gold, x, y - 4, 2)
  }
  poly(rose, 48, 24, 58, 44, 45, 48, 31, 39, 48, 41)
  twin(() => {
    poly(mane, 63, 73, 21, 27, 4, 18, 12, 69, 25, 59, 31, 71, 44, 63)
    poly(hide, 60, 67, 24, 32, 9, 26, 14, 61, 24, 49, 31, 63, 36, 54)
    line(sun, 3, 13, 60, 10, 25, 29, 56, 19, 30, 45, 53)
    line(gold, 2, 7, 22, 23, 28, 49, 56)
  })
  dot(ink, 64, 76, 36, 18)
  dot(hide, 64, 75, 34, 18)
  twin(() => {
    line(mane, 12, 47, 77, 29, 82, 21, 96)
    line(sun, 7, 47, 76, 29, 82, 21, 96)
    line(ink, 15, 53, 76, 48, 97)
    line(sun, 10, 53, 77, 48, 97)
    for (const x of [43, 19]) {
      dot(mane, x, 98, 10, 5)
      for (let j = 0; j < 3; j++) poly(pale, x - 8 + 6 * j, 96, x - 5 + 6 * j, 96, x - 12 + 6 * j, 105)
    }
    poly(mane, 64, 87, 31, 79, 37, 68, 22, 57, 35, 55, 27, 42, 42, 45, 43, 28, 56, 38, 64, 30)
    poly(hide, 64, 80, 38, 75, 46, 65, 30, 58, 43, 55, 35, 48, 48, 47, 50, 38, 62, 49)
    line(sun, 2, 44, 61, 49, 72, 59, 75)
    line(gold, 2, 47, 40, 39, 36, 39, 27)
  })
  dot(sun, 64, 55, 18, 17)
  twin(() => {
    poly(ink, 61, 52, 44, 43, 51, 56, 60, 58)
    line(pale, 3, 51, 50, 58, 54)
    dot('#ffcd79', 57, 62, 7, 5)
    poly(pale, 52, 64, 58, 64, 54, 77)
  })
  poly(ink, 57, 57, 71, 57, 64, 63)
  star(rose, 64, 44, 4)
}

// Boss renderers follow the same integer grid at twice the resolution.
function hydra(p: Brush) {
  const { g, line, dot, poly, twin, star, box } = p
  const abyss = '#243256',
    wave = '#278fa4',
    emerald = '#5cf8d5',
    venom = '#ff5584'
  // Four pairs of lateral serpents, each with a recurved neck and an open, fork-tongued jaw.
  function viper(x: number, y: number, angle: number) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    poly(ink, -16, -6, -1, -15, 13, -11, 18, 0, 12, 12, -2, 21, -12, 17, 2, 10, 4, 3, -15, 3)
    poly(abyss, -15, -5, 0, -14, 12, -10, 17, -2, 9, 11, -12, 17, 7, 2, -14, 1)
    poly('#952449', -10, 15, 7, 4, -12, 2, -12, 0, 9, 2, 8, 7)
    poly(wave, -15, -5, -4, -10, 1, -13, 13, -8, 14, -3, 10, 3, -1, 0, -14, 0)
    poly('#71e2dc', -15, -6, -5, -9, 1, -12, 2, -9, -4, -6, -6, -4)
    line(cyan, 1, -14, -5, -9, -6, -5, -6)
    poly(ink, -7, -5, 9, -12, 3, -3, -6, -1)
    line(venom, 3, -3, -4, 4, -7)
    box(pale, -2, -6, 2, 2)
    dot(ink, -12, -3, 1)
    poly('#8ee9cc', -8, 17, 8, 9, 14, 4, 10, 12, 0, 18, -6, 19)
    for (let j = 0; j < 3; j++) {
      const a = -12 + j * 5
      poly('#d6feff', a, 0, a + 3, 1, a + 2, j === 0 ? 9 : 5)
      poly('#fff1d0', a, 16 - j * 2, a - 1, 11 - j * 2, a + 3, 14 - j * 2)
    }
    line(venom, 1, 3, 8, -15, 11, -19, 9)
    line(venom, 1, -15, 11, -18, 15)
    poly(abyss, 4, -10, 14, -23, 13, -12, 20, -16, 14, 0)
    line(emerald, 2, 3, -9, 13, -19, 12, -12, 18, -15)
    g.restore()
  }
  twin(() => {
    spine(p, [109, 135, 37, 94, 126, 50, 72, 25], 9, true)
    viper(69, 27, 0.06)
    spine(p, [85, 123, 6, 108, 91, 49, 36, 55], 9, true)
    viper(31, 57, -0.28)
    spine(p, [70, 145, 20, 102, 97, 103, 61, 77], 9, true)
    viper(59, 78, -0.54)
    spine(p, [106, 148, 37, 143, 68, 92, 22, 106], 10, true)
    viper(20, 106, -0.31)
  })
  spine(p, [15, 147, 66, 106, 104, 181, 179, 137], 11, true, 0.8)
  spine(p, [197, 125, 222, 137, 144, 169, 90, 137], 11, true, 0.94)
  spine(p, [47, 140, 28, 177, 188, 163, 166, 147], 12, true)
  spine(p, [176, 163, 216, 135, 91, 162, 67, 154], 12, true)
  spine(p, [31, 149, -8, 177, 156, 174, 130, 144], 10, true, 0.88)
  // Center serpent has a bronze pectoral clasp and a flared king cobra hood.
  dot(ink, 112, 119, 33, 33)
  twin(() => {
    poly(abyss, 112, 143, 80, 129, 88, 103, 74, 77, 76, 44, 95, 12, 112, 32)
    poly(wave, 112, 36, 94, 21, 83, 43, 79, 73, 94, 94, 86, 122, 112, 142)
    poly('#448b9f', 103, 36, 98, 30, 85, 55, 86, 76, 99, 93, 111, 135)
    for (let i = 0; i < 5; i++) {
      const y = 47 + 11 * i
      line(ink, 4, 86 + i, y, 95 + i, y + 5, 102, y + 4)
      line(emerald, 2, 86 + i, y - 2, 95 + i, y + 3, 102, y + 2)
    }
    poly(abyss, 112, 65, 93, 75, 93, 127, 112, 145)
    for (let i = 0; i < 6; i++) {
      const y = 85 + i * 8
      poly(i % 2 ? '#76b8a5' : '#458395', 95, y - 3, 112, y + 3, 112, y + 10, 95, y + 4)
      line('#bdeecf', 1, 95, y - 3, 112, y + 3)
    }
    line(ink, 7, 86, 109, 101, 121, 112, 122)
    line(gold, 4, 86, 109, 101, 121, 112, 122)
    line(pale, 1, 86, 107, 101, 119, 112, 120)
  })
  dot(ink, 112, 122, 13)
  dot(gold, 112, 122, 11)
  dot(abyss, 112, 122, 9)
  poly(emerald, 112, 114, 118, 122, 112, 131, 106, 122)
  star('#d5ffff', 112, 122, 4)
  dot(ink, 112, 47, 28, 30)
  dot('#4dbab8', 112, 47, 25, 28)
  poly(ink, 92, 54, 132, 54, 129, 84, 122, 97, 102, 97, 95, 86)
  poly('#91304d', 96, 58, 128, 59, 124, 84, 118, 93, 105, 93, 99, 82)
  dot('#380d35', 112, 71, 12, 13)
  twin(() => {
    poly(ink, 109, 40, 82, 24, 86, 45, 101, 51, 109, 49)
    poly(abyss, 110, 41, 86, 33, 92, 46, 109, 54)
    poly('#ab2455', 108, 40, 86, 34, 94, 44, 106, 46)
    line(venom, 5, 94, 39, 105, 43)
    line('#ffecad', 2, 94, 38, 102, 41)
    line(ink, 1, 99, 39, 99, 43)
    poly('#65fce2', 110, 37, 104, 34, 96, 23, 92, 28, 85, 23, 95, 35)
    line('#bffff7', 1, 110, 37, 96, 25, 85, 23)
    poly(abyss, 89, 29, 82, 6, 96, 18, 97, 4, 108, 24)
    poly(gold, 94, 30, 85, 11, 100, 23, 98, 11, 106, 24)
    line(pale, 1, 85, 10, 100, 24, 98, 11)
    line(wave, 3, 91, 60, 97, 85, 106, 97, 112, 98)
    poly('#92c5ce', 93, 53, 103, 55, 98, 77)
    poly('#fff5de', 93, 53, 100, 53, 98, 74)
    poly('#b9ffef', 105, 52, 109, 53, 107, 63)
    poly('#fff4e6', 98, 84, 103, 75, 104, 89)
  })
  poly(gold, 102, 17, 112, 4, 122, 17, 112, 36)
  poly('#b84a48', 106, 17, 112, 11, 118, 17, 112, 28)
  star(pale, 112, 17, 4)
  dot(abyss, 112, 52, 17, 7)
  dot(wave, 112, 50, 16, 6)
  dot(emerald, 112, 48, 13, 3)
  dot(ink, 105, 49, 2, 3)
  dot(ink, 119, 49, 2, 3)
  line('#cf315e', 6, 112, 82, 117, 91, 111, 105)
  line(venom, 3, 112, 83, 116, 90, 111, 103, 101, 109)
  line(venom, 2, 111, 103, 116, 110)
}

function baihu({ line, dot, poly, twin, star, box }: Brush) {
  const fur = '#ece9e6',
    white = '#fffaf0',
    silver = '#a0b9d6',
    dark = '#283044',
    blue = '#597395',
    sun = '#ee8b36'
  // Striped tail curls over the hindquarters.
  for (let layer = 0; layer < 2; layer++)
    for (let i = 0; i < 47; i++) {
      const a = i * 0.088 - 1.66
      const x = Math.round(157 + 44 * Math.cos(a)),
        y = Math.round(63 + 46 * Math.sin(a))
      if (!layer) dot(ink, x, y, 11)
      else {
        dot(silver, x, y, 9)
        dot(i % 7 < 3 ? dark : fur, x - 2, y - 2, 7)
      }
    }
  poly(white, 155, 9, 142, 3, 129, 7, 139, 10, 119, 15, 147, 21, 158, 24)
  line(silver, 2, 154, 17, 140, 12, 126, 15)
  dot(ink, 112, 99, 66, 55)
  dot(blue, 112, 97, 62, 53)
  twin(() => {
    // Rear feet and plated forearms, marked with dark broken stripes.
    dot(ink, 48, 112, 31, 29)
    dot(silver, 48, 110, 29, 26)
    for (let i = 0; i < 3; i++) poly(dark, 20 + i * 2, 100 + i * 8, 43, 103 + i * 7, 23 + i * 2, 107 + i * 8)
    poly(ink, 70, 91, 44, 112, 28, 138, 39, 159, 75, 167, 88, 142)
    poly(silver, 70, 95, 44, 116, 32, 138, 42, 155, 75, 161, 87, 130)
    poly(fur, 63, 101, 44, 116, 33, 137, 51, 145, 66, 139)
    for (let j = 0; j < 3; j++) {
      const x = 48 - j * 6,
        y = 112 + j * 10
      poly(dark, x, y, x + 10, y + 1, x + 17, y + 12, x + 5, y + 7)
    }
    line(ink, 14, 43, 144, 66, 136)
    line(sun, 11, 43, 144, 66, 136)
    line(gold, 7, 43, 144, 66, 136)
    line(pale, 2, 42, 142, 64, 134)
    dot(ink, 53, 159, 29, 16)
    dot(silver, 53, 158, 27, 15)
    for (let i = 0; i < 4; i++) {
      const x = 29 + i * 13,
        y = 158 + Math.round(Math.sin(i) * 6)
      dot(blue, x, y, 9, 10)
      dot(fur, x - 2, y - 3, 8, 10)
      dot(white, x - 3, y - 4, 5, 6)
      poly(ink, x - 5, y + 2, x + 2, y + 4, x - 9, y + 18)
      poly(pale, x - 5, y + 4, x, y + 5, x - 8, y + 14)
    }
    // Spurred shoulder pauldrons.
    poly(ink, 76, 61, 54, 45, 23, 30, 28, 56, 6, 51, 24, 76, 9, 78, 31, 96, 59, 106, 80, 85)
    poly(sun, 69, 60, 46, 49, 26, 34, 33, 61, 13, 55, 28, 76, 15, 79, 40, 96, 59, 101, 75, 82)
    poly(gold, 70, 60, 27, 37, 34, 58, 53, 69, 18, 59, 36, 80, 23, 80, 59, 96, 72, 72)
    line(pale, 2, 27, 36, 46, 50, 68, 56)
    line(pale, 2, 14, 55, 47, 69, 29, 70, 36, 78)
    dot(ink, 51, 81, 21)
    dot(sun, 51, 81, 19)
    dot(gold, 51, 80, 17)
    dot(dark, 51, 80, 15)
    dot(blue, 51, 79, 13)
    line(gold, 3, 51, 67, 39, 78, 51, 90, 61, 80, 51, 74, 47, 80, 51, 83)
    line(pale, 1, 51, 66, 39, 77, 51, 89)
    star(pale, 41, 69, 3)
    // Layered cheek fur and bib.
    poly(ink, 111, 165, 91, 148, 91, 154, 65, 122, 73, 125, 56, 82, 106, 69)
    poly(silver, 112, 159, 99, 138, 98, 151, 76, 128, 84, 128, 60, 85, 112, 75)
    poly(white, 111, 142, 83, 119, 89, 121, 73, 95, 111, 101)
    line(dark, 3, 67, 104, 84, 125, 76, 122)
    line(sun, 5, 67, 96, 82, 113, 112, 131)
    line(pale, 2, 67, 94, 82, 111, 112, 129)
    // Ears.
    poly(ink, 88, 33, 68, 16, 55, 18, 58, 39, 72, 56)
    poly(fur, 87, 35, 68, 19, 58, 20, 61, 38, 72, 51)
    poly(dark, 80, 34, 66, 22, 60, 24, 65, 37, 76, 45)
    poly('#d58478', 74, 38, 64, 28, 66, 34)
  })
  dot(ink, 112, 65, 51, 46)
  dot(silver, 112, 64, 49, 44)
  dot(fur, 112, 60, 45, 40)
  twin(() => {
    poly(dark, 73, 51, 54, 44, 60, 60, 49, 59, 64, 77, 51, 81, 76, 96, 68, 102, 100, 101, 102, 68)
    poly(silver, 79, 53, 59, 48, 66, 63, 55, 61, 70, 78, 60, 81, 85, 99, 80, 91, 103, 97)
    poly(white, 95, 72, 63, 52, 73, 65, 66, 65, 80, 79, 65, 79, 92, 91)
    for (let i = 0; i < 4; i++) {
      const x = 69 + i * 6,
        y = 34 - i * 4
      poly(dark, x, y, x + 7, y - 3, x + 17, y + 14, x + 9, y + 7)
    }
    poly(dark, 63, 57, 87, 68, 84, 74, 70, 69)
    poly(dark, 60, 78, 85, 77, 75, 83)
    poly(ink, 108, 64, 84, 46, 68, 46, 77, 58, 91, 66, 98, 74)
    poly(sun, 104, 62, 78, 51, 86, 60, 99, 66)
    line(gold, 4, 82, 53, 98, 61)
    line(pale, 2, 82, 51, 99, 59)
    line(ink, 2, 92, 54, 92, 61)
    poly(white, 104, 52, 90, 42, 74, 40, 85, 37, 94, 43)
    line(blue, 1, 101, 51, 91, 45, 78, 42)
    line(gold, 1, 76, 45, 85, 47, 105, 59)
  })
  // Forehead marking 王.
  line(dark, 5, 112, 24, 112, 47)
  for (let j = 0; j < 3; j++)
    line(dark, 4, 98 + j * 3, 24 + j * 10, 112, 27 + j * 10, 126 - j * 3, 24 + j * 10)
  star(gold, 112, 37, 3)
  dot(ink, 112, 94, 24, 24)
  dot('#7e2f48', 112, 96, 19, 19)
  dot(ink, 112, 91, 16, 16)
  dot('#ce4a5d', 112, 104, 13, 7)
  line('#ffa692', 2, 103, 102, 112, 101, 119, 103)
  twin(() => {
    poly(silver, 89, 82, 100, 83, 96, 108, 91, 100)
    poly(white, 90, 82, 97, 85, 95, 105, 92, 99)
    poly(pale, 103, 87, 108, 87, 105, 95)
    dot(fur, 98, 78, 15, 10)
    dot(white, 98, 76, 13, 8)
    for (let i = 0; i < 3; i++) {
      box(blue, 91 + i * 4, 75 + 3 * (i % 2), 2, 2)
      line(pale, 1, 91, 79 + i * 2, 74 - i * 5, 78 + i * 6, 51 - i * 6, 86 + i * 7)
    }
    poly(white, 100, 108, 105, 101, 108, 111)
  })
  poly(ink, 99, 69, 125, 69, 115, 81, 109, 81)
  poly('#9b5360', 103, 70, 120, 70, 113, 76)
  line(ink, 2, 112, 76, 112, 83)
  dot(ink, 112, 131, 12)
  dot(gold, 112, 131, 10)
  dot('#c34b33', 112, 131, 8)
  poly('#ff9236', 112, 123, 116, 131, 112, 139, 108, 131)
  star(pale, 112, 131, 3)
}

// Repaint the chosen map at the crest of the storm. The atlas keeps the finished
// banner, so the sky and special effects never run inside the combat frame loop.
function panorama(sea: boolean, make: Make) {
  const { g, canvas, line, poly, box, star } = make(800, 450)
  const sprite = mythicalSprite(sea ? 'hydra' : 'baihu', make)!
  const shade = sea ? '#051334' : '#230923',
    flare = sea ? '#36e8ff' : '#ff812e',
    light = sea ? '#d9ffff' : pale
  const cx = 451,
    cy = 201
  let seed = sea ? 1941 : 3252
  const roll = (n: number) => ((seed = (seed * 16807) % 2147483647) / 2147483647) * n
  new Zones().menu(g, 800, 450, 3.2, sea ? 1 : 2)
  const veil = g.createRadialGradient(cx, cy, 56, cx, cy, 445)
  veil.addColorStop(0, shade + '15')
  veil.addColorStop(0.55, shade + '82')
  veil.addColorStop(1, shade + 'c4')
  g.fillStyle = veil
  g.fillRect(0, 0, 800, 450)
  glow(g, cx, cy, 303, flare, 0.88)
  const burst = (x: number, y: number, colour: string) => {
    glow(g, x, y, 45, colour, 0.6)
    glow(g, x, y, 84, colour, 0.6, 0.024)
    star(light, x, y, 4)
  }
  // A shattered stone halo in the city, an eclipsed tide above the harbour.
  g.save()
  g.translate(cx, cy)
  g.globalCompositeOperation = 'lighter'
  for (let r = 162; r < 234; r += 9) {
    g.lineWidth = r === 198 ? 2 : 1
    g.strokeStyle = flare + (r === 198 ? 'c1' : '55')
    g.beginPath()
    for (let i = 0; i < 12; i++) {
      const a = (tau * i) / 12 + roll(0.04)
      g.moveTo(r * Math.cos(a), r * Math.sin(a))
      g.arc(0, 0, r, a, a + 0.405)
    }
    g.stroke()
  }
  for (let i = 0; i < 180; i++) {
    g.rotate(tau / 180)
    box(i % 5 ? flare + '99' : light, 194, 0, i % 5 ? 6 : 21, 1)
    const r = 201 + roll(90)
    box(flare + '44', r, 0, 9 + roll(90), 1 + roll(2))
  }
  g.restore()
  if (sea) {
    function lightning(x: number, y: number, dx: number, dy: number, n: number, branch = false) {
      const points: number[] = [x, y]
      for (let i = 0; i < n; i++) {
        const ax = x + ((i + 1) * dx) / n + roll(branch ? 12 : 37) - (branch ? 6 : 18),
          ay = y + ((i + 1) * dy) / n
        points.push(ax, ay)
        if (!branch && i % 7 === 3) lightning(ax, ay, i % 2 ? 56 : -67, 60 + roll(45), 7, true)
      }
      line('#2377ff7d', branch ? 2 : 5, ...points)
      line('#69faff', branch ? 1 : 3, ...points)
      if (!branch) line('#f3ffff', 1, ...points)
    }
    lightning(140, -10, 80, 252, 23)
    lightning(760, -15, -109, 267, 22)
    for (let j = 0; j < 160; j++) {
      const x = roll(800),
        y = roll(450),
        r = roll(35)
      line('#9fdcff4a', 1, x, y, x - r * 0.48, y + r)
    }
  } else {
    // The sweep of three offset claws opens to either side of the tiger.
    for (const side of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const x = cx + side * (196 - j * 22),
          y = 150 + j * 67
        const x0 = x + side * 198,
          y0 = y - 157
        poly(
          '#ff5318b8',
          x0,
          y0,
          x - 23 * side,
          y + 62,
          x - 52 * side,
          y + 107,
          x - 82 * side,
          y + 126,
          x + 3 * side,
          y + 9,
        )
        poly('#fff5a5', x0, y0, x - side * 23, y + 48, x - side * 52, y + 101, x + 5 * side, y + 21)
        glow(g, x, y, 80, flare, 0.4, 0.7)
      }
  }
  g.save()
  g.fillStyle = '#070618ba'
  g.beginPath()
  g.ellipse(cx, 371, 197, 37, 0, 0, tau)
  g.fill()
  g.translate(cx, 371)
  g.scale(1, 0.22)
  g.strokeStyle = light + 'af'
  g.lineWidth = 3
  for (const r of [173, 180, 217, 225]) {
    g.beginPath()
    g.arc(0, 0, r, 0, tau)
    g.stroke()
  }
  for (let i = 0; i < 12; i++) {
    g.rotate(tau / 12)
    line(flare + 'ce', 3, 0, 217, 154, -154)
  }
  g.restore()
  const width = sprite.width * 2,
    height = sprite.height * 2
  const floor = sea ? 380 : 388
  g.save()
  g.translate(cx, floor - 12)
  g.scale(1, -0.42)
  g.globalAlpha = 0.18
  g.drawImage(sprite, -width / 2, -height, width, height)
  g.restore()
  g.save()
  g.shadowColor = flare
  g.shadowBlur = 25
  g.drawImage(sprite, cx - width / 2, floor - height, width, height)
  g.restore()
  if (sea) {
    burst(cx - 26, 105, '#ff2c89')
    burst(cx + 26, 105, '#ff2c89')
    glow(g, cx, 264, 40, cyan, 0.65)
  } else {
    burst(cx - 40, 134, '#ff7035')
    burst(cx + 40, 134, '#ff7035')
    glow(g, cx, 280, 40, '#ff7530', 0.5)
  }
  glow(g, cx, 373, 244, flare, 0.48, 0.12)
  if (sea) {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const x = cx + (65 + roll(116)) * side,
          dx = roll(113) + 87,
          dy = roll(80) + 37,
          y = 373 + roll(19)
        const c = j < 3 ? '#2f86ae' : j < 5 ? '#42b6c2' : '#247296'
        poly(
          c + 'ab',
          x,
          y,
          x + side * 0.42 * dx,
          y - 13,
          x + side * dx,
          y - dy,
          x + side * 0.83 * dx,
          y - 25,
          x + side * 1.2 * dx,
          y - 50,
          x + side * dx,
          y - 4,
          x + side * dx * 0.66,
          y + 10,
        )
        line(
          '#c2fffbcc',
          2,
          x + side * 0.27 * dx,
          y - 8,
          x + side * 0.8 * dx,
          y - dy * 0.68,
          x + side * dx,
          y - dy,
        )
      }
      for (let j = 0; j < 240; j++) {
        const x = roll(239) + 82,
          y = 375 + roll(17) - roll(140) * (x / 351)
        box(j % 3 ? '#90f9ffac' : '#bdffff', cx + x * side, y, roll(3), 1 + roll(3))
      }
    }
    for (let i = 0; i < 280; i++) {
      const y = 374 + roll(95),
        x = cx + roll(485) - 248
      box(i % 4 ? '#3feefa68' : '#d1fdff9e', x, y, 5 + roll(35), 1)
    }
  } else {
    for (let i = 0; i < 250; i++) {
      const sign = i % 2 ? 1 : -1,
        x = cx + sign * (99 + roll(250)),
        y = roll(450)
      if (x > 265 && x < 636 && y > 49 && y < 290) continue
      const d = roll(9) + 2
      poly(
        i % 4 ? '#e95822' : '#ffbe56',
        x,
        y,
        x + d * 0.6,
        y - 0.8 * d,
        x + d * 1.6,
        y - d,
        x + d * 0.9,
        y - 0.23 * d,
      )
      line('#ffaa3ad4', 1, x, y, x + d, y - 0.6 * d)
    }
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 21; i++) {
        const x = cx + sign * (142 + roll(134)),
          y = 362 + roll(40),
          l = roll(70) + 23
        poly(
          '#ff5a1566',
          x,
          y,
          x + sign * l,
          y - l * 1.6,
          x + sign * l * 0.7,
          y - l * 0.63,
          x + sign * l * 1.1,
          y - l * 0.84,
          x + sign * l * 0.6,
          y,
        )
        line('#ffd363a6', 1, x, y, x + sign * l, y - l * 1.6)
      }
    }
  }
  // Foreground drift and a clear landing area at lower left for the UI captions.
  for (let i = 0; i < 140; i++) {
    const x = roll(800),
      y = roll(450)
    if (x > 306 && x < 594 && y < 285) continue
    glow(g, x, y, 9, flare, 0.62)
    if (i % 4) box(light, x, y, 2, 2)
    else star(light, x, y, 3)
  }
  const front = g.createLinearGradient(0, 450, 212, 168)
  front.addColorStop(0, '#040417c7')
  front.addColorStop(0.8, '#08041240')
  front.addColorStop(1, '#09081300')
  g.fillStyle = front
  g.fillRect(0, 0, 800, 450)
  return canvas
}
