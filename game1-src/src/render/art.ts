import { mythicalSprite } from './monsters'
// No network images are needed. The generated manifest only lists successfully processed files.
export class Art {
  private sprites = new Map<string, ImageBitmap>()
  private atlas = new Map<string, HTMLCanvasElement | HTMLImageElement>()
  async load(): Promise<void> {
    const base = import.meta.env.BASE_URL + 'art/'
    try {
      const embedded = document.getElementById('embedded-art')?.textContent
      const paths: Record<string, string> = embedded
        ? JSON.parse(embedded)
        : await (await fetch(base + 'manifest.json', { cache: 'no-cache' })).json()
      await Promise.allSettled(
        Object.entries(paths).map(async ([key, file]) => {
          const image = new Image()
          image.src = embedded ? file : base + file
          await image.decode()
          if (image.naturalWidth <= 0) return
          this.atlas.set(key, image)
          // Downsample once to the combat pixel grid. Keep the source for the roster and cut-ins.
          const h = heroes.includes(key) ? 86 : ['medusa', 'taotie', 'hydra', 'baihu'].includes(key) ? 168 : 0
          if (h && typeof createImageBitmap === 'function') {
            const w = Math.round((h * image.width) / image.height)
            this.sprites.set(
              key,
              await createImageBitmap(image, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }),
            )
          }
        }),
      )
    } catch {
      /* use self-contained pixel art */
    }
  }
  actor(key: string) {
    return this.sprites.get(key) ?? this.get(key)
  }
  get(key: string) {
    let sprite = this.atlas.get(key)
    if (!sprite) {
      sprite = fallback(key)
      this.atlas.set(key, sprite)
    }
    return sprite
  }
}

const ink = '#100e23',
  gold = '#f8b557',
  ivory = '#fff0c1',
  cyan = '#68fff6'
const dark = '#20203b',
  steel = '#4b5676',
  silver = '#94add0',
  pink = '#ff4875'
const make = (w: number, h: number) => {
  const out = document.createElement('canvas')
  out.width = w
  out.height = h
  return out
}

// Integer scanlines keep silhouettes and details crisp, including on low-DPI devices.
export function pixel(w: number, h: number) {
  const canvas = make(w, h)
  const g = canvas.getContext('2d', { willReadFrequently: true })!
  g.imageSmoothingEnabled = false
  const box = (c: string, x: number, y: number, a = 1, b = 1) => {
    g.fillStyle = c
    g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b))
  }
  function dot(c: string, x: number, y: number, a: number, b = a) {
    for (let j = -b; j <= b; j++) {
      const dx = Math.round(a * Math.sqrt(1 - (j * j) / ((b + 0.22) * (b + 0.22))))
      box(c, x - dx, y + j, dx * 2 + 1)
    }
  }
  function line(c: string, size: number, ...p: number[]) {
    for (let k = 2; k < p.length; k += 2) {
      const x = p[k - 2],
        y = p[k - 1],
        dx = p[k] - x,
        dy = p[k + 1] - y
      const n = Math.max(Math.abs(dx), Math.abs(dy), 1)
      for (let j = 0; j <= n; j++)
        box(c, x + (dx * j) / n - (size >> 1), y + (dy * j) / n - (size >> 1), size, size)
    }
  }
  function poly(c: string, ...p: number[]) {
    const yy = p.filter((_, i) => i % 2)
    for (let y = Math.min(...yy); y <= Math.max(...yy); y++) {
      const hits: number[] = []
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const a = p[i + 1],
          b = p[j + 1]
        if ((a <= y && b > y) || (b <= y && a > y))
          hits.push(Math.round(p[i] + ((y - a) * (p[j] - p[i])) / (b - a)))
      }
      hits.sort((a, b) => a - b)
      for (let i = 1; i < hits.length; i += 2) box(c, hits[i - 1], y, hits[i] - hits[i - 1] + 1)
    }
    line(c, 1, ...p, p[0], p[1])
  }
  function twin(fn: () => void, x = w / 2) {
    fn()
    g.save()
    g.translate(2 * x, 0)
    g.scale(-1, 1)
    fn()
    g.restore()
  }
  function star(c: string, x: number, y: number, r: number) {
    line(c, 1, x - r, y, x + r, y)
    line(c, 1, x, y - r - 1, x, y + r + 1)
    box('#fff', x - 1, y - 1, 3, 3)
  }
  // Crop to the outline, then bake a single pixel dark contour into each sprite.
  function finish() {
    const data = g.getImageData(0, 0, w, h).data
    let l = w,
      r = 0,
      t = h,
      b = 0
    for (let i = 0; i < w * h; i++)
      if (data[i * 4 + 3] > 10) {
        l = Math.min(l, i % w)
        r = Math.max(r, i % w)
        t = Math.min(t, Math.floor(i / w))
        b = Math.max(b, Math.floor(i / w))
      }
    const out = make(r - l + 3, b - t + 3),
      q = out.getContext('2d')!
    for (const [x, y] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ])
      q.drawImage(canvas, x - l + 1, y - t + 1)
    q.globalCompositeOperation = 'source-in'
    q.fillStyle = ink
    q.fillRect(0, 0, w + 2, h + 2)
    q.globalCompositeOperation = 'source-over'
    q.drawImage(canvas, 1 - l, 1 - t)
    return out
  }
  return { canvas, g, box, dot, line, poly, twin, star, finish }
}

const heroes = ['dingyou', 'jiazi', 'guimao', 'gengshen', 'yiwei', 'bingwu', 'wuchen', 'renxu']
const demons = [
  'imp',
  'head',
  'yaksha',
  'harpy',
  'gargoyle',
  'gudiao',
  'minotaur',
  'siren',
  'qiongqi',
  'cerberus',
  'medusa',
  'taotie',
]

export function fallback(key: string): HTMLCanvasElement {
  if (heroes.includes(key)) return hero(key)
  if (demons.includes(key)) return demon(key)
  const extra = mythicalSprite(key, pixel)
  if (extra) return extra
  if (key.endsWith('_full')) return splash(key.slice(0, -5))
  return prop(key)
}

