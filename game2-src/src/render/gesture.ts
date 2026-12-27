import type { Game } from '../core/game'
import type { Art } from './art'

type Context = CanvasRenderingContext2D
type Joint = [x: number, y: number, outline: string]
type Rig = {
  left: Joint
  right: Joint
  leftFoot: Joint
  rightFoot: Joint
  waist: [number, number]
  hem: number
  // The leading hand need not be on the side the portrait is looking towards.
  lead: number
  // Joint angles in radians, then the reach of the two wrists in design units.
  rest: number[]
  release: number[]
  spread: number[]
}

// Coordinates in the original 360-unit square. Each mask follows a seam in the
// costume. The instrument, fans, chain and blade travel with the hand holding them.
const rigs: Rig[] = [
  {
    // 乾 · 引剑
    left: [
      167,
      95,
      'M3 109 L87 137 L126 124 L153 81 L183 93 Q175 155 144 196 L107 227 L37 358 L27 360 L100 221 L85 207 Q18 218 7 261 Z',
    ],
    right: [
      245,
      98,
      'M230 83 Q259 78 271 125 L282 140 Q347 131 314 199 L308 222 L279 215 Q259 180 248 151 Z',
    ],
    leftFoot: [139, 302, 'M101 361 L107 326 L130 291 L166 304 L136 361Z'],
    rightFoot: [269, 312, 'M250 299 L281 303 L314 361 L255 361Z'],
    waist: [218, 160],
    hem: 224,
    lead: -1,
    rest: [-0.03, 0.04],
    release: [1.12, 0.21, -4, -3],
    spread: [0.87, -0.94, -4, 4],
  },
  {
    // 兑 · 拨弦
    left: [147, 126, 'M128 134 L144 111 L174 112 L211 127 L206 144 L172 134 L145 155Z'],
    right: [222, 103, 'M207 87 L245 43 L255 21 L301 21 L297 83 L272 83 L259 117 L249 128 L226 107 Z'],
    leftFoot: [158, 303, 'M125 361 L134 313 L163 283 L179 315 L147 361Z'],
    rightFoot: [226, 328, 'M213 311 L239 314 L262 359 L206 359Z'],
    waist: [190, 160],
    hem: 244,
    lead: -1,
    rest: [0.03, 0.02],
    release: [0.46, -0.14, 0, 0],
    spread: [1.26, 0.31, -6, 0],
  },
  {
    // 离 · 展扇扬袖
    left: [
      149,
      93,
      'M1 0 H149 L145 34 Q126 47 79 71 L146 84 L155 102 L137 135 Q105 101 80 86 L38 113 L1 149Z',
    ],
    right: [
      204,
      107,
      'M184 99 L225 90 L248 114 L336 102 L331 148 L270 149 Q253 138 238 133 Q237 169 263 182 Q228 180 215 146Z',
    ],
    leftFoot: [71, 276, 'M29 361 L68 254 L104 269 L59 361Z'],
    rightFoot: [273, 300, 'M250 287 L282 278 L330 357 L294 359Z'],
    waist: [168, 154],
    hem: 229,
    lead: -1,
    rest: [-0.2, 0.12],
    release: [-0.56, -0.36, -14, 5],
    spread: [0.46, -0.78, -4, 6],
  },
  {
    // 震 · 挥鞭
    left: [151, 81, 'M0 0 H148 L159 67 L161 99 L95 116 L87 81 L31 136 L0 130Z'],
    right: [
      237,
      111,
      'M225 113 L267 117 L303 150 Q331 168 352 169 L359 223 L316 219 L307 177 L269 164 L246 152Z',
    ],
    leftFoot: [95, 291, 'M42 362 L80 261 L117 278 L85 362Z'],
    rightFoot: [289, 292, 'M267 270 L302 270 L342 361 L280 361Z'],
    waist: [201, 149],
    hem: 220,
    lead: 1,
    rest: [-0.16, 0.12],
    release: [-0.47, -1.08, -8, 16],
    spread: [0.37, -0.92, -13, 16],
  },
  {
    // 巽 · 双扇回旋
    left: [
      146,
      110,
      'M17 0 L148 0 L134 26 Q108 41 101 64 L145 85 L137 114 L117 91 L95 72 Q52 78 43 124 L17 114Z',
    ],
    right: [
      198,
      115,
      'M184 109 L215 112 L261 139 L288 109 L331 104 Q350 167 242 216 L265 169 L265 150 L223 143 L204 149Z',
    ],
    leftFoot: [87, 314, 'M39 361 L63 297 L101 314 L83 361Z'],
    rightFoot: [256, 314, 'M226 299 L269 303 L305 361 L257 361Z'],
    waist: [162, 145],
    hem: 226,
    lead: 1,
    rest: [-0.21, 0.14],
    release: [-0.87, -0.88, -10, 15],
    spread: [0.33, -0.63, -12, 10],
  },
  {
    // 坎 · 拢袖放波
    left: [
      161,
      92,
      'M66 36 L105 36 L113 56 L154 71 L166 94 L128 135 L95 139 Q97 106 145 84 L105 76 L81 95 L66 92Z',
    ],
    right: [
      222,
      111,
      'M213 107 L244 116 L277 135 L296 137 L336 109 L336 129 L290 161 Q285 194 306 211 Q270 194 254 189 L229 159Z',
    ],
    leftFoot: [138, 310, 'M95 361 L115 299 L154 307 L126 361Z'],
    rightFoot: [225, 319, 'M201 312 L230 308 L273 352 L204 352Z'],
    waist: [198, 149],
    hem: 218,
    lead: -1,
    rest: [-0.41, 0.16],
    release: [0.09, -0.47, -14, 0],
    spread: [0.49, -0.89, -9, 7],
  },
  {
    // 艮 · 沉肩发拳
    left: [155, 83, 'M70 130 Q61 85 98 72 L143 47 L177 67 L164 95 L136 109 Q151 169 106 179 L81 159Z'],
    right: [221, 82, 'M208 69 L225 32 L280 32 Q317 58 287 121 L247 127 L222 112 Z'],
    leftFoot: [88, 272, 'M17 360 L65 258 L114 278 L71 361Z'],
    rightFoot: [275, 272, 'M246 261 L302 254 L338 328 L258 325Z'],
    waist: [194, 167],
    hem: 207,
    lead: -1,
    rest: [-0.24, 0],
    release: [0.75, 0.44, -11, -3],
    spread: [1.09, -0.31, -4, 8],
  },
  {
    // 坤 · 踏地展盾
    left: [138, 100, 'M20 121 L92 115 L124 92 L144 111 L106 133 L71 143 L61 153 L21 155Z'],
    right: [230, 96, 'M218 80 L244 53 Q323 37 339 132 Q358 241 280 202 L238 170Z'],
    leftFoot: [97, 306, 'M51 359 L87 292 L108 307 L94 361Z'],
    rightFoot: [262, 306, 'M238 301 L275 295 L313 361 L259 361Z'],
    waist: [165, 143],
    hem: 225,
    lead: 1,
    rest: [-0.18, 0],
    release: [-0.62, -0.51, 0, 6],
    spread: [0.82, -0.92, -4, 4],
  },
]
const fallback: Rig = {
  left: [136, 121, 'M0 23 L142 96 L132 223 L0 252Z'],
  right: [223, 115, 'M210 99 L300 0 H360 V224 L216 193Z'],
  leftFoot: [126, 309, 'M0 274 L157 275 L143 360 H0Z'],
  rightFoot: [238, 309, 'M209 279 L360 268 V360 H213Z'],
  waist: [180, 165],
  hem: 216,
  lead: 1,
  rest: [-0.1, 0.1],
  release: [0.3, -0.9, 0, 9],
  spread: [0.91, -0.91, -10, 10],
}
function canvas(width: number, height: number) {
  const layer = document.createElement('canvas')
  layer.width = width
  layer.height = height
  return layer.getContext('2d')!
}
const size = 252
// Cache only the cropped rectangles. Every pose reuses the same six painted parts.
function part(source: HTMLCanvasElement, path: Path2D) {
  const mask = canvas(size, size)
  mask.scale(size / 360, size / 360)
  mask.clip(path)
  mask.drawImage(source, 0, 0, 360, 360)
  const data = mask.getImageData(0, 0, size, size).data
  let left = size,
    right = 0,
    top = size,
    bottom = 0
  for (let i = 0; i < size * size; i++) {
    if (data[i * 4 + 3] === 0) continue
    const x = i % size,
      y = Math.floor(i / size)
    left = Math.min(x, left)
    right = Math.max(x, right)
    top = Math.min(y, top)
    bottom = Math.max(y, bottom)
  }
  const width = Math.max(1, right - left + 1),
    height = Math.max(1, bottom - top + 1)
  const cut = canvas(width, height)
  cut.drawImage(mask.canvas, -left, -top)
  return (c: Context) =>
    c.drawImage(
      cut.canvas,
      (left * 360) / size,
      (top * 360) / size,
      (width * 360) / size,
      (height * 360) / size,
    )
}