// A common skeleton and character-specific layers. Hair, jackets, stance, weapons and aura use
// separate silhouettes, so they remain identifiable below 64 px.
function hero(key: string) {
  const { g, dot, line, poly, box, twin, star, finish } = pixel(144, 186)
  const floral = key === 'yiwei',
    diver = key === 'renxu',
    rescuer = key === 'bingwu',
    engineer = key === 'wuchen'
  const girl = key === 'guimao' || floral || diver,
    heavy = key === 'gengshen',
    doc = key === 'jiazi',
    fire = key === 'dingyou'
  const hue = floral
    ? '#85ff80'
    : engineer
      ? '#ffae26'
      : rescuer
        ? '#ff4c27'
        : diver
          ? '#39c2ff'
          : fire
            ? '#ff6236'
            : heavy
              ? '#ffae34'
              : doc
                ? '#3ce8a6'
                : '#5af8ff'
  const light = floral
    ? '#efffc1'
    : engineer || rescuer
      ? '#fff579'
      : fire
        ? '#ffbd4e'
        : heavy
          ? '#fff8ab'
          : doc
            ? '#cbffe1'
            : '#c8fbff'
  const shade = floral
    ? '#16905b'
    : diver
      ? '#1f729f'
      : engineer
        ? '#b27430'
        : rescuer
          ? '#a33332'
          : fire
            ? '#9b2942'
            : heavy
              ? '#ba5934'
              : doc
                ? '#5487a2'
                : '#5279f2'
  const coat = floral
    ? '#63cb80'
    : diver
      ? '#235a98'
      : engineer
        ? '#efb342'
        : rescuer
          ? '#e7473d'
          : doc
            ? '#e9f6ff'
            : heavy
              ? '#39374c'
              : girl
                ? '#334b75'
                : '#332f40'
  const fold = floral
    ? '#247853'
    : diver
      ? '#193761'
      : engineer
        ? '#8f572f'
        : rescuer
          ? '#922436'
          : doc
            ? '#9db7d4'
            : heavy
              ? '#232337'
              : girl
                ? '#233260'
                : '#232134'
  const skin = heavy ? '#dc805c' : '#f6b795',
    blush = heavy ? '#8d4350' : '#c37165',
    cream = heavy ? '#fbb978' : '#ffe1b6'
  // Back layer: drifting tails and instrument.
  if (girl) {
    poly(
      '#241e47',
      49,
      26,
      89,
      22,
      106,
      57,
      116,
      69,
      121,
      86,
      133,
      95,
      107,
      88,
      118,
      102,
      97,
      100,
      73,
      60,
      49,
      77,
      34,
      72,
      43,
      67,
      28,
      64,
      42,
      54,
    )
    poly('#514080', 80, 32, 94, 36, 106, 61, 117, 73, 101, 67, 114, 83, 92, 71)
    line('#927bda', 2, 87, 31, 102, 56, 112, 65, 124, 68)
    line(hue, 1, 84, 42, 104, 66, 115, 85, 128, 92)
    line('#b8a1ff', 1, 56, 31, 44, 53, 31, 62)
  }
  if (fire) {
    poly(ink, 70, 100, 86, 93, 99, 109, 84, 117, 54, 120, 48, 103)
    line(ink, 9, 19, 18, 76, 92)
    line(steel, 4, 19, 18, 76, 92)
    line(gold, 1, 19, 18, 76, 92)
    poly('#783750', 12, 11, 23, 13, 32, 23, 24, 28)
    for (let i = 0; i < 3; i++) box(silver, 16 + 4 * i, 11 + 3 * i, 4, 2)
  }
  if (doc || girl) {
    poly(fold, 53, 76, 89, 75, 109, 115, 104, 137, 85, 126, 57, 125, 28, 132, 29, 113)
    poly(girl ? '#443885' : '#647aa3', 57, 86, 90, 82, 103, 119, 77, 111, 40, 123)
    line(hue, 2, 53, 82, 29, 116, 26, 130)
    line(light, 1, 93, 82, 108, 117, 104, 135)
  }
  // Legs and layered high tops.
  for (const side of [1, -1]) {
    g.save()
    if (side < 0) {
      g.translate(144, 0)
      g.scale(-1, 1)
    }
    const foot = heavy ? 34 : girl ? 49 : 43
    poly(ink, 48, 86, 74, 91, 72, 107, foot + 19, 134, foot + 11, 165, foot - 5, 165, foot - 7, 132)
    poly(dark, 50, 94, 70, 96, 65, 111, foot + 13, 129, foot + 7, 151, foot - 3, 158, foot - 5, 131)
    poly('#353a54', 48, 94, 61, 102, foot, 134, foot - 4, 127)
    poly(ink, foot - 5, 125, foot + 4, 132, foot + 14, 129, foot + 9, 139, foot - 4, 141)
    line(steel, 2, foot - 6, 133, foot + 2, 137, foot + 8, 136)
    line(shade, 2, 49, 107, foot - 6, 127, foot - 4, 151)
    if (girl && !diver) {
      poly('#bda8d8', 50, 104, 68, 104, foot + 11, 128, foot - 4, 128)
      box('#625589', foot - 4, 121, 16, 7)
      box(hue, foot - 4, 126, 16, 2)
    } else {
      box(ink, foot + 1, 107, 15, 15)
      box('#414361', foot + 2, 107, 13, 5)
      box(hue, foot + 4, 110, 4, 2)
    }
    poly(
      ink,
      foot - 6,
      151,
      foot + 12,
      150,
      foot + 12,
      173,
      foot + 3,
      177,
      foot - 21,
      177,
      foot - 21,
      169,
      foot - 8,
      163,
    )
    poly(
      steel,
      foot - 5,
      154,
      foot + 10,
      152,
      foot + 10,
      169,
      foot - 1,
      171,
      foot - 19,
      171,
      foot - 16,
      168,
      foot - 3,
      163,
    )
    poly(dark, foot + 1, 156, foot + 8, 156, foot + 8, 166, foot - 3, 170, foot - 11, 169)
    for (let j = 0; j < 3; j++) line(silver, 1, foot - 4 - 3 * j, 158 + 3 * j, foot + 1 - 3 * j, 160 + 3 * j)
    line(hue, 2, foot - 19, 173, foot, 174, foot + 10, 170)
    line(light, 1, foot - 19, 172, foot - 12, 172)
    g.restore()
  }
  // Jacket and trousers.
  const shoulder = heavy ? 32 : girl ? 48 : 42
  poly(ink, shoulder, 54, 59, 44, 87, 44, 144 - shoulder, 56, 97, 91, 99, 102, 47, 102, 49, 81)
  poly(coat, shoulder + 2, 55, 59, 45, 85, 45, 141 - shoulder, 55, 94, 89, 48, 93)
  poly('#161529', 55, 50, 88, 50, 91, 95, 54, 96)
  poly('#373146', 54, 61, 67, 75, 87, 83, 75, 87, 58, 84)
  box('#111425', 50, 93, 43, 7)
  box(gold, 66, 93, 10, 7)
  box(ink, 68, 94, 7, 4)
  for (let i = 0; i < 3; i++) box(steel, 80 + 4 * i, 94, 2, 4)
  if (girl && !diver) {
    poly('#31335b', 52, 98, 96, 98, 109, 119, 77, 124, 36, 119)
    for (let i = 0; i < 5; i++) poly('#635592', 53 + i * 9, 101, 42 + i * 13, 118, 49 + i * 13, 119)
    line(hue, 1, 37, 118, 70, 122, 107, 118)
    line('#e685ef', 3, 45, 98, 97, 94)
  }
  twin(() => {
    poly(fold, shoulder, 55, 57, 47, 54, 79, 46, 97, shoulder + 2, 82)
    poly(coat, shoulder, 54, 57, 45, 55, 70, 50, 87, 47, 83)
    line(doc ? ivory : steel, 2, shoulder, 55, 55, 47, 57, 58)
    poly(doc ? '#fff' : shade, 52, 50, 58, 44, 69, 57, 62, 68)
    line(light, 1, 56, 48, 64, 65)
    if (doc || girl) {
      poly(coat, 49, 75, 57, 85, 49, 114, 34, 128, 31, 116)
      line(doc ? silver : hue, 2, 55, 83, 47, 111, 34, 124)
      line(light, 1, 44, 96, 36, 112)
    }
  })
  // Pose the hands independently (open casting hand vs. armoured fists).
  for (const side of [1, -1]) {
    g.save()
    if (side < 0) {
      g.translate(144, 0)
      g.scale(-1, 1)
    }
    const up = side === -1 && !doc
    const x = heavy ? 17 : up ? 16 : 36,
      y = up ? 66 : heavy ? 98 : 104
    const elbow = heavy ? 20 : 33
    const arm = [shoulder + 3, 60, elbow + 3, 81, x, y - 4]
    line(ink, heavy ? 25 : 18, ...arm)
    line(fold, heavy ? 21 : 15, ...arm)
    line(coat, heavy ? 16 : 10, ...arm)
    line(doc ? 'white' : steel, 2, shoulder - 5, 57, elbow - 4, 76, elbow - 1, 78)
    line(ink, 3, elbow - 3, 83, elbow + 7, 79)
    line(shade, 2, elbow - 5, 78, elbow + 3, 75)
    dot(blush, x, y, 6, 7)
    dot(skin, x - 1, y, 5, 6)
    line(cream, 2, x - 4, y - 4, x - 4, y + 1)
    if (up && !heavy) {
      line(skin, 3, x - 2, y - 1, x - 9, y - 3, x - 13, y - 9)
      line(cream, 2, x - 2, y - 5, x + 4, y - 9)
    }
    if (heavy) {
      poly(ink, shoulder - 3, 47, shoulder + 15, 51, shoulder + 13, 66, shoulder - 9, 72, shoulder - 15, 61)
      poly(steel, shoulder - 4, 48, shoulder + 11, 52, shoulder + 10, 60, shoulder - 8, 67, shoulder - 13, 59)
      poly(gold, shoulder - 11, 52, shoulder, 52, shoulder + 8, 62, shoulder - 2, 59)
      line(ivory, 1, shoulder - 10, 51, shoulder - 4, 48, shoulder + 8, 51)
      box(ink, x - 13, y - 9, 27, 23)
      box(shade, x - 11, y - 8, 24, 19)
      box(steel, x - 10, y - 7, 21, 15)
      box(gold, x - 10, y - 6, 20, 5)
      for (let i = 0; i < 4; i++) {
        box(ink, x - 10 + i * 5, y - 4, 4, 11)
        box('#929ebc', x - 10 + i * 5, y - 4, 3, 6)
        box(ivory, x - 10 + i * 5, y - 4, 3, 2)
      }
      line(gold, 2, x - 9, y + 8, x + 8, y + 8)
    } else {
      box(fold, x - 7, y - 12, 14, 8)
      box(hue, x - 7, y - 9, 14, 2)
    }
    g.restore()
  }
  // Five concentric marks form the luminous breast seal.
  dot(shade, 73, 71, 12)
  dot(hue, 73, 71, 10)
  dot(ink, 73, 71, 9)
  line(light, 1, 73, 62, 81, 71, 73, 80, 65, 71, 73, 62)
  // Each character's emblem uses a different set of strokes.
  if (floral) {
    line(light, 1, 70, 67, 76, 67, 69, 73, 69, 75, 76, 75, 77, 73)
  } else if (rescuer) {
    line(light, 1, 69, 67, 77, 67)
    line(hue, 1, 69, 75, 69, 69, 77, 69, 77, 75, 76, 75)
    line(light, 1, 73, 67, 73, 71, 71, 73)
    line(light, 1, 73, 71, 75, 73)
  } else if (engineer) {
    line(hue, 1, 68, 75, 70, 73, 70, 69, 77, 69)
    line(light, 1, 73, 66, 74, 72, 77, 75, 78, 73)
    line(hue, 1, 77, 70, 72, 76)
    box(light, 75, 67, 2, 1)
  } else if (diver) {
    line(hue, 1, 70, 68, 76, 67)
    line(light, 1, 73, 68, 73, 75)
    line(hue, 1, 68, 71, 78, 71)
    line(light, 1, 69, 75, 77, 75)
  } else if (fire) {
    line(hue, 1, 69, 67, 77, 67)
    line(light, 1, 73, 67, 73, 75, 71, 74)
  } else if (doc) {
    line(hue, 1, 69, 67, 77, 67, 77, 73, 69, 73, 69, 67)
    line(light, 1, 73, 67, 73, 76)
    line(hue, 1, 69, 70, 77, 70)
  } else if (girl) {
    line(hue, 1, 69, 67, 72, 67, 70, 70, 68, 70)
    line(hue, 1, 74, 67, 77, 70)
    line(light, 1, 71, 70, 75, 70)
    line(light, 1, 69, 72, 77, 72)
    line(hue, 1, 73, 71, 73, 73, 70, 76)
    line(hue, 1, 73, 73, 76, 76)
  } else {
    line(hue, 1, 69, 73, 70, 68, 77, 68)
    line(light, 1, 73, 66, 73, 73, 70, 76)
    line(hue, 1, 71, 70, 76, 70, 76, 72, 71, 72)
    line(hue, 1, 73, 73, 76, 76)
  }
  star(light, 81, 65, 3)
  // Head and character-specific hair.
  box(blush, 64, 38, 17, 13)
  poly(skin, 64, 42, 77, 42, 77, 52, 71, 55)
  dot(ink, 72, 26, 20, 20)
  dot(blush, 72, 29, 18, 16)
  poly(skin, 56, 21, 88, 17, 87, 36, 75, 47, 69, 47, 58, 37)
  poly(cream, 62, 28, 87, 23, 84, 37, 74, 45, 69, 45)
  twin(() => {
    poly(ink, 59, 28, 69, 31, 68, 34, 62, 34)
    box('#fff', 62, 31, 5, 2)
    box(girl ? '#5b43a6' : shade, 65, 31, 3, girl ? 5 : 3)
    box(light, 65, 31, 1, 2)
    line('#492b43', 1, 60, 25, 68, 28)
    line(hue, 1, 54, 35, 54, 42)
    box(light, 53, 40, 3, 3)
  })
  box('#a05a62', 70, 40, 6, 1)
  if (heavy) line('#a64341', 2, 81, 23, 77, 36)
  const hair = floral ? '#783442' : diver ? '#286988' : girl ? '#4e427d' : heavy ? '#9aa2b6' : '#373144'
  poly(
    ink,
    52,
    34,
    46,
    23,
    50,
    22,
    45,
    15,
    57,
    15,
    55,
    6,
    62,
    10,
    67,
    3,
    73,
    8,
    83,
    2,
    82,
    9,
    94,
    7,
    90,
    15,
    98,
    18,
    92,
    24,
    90,
    37,
    84,
    26,
    82,
    20,
    76,
    29,
    75,
    19,
    67,
    27,
    68,
    21,
    60,
    28,
    59,
    24,
  )
  poly(
    hair,
    52,
    28,
    51,
    17,
    60,
    16,
    58,
    10,
    64,
    12,
    67,
    7,
    73,
    11,
    79,
    7,
    78,
    13,
    90,
    10,
    86,
    16,
    93,
    19,
    88,
    27,
    82,
    15,
    78,
    22,
    77,
    15,
    70,
    21,
    71,
    16,
    60,
    23,
    62,
    19,
  )
  line(girl ? '#b599e6' : heavy ? '#f6efde' : steel, 2, 53, 19, 65, 14, 74, 14)
  line(girl ? cyan : light, 1, 81, 11, 88, 10, 85, 15, 92, 18)
  if (fire) {
    // Folded hood, ear cuff, hair colour and a slung pack.
    line('#ad4749', 2, 51, 50, 55, 56, 59, 63)
    line('#725260', 3, 51, 50, 55, 74, 54, 89)
    line('#e59577', 1, 51, 50, 55, 74)
    box(gold, 51, 63, 7, 5)
    box(ink, 52, 64, 5, 3)
    line('#d77450', 1, 72, 10, 79, 8, 79, 15, 76, 19)
    line('#cf5a53', 2, 86, 15, 89, 18, 88, 24)
    box('#fff1a5', 54, 35, 2, 3)
    line(hue, 1, 93, 57, 96, 60, 103, 58)
    line(hue, 2, 40, 70, 35, 74)
  }
  if (girl) {
    dot('#493368', 89, 11, 9)
    dot('#7463ac', 88, 9, 6)
    line(gold, 2, 80, 18, 102, 5)
    star(hue, 97, 8, 4)
    line(hue, 1, 91, 18, 94, 39, 101, 47)
    line('#ce90ff', 2, 57, 18, 54, 32, 58, 45, 54, 58)
    line('#897abb', 3, 88, 20, 86, 34, 98, 54)
    line(light, 1, 87, 30, 92, 45)
    line('#d85cb1', 1, 70, 40, 74, 40)
    line('#ffd9f6', 1, 90, 30, 92, 34, 91, 40)
    star('#f488ef', 91, 39, 2)
    twin(() => {
      line(hue, 1, 68, 32, 67, 34)
      box('#fff', 66, 31)
      line('#71cfef', 2, 38, 64, 40, 55, 45, 52)
    })
  }
  if (heavy) {
    line('#b35c3f', 2, 59, 26, 68, 28)
    line('#b35c3f', 2, 76, 28, 85, 26)
    line(ink, 1, 69, 43, 74, 44)
    line('#63243c', 2, 62, 37, 62, 45, 68, 48, 78, 48, 85, 40)
    line('#63243c', 1, 71, 42, 74, 42, 74, 47)
    line('#c4c1b4', 2, 74, 11, 77, 7, 80, 10)
    twin(() => {
      line('#fcab5d', 2, 24, 61, 31, 61, 34, 68)
      line(steel, 1, 48, 80, 58, 83, 68, 85)
      line('#774748', 2, 49, 84, 58, 88, 65, 89)
      line(gold, 1, 36, 58, 45, 62, 50, 58)
      box(gold, 43, 130, 3, 4)
    })
  }
  if (doc) {
    line(dark, 2, 57, 48, 45, 60, 44, 77, 55, 82, 60, 72, 58, 52)
    dot(ink, 95, 65, 5)
    dot(silver, 95, 65, 3)
    dot(steel, 95, 65, 2)
    line(ink, 2, 86, 46, 94, 53, 95, 62)
    box('#647a8a', 88, 77, 12, 9)
    box('#fff', 89, 78, 10, 7)
    box('#d77d57', 90, 79, 4, 4)
    box('#89a0ae', 95, 79, 3, 1)
    line('#51ab90', 2, 95, 81, 97, 81)
  }
  // Orbital fire daggers, ice lotus slips, current, or vines.
  for (let i = 0; i < 7; i++) {
    const a = i * 0.94,
      x = Math.round(72 + 60 * Math.cos(a)),
      y = Math.round(81 + 48 * Math.sin(a + 1.1))
    if (fire || key === 'guimao') {
      g.save()
      g.translate(i === 5 ? 23 : x, y - (i === 4 ? 12 : 0))
      g.rotate(a + 0.65)
      if (fire) {
        poly(shade, -4, -7, 0, -19, 4, -7, 0, 2)
        poly(gold, -2, -7, 0, -16, 2, -6, 0, 0)
        line(light, 1, 0, -15, 0, 3)
        box(gold, -4, 0, 9, 2)
        box(gold, -1, 1, 3, 6)
      } else {
        box('#9188da', -5, -10, 10, 19)
        box('#c7edff', -4, -9, 8, 17)
        line(shade, 1, -2, -6, 2, -6, 0, 0, 2, 2, -2, 5)
        box(hue, -3, 6, 6, 2)
      }
      g.restore()
    }
    star(light, x, y, 2 + (i % 3))
  }
  if (floral) {
    function flower(x: number, y: number, r: number) {
      for (let j = 0; j < 5; j++) {
        const a = (Math.PI * 2 * j) / 5
        dot(
          j % 2 ? '#f7979a' : '#ffe4ce',
          Math.round(x + Math.sin(a) * r),
          Math.round(y + Math.cos(a) * r),
          r - 1,
        )
      }
      dot(gold, x, y, r - 1)
      box(ivory, x - 1, y - 1, 2, 2)
    }
    line('#135449', 4, 40, 157, 15, 119, 34, 97, 17, 72, 30, 56)
    line(hue, 1, 40, 157, 15, 119, 34, 97, 17, 72, 30, 56)
    for (const [x, y] of [
      [87, 13],
      [45, 57],
      [15, 76],
      [23, 136],
      [125, 42],
      [113, 54],
      [132, 53],
    ]) {
      poly('#1dae69', x - 3, y + 1, x - 16, y - 8, x - 10, y + 4)
      line('#beff8b', 1, x - 3, y + 1, x - 16, y - 8)
      flower(x, y, 5)
    }
  } else if (diver) {
    line(ink, 6, 56, 29, 49, 36, 50, 60, 64, 65, 86, 49)
    line(hue, 2, 56, 29, 49, 36, 50, 60, 64, 65, 86, 49)
    twin(() => {
      poly(ink, 52, 23, 69, 20, 74, 25, 70, 35, 55, 34)
      poly('#2384c8', 54, 24, 68, 22, 71, 26, 69, 31, 57, 32)
      line(cyan, 2, 55, 25, 65, 24, 59, 30)
      line(light, 1, 41, 75, 42, 88, 48, 95)
    })
    for (const [x, y, r] of [
      [124, 45, 11],
      [109, 25, 6],
      [130, 15, 3],
      [18, 107, 5],
      [20, 133, 9],
      [32, 118, 4],
    ]) {
      dot('#5edfff', x, y, r)
      dot('#1769af', x, y, r - 1)
      dot('#47bbec', x, y - 1, r - 2)
      star('#bdfaff', x - 2, y - 2, 2)
    }
  } else if (rescuer || engineer) {
    dot(ink, 72, 16, 24, 15)
    dot(coat, 72, 16, 22, 14)
    poly(shade, 49, 13, 61, 6, 57, 15, 88, 13, 88, 8, 94, 17, 94, 21, 49, 21)
    box(ink, 45, 17, 54, 7)
    box(coat, 45, 17, 54, 4)
    line(light, 2, 51, 13, 59, 6, 67, 5, 65, 16, 48, 17)
    box(ink, 66, 7, 12, 11)
    box(light, 67, 8, 10, 8)
    box('#fff', 69, 9, 4, 4)
    twin(() => {
      line(light, 3, 45, 71, 51, 72, 56, 71)
      line(light, 3, 31, 161, 43, 162, 51, 159)
      line(light, 3, 31, 84, 41, 83)
    })
    if (rescuer) {
      line(ink, 7, 15, 123, 36, 104, 49, 85)
      line(silver, 4, 15, 123, 36, 104, 49, 85)
      poly(shade, 21, 106, 28, 109, 39, 124, 32, 132, 9, 116)
      line(ivory, 3, 9, 116, 31, 132)
      for (const [x, y] of [
        [126, 53],
        [22, 36],
        [115, 127],
      ]) {
        poly(hue, x, y, x - 8, y - 10, x - 5, y - 23, x, y - 12, x + 6, y - 31, x + 11, y - 9, x + 6, y)
        poly(light, x, y, x - 2, y - 12, x + 2, y - 6, x + 7, y - 17, x + 6, y - 2)
      }
    } else {
      line(ink, 8, 18, 129, 47, 75)
      line(silver, 5, 18, 129, 47, 75)
      poly(steel, 42, 85, 34, 73, 39, 65, 45, 76, 53, 74, 51, 63, 60, 70, 55, 85)
      line(ivory, 2, 35, 72, 43, 82, 56, 80)
      poly(gold, 111, 30, 126, 26, 141, 35, 141, 49, 124, 57, 111, 47)
      line(ivory, 2, 111, 31, 125, 39, 141, 35)
      line(shade, 2, 125, 39, 124, 56)
    }
  } else if (girl) {
    for (let i = -2; i <= 2; i++) {
      const x = 125 + i * 7,
        y = 27 + Math.abs(i) * 5
      poly('#8d7bff', x, y, x + 4, 47, 125, 51, x - 5, y + 9)
      line(cyan, 1, 125, 50, x - 5, y + 9, x, y, x + 3, y + 6)
    }
    star('#fff', 125, 45, 4)
  } else if (doc) {
    twin(() => {
      line('#348f75', 3, 49, 175, 25, 161, 18, 146, 34, 135, 30, 119, 17, 106)
      line(hue, 1, 49, 174, 25, 160, 19, 146, 35, 135, 31, 119, 17, 106)
      poly('#68df93', 24, 157, 11, 143, 11, 154)
      poly('#80eb72', 29, 122, 22, 119, 10, 120, 18, 126)
    })
  } else if (heavy) {
    line(gold, 2, 5, 65, 17, 47, 14, 58, 28, 47)
    line(ivory, 2, 118, 56, 139, 44, 134, 51, 140, 49, 128, 68)
    line(gold, 1, 5, 109, 20, 124, 17, 116, 32, 126)
  }
  return finish()
}