function separate(art: Art, key: string, id: number) {
  const im = art.get(key)
  const rig = im instanceof HTMLImageElement ? rigs[id] : fallback
  const original = canvas(size, size)
  const width = (size * im.width) / im.height
  original.imageSmoothingQuality = 'high'
  original.drawImage(im, (size - width) / 2, 0, width, size)
  const joints = [rig.left, rig.right, rig.leftFoot, rig.rightFoot]
  const limbs = joints.map((j) => part(original.canvas, new Path2D(j[2])))
  original.globalCompositeOperation = 'destination-out'
  original.scale(size / 360, size / 360)
  for (const joint of joints) {
    original.fill(new Path2D(joint[2]))
  }
  if (id === 0 && rig !== fallback) {
    // Close the narrow gap under the sword when it leaves the robe.
    original.globalCompositeOperation = 'destination-over'
    original.beginPath()
    original.moveTo(65, 280)
    original.lineTo(109, 216)
    original.lineTo(136, 209)
    original.lineTo(85, 302)
    original.closePath()
    original.fillStyle = '#3f3432'
    original.fill()
  }
  const torso = part(original.canvas, new Path2D('M0 0H360V' + (rig.hem + 7) + 'H0Z'))
  const coat = part(original.canvas, new Path2D('M0 ' + (rig.hem - 12) + 'H360V360H0Z'))
  // Paint the previously occluded tunic, shoulder sockets, leggings and fabric folds.
  // They only become visible when a sleeve opens or a foot leaves its original spot.
  const inner = canvas(size, size)
  inner.scale(size / 360, size / 360)
  const [x, y] = rig.waist
  const [lx, ly] = rig.left,
    [rx, ry] = rig.right
  const cloth = ['#413433', '#764961', '#852921', '#53351d', '#295449', '#263556', '#60351e', '#51422c'][id]
  const seam = ['#d2b484', '#ecb7a5', '#f1b872', '#cc9a42', '#a1cab3', '#b0cbe9', '#c8895e', '#c6a169'][id]
  for (const [sx, sy] of [rig.left, rig.right, rig.leftFoot, rig.rightFoot]) {
    const shoulder = sy < y
    inner.beginPath()
    inner.moveTo(x, shoulder ? y - 17 : rig.hem + 7)
    inner.quadraticCurveTo((sx + x) / 2, sy - 12, sx, sy + (shoulder ? 7 : -1))
    inner.strokeStyle = cloth
    inner.lineWidth = shoulder ? 38 : 24
    inner.lineCap = 'round'
    inner.stroke()
    inner.lineWidth = 2
    inner.strokeStyle = seam
    inner.stroke()
  }
  inner.beginPath()
  inner.moveTo(lx, ly + 8)
  inner.quadraticCurveTo(x, y - 74, rx, ry + 10)
  inner.lineTo(x + 31, y + 9)
  inner.quadraticCurveTo(x + 46, y + 29, x + 55, rig.hem + 17)
  inner.lineTo(x - 68, rig.hem + 16)
  inner.quadraticCurveTo(x - 50, y + 47, x - 29, y + 3)
  inner.closePath()
  inner.fillStyle = cloth
  inner.fill()
  for (const side of [-1, 1]) {
    inner.beginPath()
    inner.moveTo(x + side * 46, rig.hem + 7)
    inner.quadraticCurveTo(x + side * 29, y + 44, x + side * 19, y - 9)
    inner.stroke()
  }
  return { rig, limbs, torso, coat, inner: inner.canvas }
}
const clamp = (n: number) => Math.min(1, Math.max(0, n))
const decay = (t: number) => {
  const u = clamp(1 - t)
  return u * u * (3 - 2 * u)
}

export class Gesture {
  private layers = new Map<number, ReturnType<typeof separate>>()
  private last?: Game['p']
  private x = 0
  private y = 0
  private time = 0
  private stride = 0
  private pace = 0
  private direction = 1
  private hitFrom = 0
  private scene = canvas(304, 250)
  private border = canvas(304, 250)
  private layer(art: Art, id: number, key: string) {
    const existing = this.layers.get(id)
    if (existing) return existing
    const entry = separate(art, key, id)
    this.layers.set(id, entry)
    return entry
  }
  draw(ctx: Context, art: Art, g: Game, height: number) {
    const p = g.p,
      id = p.index
    const { rig, limbs, torso, coat, inner } = this.layer(art, id, g.hero.art)
    const { waist, lead, rest, release, spread } = rig
    const t = g.time,
      reduced = g.options.reduced
    const dt = Math.max(0, Math.min(0.1, t - this.time))
    if (this.last !== p) {
      this.last = p
      this.x = p.x
      this.y = p.y
      this.stride = this.pace = 0
      this.direction = p.face
    }
    const distance = Math.min(dt * 370, Math.hypot(p.x - this.x, p.y - this.y))
    this.time = t
    this.x = p.x
    this.y = p.y
    // Actual distance advances the gait, including changes of speed, slow and root.
    const moving = p.moving && p.root <= 0
    if (moving) this.stride = (this.stride + (distance * Math.PI) / 54) % (2 * Math.PI)
    if (dt > 0)
      this.pace += ((moving ? clamp(distance / (dt * 210)) : 0) - this.pace) * (1 - Math.exp(-dt * 29))
    if (p.root > 0) this.pace = 0
    const step = this.pace * (reduced ? 0.4 : 1)
    const walk = Math.cos(this.stride) * step
    const breath = reduced ? 0 : Math.sin((t * Math.PI) / 1.2) * (1 - step)
    const burst = decay((g.burstElapsed - 0.09) / 0.23)
    const hurt = g.red > 0 ? decay(-p.flash / 0.11) * (1 - burst) : 0
    if (p.flash > 0) this.hitFrom = p.kx / Math.max(1, Math.hypot(p.kx, p.ky))
    const attack = decay((g.attackElapsed - 0.08) / 0.12) * (1 - burst) * (1 - hurt)
    const ax = Math.cos(g.attackAngle)
    if (attack > 0.5 && Math.abs(ax) > 0.35) this.direction = lead * Math.sign(ax)
    else if (g.attackElapsed > 0.29 && moving) this.direction = p.face
    const facing = this.direction
    const fall = id === 7 ? attack : 0
    const energy = reduced ? 0.55 : 1
    const lift = -step * Math.abs(Math.sin(this.stride)) * 7 + (19 * hurt + 25 * fall - 10 * burst) * energy
    const lean =
      (0.14 * hurt * facing * this.hitFrom + 0.1 * attack * lead + 0.05 * step * facing * p.face) * energy
    const c = this.scene
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, c.canvas.width, c.canvas.height)
    c.setTransform(0.43, 0, 0, 0.43, 152 - 180 * 0.43, 207 - 350 * 0.43)
    const joint = (n: number, anchor: Joint, angle: number, dx: number, dy: number) => {
      const [x, y] = anchor
      c.save()
      c.translate(x + dx, y + dy)
      c.rotate(angle)
      c.translate(-x, -y)
      limbs[n](c)
      c.restore()
    }
    c.drawImage(inner, 0, 0, 360, 360)
    // Far foot, planted foot, robe. Only the recovering foot lifts off the ground.
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1
      const up = Math.max(0, s * Math.sin(this.stride)) * step
      const dx = walk * s * 16 - s * step * 6
      joint(i + 2, i ? rig.rightFoot : rig.leftFoot, up * 0.31, dx, -up * 18)
    }
    c.save()
    c.translate(waist[0] + walk * 3, waist[1] + lift * 0.52)
    c.rotate(lean * 0.32 + Math.sin(this.stride - 0.8) * step * 0.085 + breath * 0.012)
    c.scale(1, 1 - lift / 410)
    c.translate(-waist[0], -waist[1])
    coat(c)
    c.restore()
    c.translate(waist[0] + walk * 3, waist[1] + lift)
    c.rotate(lean)
    c.scale(1 + 0.055 * hurt, 1 + breath * 0.022 - 0.07 * hurt + 0.035 * burst)
    c.translate(-waist[0], -waist[1])
    torso(c)
    const dominant = lead > 0 ? 1 : 0
    // The loose return chain continues to the wrist as the weight swings.
    if (id === 3 && rig !== fallback) {
      const angle =
        rest[1] +
        energy *
          ((release[1] + Math.sin(g.attackAngle) * 0.35 - rest[1]) * attack + (spread[1] - rest[1]) * burst)
      const endX = 237 + Math.cos(angle) * 67 - Math.sin(angle) * 57
      const endY = 111 + Math.sin(angle) * 67 + Math.cos(angle) * 57
      c.save()
      c.beginPath()
      c.moveTo(277, 196)
      c.quadraticCurveTo(303 + 54 * attack, 204, endX, endY)
      c.lineWidth = 6
      c.strokeStyle = '#482e14'
      c.stroke()
      c.setLineDash([6, 4])
      c.lineWidth = 4
      c.strokeStyle = '#f9cf72'
      c.stroke()
      c.restore()
    }
    // The weapon pivots at the shoulder. Keep aim vertical within a plausible arc.
    for (let n = 0; n < 2; n++) {
      const i = n ? dominant : 1 - dominant
      const s = i ? 1 : -1
      const lag = Math.sin(this.stride - 0.65) * step
      const idle = rest[i] - s * (0.03 * breath + lag * 0.14)
      const aim = i === dominant ? Math.sin(g.attackAngle) * s * 0.35 : 0
      const angle =
        idle + energy * ((release[i] + aim - idle) * attack + (spread[i] - idle) * burst + s * hurt * 0.39)
      const dx = (release[i + 2] * attack + spread[i + 2] * burst) * energy
      joint(i, i ? rig.right : rig.left, angle, dx, 2 * breath - 5 * burst)
    }

    // Compose the moving silhouette once. A painted paper rim survives bright attacks
    // and no-flash mode. Never filter or read back the battle surface per frame.
    const b = this.border,
      image = c.canvas
    b.globalCompositeOperation = 'source-over'
    b.clearRect(0, 0, image.width, image.height)
    b.drawImage(image, 0, 0)
    b.globalCompositeOperation = 'source-in'
    b.fillStyle = hurt ? '#f58b63' : burst ? '#ffe799' : '#fff9df'
    b.fillRect(0, 0, image.width, image.height)
    ctx.save()
    ctx.translate(Math.round(p.x), Math.round(p.y) + 4)
    const scale = height / (360 * 0.43)
    ctx.scale(facing * scale, scale)
    const rim = hurt || burst ? 4.5 : 2.6
    for (let j = 0; j < 4; j++)
      ctx.drawImage(
        b.canvas,
        -152 + (j === 0 ? rim : j === 1 ? -rim : 0),
        -207 + (j === 2 ? rim : j === 3 ? -rim : 0),
      )
    ctx.drawImage(image, -152, -207)
    if (p.flash > 0 && !reduced && g.options.flash) {
      ctx.globalAlpha = 0.63 * clamp(p.flash / 0.06)
      ctx.drawImage(b.canvas, -152, -207)
    }
    ctx.restore()
  }
}