function demon(key: string) {
  const { g, box, line, dot, twin, star, poly, finish } = pixel(96, 86)
  const colors: Record<string, string[]> = {
    imp: ['#4e2a67', '#974a95', '#ea6d9e', gold],
    head: ['#3a2c5b', '#97597f', '#fad2bb', '#ff264b'],
    yaksha: ['#692646', '#ca3956', '#ff8763', gold],
    harpy: ['#18465f', '#387da2', '#66dacf', cyan],
    gargoyle: ['#29264b', '#5d5e89', '#9e98b7', '#d648ff'],
    gudiao: ['#433775', '#8e59ba', '#f383c6', '#ff4b75'],
    minotaur: ['#6a3845', '#ab6253', '#fba669', '#ffc636'],
    siren: ['#204667', '#4466b2', '#a892ff', cyan],
    qiongqi: ['#742d39', '#e05f3a', '#ffbf52', '#ffdf79'],
    cerberus: ['#29233f', '#583552', '#b96269', '#ff4827'],
    medusa: ['#154d4b', '#3b9468', '#abd478', '#92ff58'],
    taotie: ['#463239', '#756054', '#e0ac61', '#f62948'],
  }
  const [a, b, c, eye] = colors[key]
  const woman = ['harpy', 'siren', 'medusa'].includes(key)
  const animal = ['cerberus', 'qiongqi', 'taotie'].includes(key)
  const wings = ['harpy', 'gudiao', 'gargoyle', 'qiongqi'].includes(key)
  const horned = ['taotie', 'minotaur', 'gargoyle', 'yaksha', 'imp'].includes(key)
  const big = ['minotaur', 'taotie'].includes(key)
  const bird = key === 'gudiao'
  if (wings)
    twin(() => {
      poly(a, 42, 41, 19, 15, 3, 4, 6, 24, 15, 29, 6, 28, 16, 41, 7, 38, 13, 52, 27, 56, 19, 59, 36, 60)
      poly(b, 38, 39, 20, 18, 5, 8, 10, 21, 17, 23, 12, 27, 23, 38, 12, 34, 20, 44, 13, 43, 27, 54)
      if (key === 'gargoyle') {
        poly(a, 8, 16, 12, 38, 18, 29, 22, 44, 32, 36)
        line(c, 2, 10, 9, 18, 14, 38, 36)
      } else {
        for (let j = 0; j < 4; j++) {
          line(c, 2, 6 + j * 2, 10 + j * 10, 17 + j * 3, 20 + j * 8)
          line(a, 2, 13 + j * 3, 18 + j * 9, 29 + j * 2, 27 + j * 9)
        }
      }
      line(c, 1, 5, 6, 20, 17, 31, 30)
    })
  if (key === 'siren' || key === 'medusa') {
    for (let i = 0; i < 3; i++) {
      dot(a, 48, 64 - i * 4, 39 - 8 * i, 10)
      dot(b, 48, 62 - i * 4, 37 - 8 * i, 7)
      dot(c, 48, 60 - i * 4, 33 - 8 * i, 3)
      dot(ink, 48, 61 - i * 4, 25 - 8 * i, 3)
    }
    line(a, 8, 48, 46, 40, 59, 48, 68, 75, 74)
    line(c, 4, 48, 46, 40, 60, 48, 67, 75, 73)
    line(b, 3, 70, 74, 85, 73, 92, 67)
    if (key === 'siren') {
      poly(c, 81, 72, 77, 62, 90, 66, 93, 55, 91, 73)
      star(cyan, 88, 56, 3)
    }
  } else if (key !== 'head')
    twin(() => {
      const x = animal ? 20 : big ? 26 : 36
      line(ink, big ? 14 : 10, 42, 46, x, 55, x - 3, 67)
      line(a, big ? 12 : 8, 42, 46, x, 55, x - 3, 67)
      line(b, big ? 8 : 4, 40, 45, x - 2, 54, x - 3, 64)
      line(c, 2, x - 5, 54, x - 4, 61)
      dot(a, x - 4, 67, big ? 10 : 7, 4)
      for (let i = 0; i < 3; i++) poly(ivory, x - 10 + 4 * i, 66, x - 13 + 4 * i, 72, x - 7 + 4 * i, 67)
    })
  if (key !== 'head') {
    const mass = animal ? 28 : big ? 25 : 13
    dot(a, 48, 42, mass, 15)
    dot(b, 48, 39, mass - 4, 13)
    dot(c, 48, 39, 8, 13)
    twin(() => {
      const x = big ? 22 : animal ? 27 : 35
      const y = woman ? 53 : big ? 61 : 52
      line(ink, big ? 16 : 8, x, 33, x - 7, 43, x - 5, y)
      line(b, big ? 13 : 6, x, 33, x - 7, 43, x - 5, y)
      line(c, 2, x - 4, 33, x - 9, 43, x - 7, y - 1)
      poly(a, x - 4, 28, x + 9, 29, x + 7, 41, x - 7, 41)
      line(c, 2, x - 7, 39, x + 4, 39, x + 7, 34)
      dot(a, x - 5, y, big ? 8 : 4, 5)
      for (let i = 0; i < 3; i++) line(ivory, 1, x - 8 + 3 * i, y, x - 10 + 3 * i, y + 6)
      if (big) {
        dot('#794632', x, 31, 10, 9)
        dot(gold, x, 30, 9, 8)
        dot(a, x, 31, 8, 6)
        line(c, 2, x - 6, 31, x, 27, x + 4, 31, x + 2, 34, x - 1, 31)
      }
    })
    if (key === 'yaksha' || key === 'minotaur') {
      line(ink, 5, 22, 18, 13, 68)
      line(gold, 2, 22, 18, 13, 68)
      poly(c, 13, 13, 20, 18, 30, 15, 24, 26, 15, 26, 10, 21)
      if (big) poly(steel, 4, 9, 20, 16, 35, 8, 32, 22, 20, 26, 6, 22)
      else for (let i = 0; i < 3; i++) poly(eye, 11 + 7 * i, 19, 17 + 7 * i, 6, 16 + 7 * i, 21)
    }
  } else {
    for (let i = 0; i < 8; i++) {
      const x = 34 + i * 4
      line(i % 2 ? b : a, 3, x, 26, x - 7, 44, x + 3, 54, x - 6, 66 - (i % 3) * 6)
      line('#f16f73', 1, x - 3, 46, x + 3, 55, x - 4, 65 - (i % 3) * 6)
    }
  }
  if (woman) {
    twin(() => {
      if (key === 'medusa') {
        for (let i = 0; i < 4; i++) {
          const x = 12 + i * 8,
            y = 28 - i * 7
          line(a, 5, 46, 22, x + 8, y + 9, x + 7, y, x, y)
          line(b, 3, 46, 22, x + 8, y + 9, x + 7, y, x, y)
          dot(c, x, y, 4, 2)
          box(ink, x - 1, y - 1, 2, 2)
          line(pink, 1, x - 4, y, x - 6, y + 3)
        }
      } else {
        poly(b, 48, 9, 32, 13, 27, 26, 30, 34, 22, 41, 38, 37, 49, 23)
        line(c, 2, 35, 16, 30, 24, 33, 30, 26, 39)
      }
      poly(c, 39, 25, 22, 13, 27, 24, 21, 23, 29, 30, 37, 31)
      line(eye, 2, 36, 23, 25, 18)
    })
    dot(a, 48, 20, 13, 14)
    dot('#ebbdc2', 48, 23, 10, 11)
    twin(() => {
      poly(b, 48, 7, 38, 9, 33, 26, 46, 17, 48, 11)
      line(eye, 1, 37, 19, 42, 12, 47, 12)
      line(ink, 2, 40, 23, 45, 25)
      box(eye, 42, 24, 3, 2)
    })
    poly(gold, 44, 10, 48, 4, 52, 10, 48, 18)
    star(eye, 48, 11, 2)
    box(a, 46, 29, 4)
    star(eye, 48, 39, 4)
    return finish()
  }
  function face(x: number, y: number, r: number) {
    g.save()
    g.translate(x, y)
    g.scale(r / 16, r / 16)
    twin(() => {
      poly(a, -10, -6, -24, -15, -21, -3, -13, 4)
      poly(c, -11, -4, -21, -12, -16, -5)
      if (horned) {
        poly('#663649', -8, -8, -12, -3, -23, -9, -26, -20, -23, -25, -18, -17)
        poly(gold, -10, -9, -13, -5, -22, -10, -24, -22, -18, -14)
        line(ivory, 2, -23, -21, -22, -13, -18, -10)
        line('#af663f', 2, -19, -16, -21, -10)
      } else {
        poly(b, -9, -9, -17, -19, -18, -11, -24, -17, -17, -1)
        poly(c, -12, -5, -18, -13, -16, -6)
      }
    }, 0)
    dot(ink, 0, 0, 16, 15)
    dot(b, 0, -1, 15, 14)
    dot(c, 0, -2, 13, 12)
    if (key === 'head') {
      poly(
        ink,
        -16,
        5,
        -21,
        -10,
        -9,
        -21,
        4,
        -24,
        19,
        -10,
        16,
        8,
        10,
        -7,
        7,
        -4,
        6,
        -11,
        -7,
        -4,
        -5,
        -10,
        -11,
        -5,
      )
      line(steel, 2, -17, -9, -8, -17, 6, -18)
    }
    twin(() => {
      poly(a, -15, -8, -4, -4, -1, 1, -7, 6, -12, 7)
      poly(ink, -14, -6, -4, -2, -3, 3, -10, 4)
      line(eye, 3, -11, -2, -7, 1, -5, 1)
      box(ivory, -9, -1, 3, 2)
      line(b, 2, -13, 7, -9, 10, -6, 8)
      if (animal) line(ink, 2, -16, -4, -11, 1, -16, 0)
    }, 0)
    if (bird) {
      poly('#8e3e52', -7, 4, 0, 0, 8, 5, 2, 10, 1, 16)
      poly(gold, -6, 3, 0, 1, 5, 5, 0, 11)
    } else {
      dot(ink, 0, 10, 9, 5)
      for (let i = 0; i < 5; i++) {
        const dx = -7 + i * 3.5
        poly(ivory, dx - 1, 7, dx + 1, 7, dx, 10 + (i % 4 === 0 ? 4 : 0))
      }
      line(pink, 2, -4, 13, 1, 12, 5, 13)
      poly(a, -5, 4, 0, 2, 5, 4, 0, 7)
      if (big) line(gold, 2, -4, 5, -3, 9, 2, 9, 4, 5)
    }
    if (big || key === 'imp') star(eye, 0, -9, 3)
    g.restore()
  }
  if (key === 'cerberus') {
    face(30, 28, 15)
    face(65, 25, 17)
    line(gold, 2, 29, 43, 45, 53, 64, 42)
    star(eye, 45, 53, 4)
  } else {
    face(48, key === 'head' ? 30 : big ? 23 : 25, key === 'head' ? 20 : big ? 16 : 14)
    if (key === 'qiongqi') {
      twin(() => {
        line(ink, 2, 27, 39, 34, 48)
        line(ink, 2, 32, 39, 39, 48)
        line(ink, 2, 37, 39, 45, 46)
        line(ink, 2, 39, 14, 44, 19)
        line(ink, 2, 35, 18, 41, 19)
      })
      poly(ivory, 41, 32, 44, 33, 42, 40)
      poly(ivory, 52, 32, 55, 32, 54, 40)
    }
    if (key === 'yaksha') {
      dot(a, 48, 15, 5, 4)
      star(eye, 48, 15, 3)
      line(gold, 2, 38, 39, 42, 47, 49, 54, 57, 45)
      line(ink, 2, 40, 54, 56, 54)
      box(gold, 47, 52, 5, 5)
      poly(pink, 50, 56, 58, 64, 63, 62, 56, 61)
    }
    if (key === 'minotaur') {
      line('#faae63', 3, 46, 14, 43, 4, 48, 8, 52, 4, 51, 14)
      dot(b, 48, 31, 11, 6)
      dot(a, 42, 29, 2, 1)
      dot(a, 54, 29, 2, 1)
      line(gold, 2, 44, 30, 44, 35, 49, 38, 52, 36, 52, 30)
      line('#a8734c', 2, 34, 42, 48, 49, 60, 43)
      line('#574442', 3, 31, 52, 48, 56, 62, 52)
      box(gold, 42, 53, 11, 7)
      box(a, 44, 54, 7, 5)
      line(ivory, 1, 45, 55, 50, 55)
      line('#edf4ff', 2, 4, 11, 6, 23, 22, 27, 32, 23)
    }
    if (bird) {
      poly(gold, 45, 14, 48, 3, 50, 14)
      twin(() => {
        line(c, 2, 41, 39, 43, 42, 47, 43)
        line(a, 2, 36, 44, 42, 48, 45, 47)
        line('#e95f6d', 1, 40, 40, 44, 44)
      })
    }
    if (key === 'taotie') {
      dot(gold, 48, 44, 17, 15)
      dot(ink, 48, 44, 16, 14)
      for (let i = 0; i < 3; i++) {
        g.save()
        g.translate(48, 44)
        g.rotate((i * Math.PI * 2) / 3)
        line('#8834cc', 4, -13, 0, -7, -8, 1, -7, 6, -3, 6, 2)
        line('#ff74fe', 2, -13, 0, -7, -8, 1, -7, 6, -3)
        g.restore()
      }
      for (let j = 0; j < 5; j++) {
        poly(ivory, 35 + 6 * j, 32, 39 + 6 * j, 31, 37 + 6 * j, 36)
        poly(ivory, 35 + 6 * j, 55, 39 + 6 * j, 56, 37 + 6 * j, 51)
      }
    } else if (key !== 'head') star(eye, 48, 46, 3)
  }
  return finish()
}

function splash(key: string) {
  const out = make(640, 360),
    g = out.getContext('2d')!
  const s = demon(key),
    hue = key === 'medusa' ? '#389c67' : '#ba3d69'
  const radial = g.createRadialGradient(320, 165, 50, 320, 180, 320)
  radial.addColorStop(0, hue)
  radial.addColorStop(1, ink)
  g.fillStyle = radial
  g.fillRect(0, 0, 640, 360)
  for (let i = 0; i < 60; i++) {
    g.fillStyle = i % 2 ? ink : dark
    const y = 180 + Math.round(84 * Math.sin(i * 3.4))
    g.fillRect(i * 11, y, 12, 360 - y)
    g.fillStyle = hue
    for (let j = 0; j < 10; j++) if ((i + j * 7) % 4 < 2) g.fillRect(i * 11 + 3, y + 6 + j * 11, 4, 4)
  }
  g.imageSmoothingEnabled = false
  g.shadowColor = hue
  g.shadowBlur = 28
  g.drawImage(s, 320 - s.width * 2, 175 - s.height * 2, s.width * 4, s.height * 4)
  return out
}

function prop(key: string) {
  const { box, line, dot, twin, star, poly, finish } = pixel(48, 48)
  if (key === 'headphones') {
    twin(() => {
      line(dark, 6, 8, 30, 8, 18, 13, 8, 22, 5, 25, 5)
      line(steel, 2, 6, 27, 6, 17, 12, 7, 22, 3, 24, 3)
      box(silver, 5, 15, 6, 3)
      dot(ink, 11, 30, 9, 12)
      dot(steel, 11, 29, 8, 11)
      dot(dark, 10, 30, 6, 9)
      dot('#41d798', 9, 29, 4, 7)
      dot(ink, 10, 29, 3, 5)
      line(cyan, 1, 10, 25, 8, 29, 11, 31, 9, 34)
    })
  } else if (key === 'sunglasses') {
    twin(() => {
      line(steel, 4, 21, 18, 15, 11, 9, 10, 4, 14)
      dot(dark, 13, 26, 10, 9)
      dot('#6076a0', 13, 26, 8, 7)
      poly('#865292', 6, 27, 12, 21, 20, 22, 17, 30, 12, 32)
      line(gold, 3, 8, 30, 16, 22)
      line(ivory, 1, 11, 31, 18, 24)
    })
    line(ink, 3, 3, 20, 17, 18, 24, 21, 32, 19, 45, 20)
    star(ivory, 37, 20, 5)
  } else if (key === 'compass_phone') {
    poly(ink, 4, 29, 28, 12, 45, 19, 45, 25, 21, 44, 4, 36)
    poly(steel, 4, 29, 28, 12, 45, 19, 45, 22, 20, 40, 4, 33)
    poly(dark, 5, 29, 28, 13, 44, 20, 20, 38)
    poly('#13777e', 10, 28, 28, 15, 40, 20, 21, 35)
    line(cyan, 1, 13, 26, 25, 26, 19, 22, 21, 12)
    line(cyan, 1, 22, 34, 25, 26, 35, 20)
    dot(cyan, 24, 12, 15, 8)
    dot('#22738e', 24, 12, 14, 7)
    dot(cyan, 24, 12, 9, 5)
    poly(ink, 12, 17, 25, 10, 35, 7, 25, 14)
    star('#fff', 25, 26, 3)
  } else if (key === 'coffee') {
    for (let i = 0; i < 2; i++) {
      const x = 4 + i * 17,
        y = 10 + i * 6
      line('#70e7e5', 3, x + 12, y, x + 19, y - 8)
      poly('#b6f6ff', x, y, x + 20, y, x + 17, y + 27, x + 4, y + 27)
      poly('#77344d', x + 2, y + 4, x + 18, y + 4, x + 16, y + 25, x + 5, y + 25)
      box('#bb6448', x + 4, y + 9, 13, 12)
      box('#754138', x + 3, y + 6, 14, 4)
      box('#f9dac0', x + 4, y + 4, 4, 4)
      box('#ffb486', x + 11, y + 6, 5, 3)
      box(ink, x - 1, y, 23, 4)
      box(steel, x, y - 1, 21, 2)
      line(ivory, 1, x + 2, y + 5, x + 4, y + 19)
      line('#fff8ab', 2, x + 12, y + 10, x + 8, y + 16, x + 12, y + 15, x + 9, y + 20)
    }
  } else if (key === 'coins') {
    line('#eb4254', 5, 13, 13, 30, 7, 39, 27, 22, 38, 7, 26, 13, 13)
    for (let i = 0; i < 5; i++) {
      const x = 24 + Math.round(15 * Math.cos(i * 1.257)),
        y = 23 + Math.round(15 * Math.sin(i * 1.257))
      dot('#923642', x, y + 2, 7)
      dot(gold, x, y, 7)
      dot('#b26039', x, y, 5)
      box(ivory, x - 3, y - 3, 7, 7)
      box('#552a40', x - 2, y - 2, 5, 5)
      line(ivory, 1, x - 6, y - 2, x - 3, y - 6, x + 1, y - 6)
    }
    star(ivory, 33, 10, 4)
  } else if (key === 'taser' || key === 'magnet') {
    poly(dark, 5, 31, 24, 9, 39, 21, 18, 44)
    poly(steel, 6, 30, 24, 10, 37, 21, 18, 42)
    poly(ink, 10, 30, 25, 13, 34, 21, 18, 39)
    line(silver, 1, 8, 30, 24, 12, 36, 21)
    const light = key === 'taser' ? gold : cyan
    line(light, 3, 24, 19, 16, 27, 24, 26, 17, 34)
    if (key === 'magnet') {
      line('#ed4671', 5, 27, 17, 33, 10, 38, 15, 32, 22)
      box(cyan, 29, 8, 6, 3)
      star(ivory, 38, 10, 4)
    } else {
      line(gold, 4, 26, 11, 32, 4)
      line(gold, 4, 36, 19, 42, 12)
      line(cyan, 2, 31, 4, 40, 3, 36, 8, 44, 11)
      star('#fff', 38, 7, 3)
    }
  } else if (key === 'soup') {
    for (let j = 0; j < 3; j++) {
      line(gold, 2, 24, 38, 8 + j * 15, 6)
      dot(j === 1 ? '#ea6958' : ivory, 13 + j * 11, 15, 5, 6)
      dot(j === 1 ? ivory : gold, 16 + j * 9, 23, 6, 5)
      box('#fff7d3', 11 + j * 11, 12, 3, 3)
    }
    poly('#fa6b4b', 4, 25, 43, 25, 37, 39, 28, 44, 16, 44, 9, 38)
    line(ivory, 3, 5, 25, 42, 25)
    line('#ffbe6a', 2, 8, 31, 38, 31)
    star(ivory, 23, 36, 3)
  } else if (key === 'rod') {
    line(gold, 5, 10, 41, 32, 10)
    line(silver, 2, 8, 41, 31, 10)
    for (let i = 0; i < 4; i++) line(i % 2 ? steel : ivory, 3, 9 + i * 3, 24 - i * 4, 25 + i * 3, 34 - i * 4)
    line(cyan, 3, 16, 5, 28, 13, 26, 5, 38, 14, 45, 5)
    star(ivory, 34, 9, 5)
  } else {
    poly('#94503c', 5, 9, 38, 6, 43, 12, 43, 36, 29, 44, 5, 39)
    poly('#192f40', 7, 12, 36, 9, 40, 21, 7, 25)
    poly('#167384', 6, 24, 22, 19, 42, 23, 30, 30)
    poly('#18505e', 6, 25, 30, 30, 30, 42, 6, 38)
    poly(dark, 30, 30, 42, 23, 42, 36, 30, 42)
    line(gold, 2, 5, 9, 38, 6, 43, 12, 43, 36, 29, 44, 5, 39, 5, 9)
    line(gold, 2, 6, 25, 30, 30, 42, 23)
    for (let i = 0; i < 3; i++) line(cyan, 1, 9 + i * 5, 31, 12 + i * 5, 33, 12 + i * 5, 37)
    box(gold, 15, 26, 7, 7)
    box(ink, 17, 28, 3, 3)
    line(cyan, 2, 17, 15, 24, 11, 31, 15, 31, 22, 24, 26, 17, 22, 17, 15, 24, 19, 31, 15)
    line('#fff', 1, 24, 19, 24, 26)
    star(ivory, 10, 19, 3)
  }
  return finish()
}
