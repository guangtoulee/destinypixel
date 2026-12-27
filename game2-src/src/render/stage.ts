import { Art } from './art'
import { Zones } from './zones'
import { gua, hex } from '../core/gua'
import { options } from '../core/settings'
import { Gesture } from './gesture'
import type { Enemy, Point } from '../core/model'
import type { Game } from '../core/game'
import { names } from '../entities/bestiary'
import type { Effect } from '../weapons/arsenal'

type C = CanvasRenderingContext2D
const PI = Math.PI,
  TAU = 2 * PI
const round = Math.round
const ink = '#172e2e',
  gold = '#d6a451',
  rice = '#fff5d3',
  cinnabar = '#b83420',
  jade = '#00615e'
const lettering = '"STKaiti", "Kaiti SC","KaiTi","Songti SC",serif'
const signs = gua.flatMap((a) => gua.map((b) => hex(a.index, b.index))).sort((a, b) => a.no - b.no)
function yao(c: C, lines: string, x: number, y: number, width: number, color: string) {
  c.fillStyle = color
  const step = width * 0.24
  for (let j = 0; j < lines.length; j++) {
    const gap = lines.length === 6 ? (j < 3 ? -0.16 : 0.16) : 0
    const b = y + (j - (lines.length - 1) / 2 + gap) * step
    if (lines[j] === '1') c.fillRect(x - width * 0.5, b - step * 0.3, width, step * 0.6)
    else
      for (const k of [-1, 1])
        c.fillRect(x - width * 0.21 + width * k * 0.29, b - step * 0.3, width * 0.42, step * 0.6)
  }
}
function drop(c: C, x: number, y: number, w: number, h: number, col: string, rot = 0) {
  c.fillStyle = col
  c.beginPath()
  c.ellipse(x, y, w, h, rot, 0, TAU)
  c.fill()
}
function circle(c: C, x: number, y: number, r: number) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
}
function line(c: C, x: number, y: number, u: number, v: number, color?: string, width?: number) {
  if (color) c.strokeStyle = color
  if (width) c.lineWidth = width
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.stroke()
}
function label(c: C, s: string, x: number, y: number, color: string, size: number) {
  c.textAlign = 'center'
  c.font = 'bold ' + size + 'px "PingFang SC",sans-serif'
  c.lineJoin = 'round'
  c.lineWidth = 3
  c.strokeStyle = '#1b2627'
  c.strokeText(s, x, y)
  c.fillStyle = color
  c.fillText(s, x, y)
}
function bar(c: C, x: number, y: number, w: number, ratio: number, color: string) {
  c.fillStyle = '#020619'
  c.fillRect(x - w / 2 - 1, y - 1, w + 2, 6)
  c.fillStyle = color
  c.fillRect(x - w / 2, y, w * Math.max(0, ratio), 4)
}
const lights = new Map<string, HTMLCanvasElement>()
function glow(c: C, x: number, y: number, r: number, color: string, a: number, ratio = 1) {
  let l = lights.get(color)
  if (!l) {
    l = document.createElement('canvas')
    l.width = l.height = 128
    const g = l.getContext('2d')!,
      v = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    v.addColorStop(0, color)
    v.addColorStop(0.4, color + '65')
    v.addColorStop(1, color + '00')
    g.fillStyle = v
    g.fillRect(0, 0, 128, 128)
    lights.set(color, l)
  }
  const old = c.globalAlpha
  c.globalAlpha = old * a
  c.drawImage(l, x - r, y - r * ratio, r * 2, r * 2 * ratio)
  c.globalAlpha = old
}
function seal(c: C, x: number, y: number, r: number, color: string, t: number, flat: number, alpha: number) {
  c.save()
  c.translate(x, y)
  c.scale(1, flat)
  c.rotate(t)
  c.globalAlpha *= alpha
  c.strokeStyle = color
  c.fillStyle = color
  for (const k of [0.66, 0.85, 0.95, 1]) {
    c.lineWidth = k === 1 ? 2 : 1
    circle(c, 0, 0, r * k)
    c.stroke()
  }
  for (let i = 0; i < 64; i++) {
    c.rotate(TAU / 64)
    c.fillRect(-0.7, r * 0.95, 1.4, i % 8 === 0 ? -r * 0.12 : -r * 0.024)
    if (i % 8 === 0) line(c, 0, r * 0.85, r * 0.6, r * 0.6)
  }
  if (r > 70)
    for (const q of gua) {
      const a = Math.atan2(q.y, q.x)
      yao(c, q.lines, r * 0.743 * Math.cos(a), r * 0.743 * Math.sin(a), r * 0.122, color)
    }
  c.restore()
}
export class Stage {
  private layers = ['ground', 'cast', 'bloom'].map((id) => document.getElementById(id) as HTMLCanvasElement)
  private bg = this.layers[0].getContext('2d', { alpha: false })!
  private c = this.layers[1].getContext('2d')!
  private fx = this.layers[2].getContext('2d')!
  private zones = new Zones()
  private hero = new Gesture()
  private minimal = false
  private intensity = 1
  private get uiScale() {
    return Math.max(1, 1 / this.scale)
  }
  mapId = 0
  private white = new Map<string, HTMLCanvasElement>()
  private actors = new Map<string, HTMLCanvasElement>()
  w = 1280
  h = 720
  scale = 1
  selected = 5
  changed = -1
  now = 0
  constructor(public art: Art) {
    this.resize()
  }
  resize() {
    const width = innerWidth,
      height = innerHeight,
      portrait = width / height < 0.94
    this.scale = portrait ? Math.min(width / 680, height / 1140) : Math.min(width / 1100, height / 720)
    this.w = round(width / this.scale)
    this.h = round(height / this.scale)
    for (const el of this.layers) {
      el.width = this.w
      el.height = this.h
      const ctx = el.getContext('2d')!
      ctx.imageSmoothingEnabled = true
      if (ctx === this.c) ctx.imageSmoothingQuality = 'high'
    }
    const ui = document.querySelector<HTMLElement>('#ui')!
    ui.style.cssText = 'width:' + this.w + 'px;height:' + this.h + 'px;transform:scale(' + this.scale + ')'
    ui.classList.toggle('portrait', portrait)
  }
  draw(t: number, g: Game | null) {
    this.now = t
    const { c, fx, w, h } = this
    c.clearRect(0, 0, w, h)
    fx.clearRect(0, 0, w, h)
    if (!g) {
      this.menu(options.reduced ? 0 : t)
      return
    }
    const p = g.p,
      prefs = g.options
    this.minimal = prefs.reduced || prefs.fx === 'minimal'
    this.intensity = this.minimal ? 0.35 : prefs.fx === 'clear' ? 0.67 : 1
    const shake = prefs.shake && !prefs.reduced ? g.shakePower : 0
    const cx = round(p.x + shake * Math.sin(t * 180)),
      cy = round(p.y + shake * Math.cos(t * 241))
    t = prefs.reduced ? 0 : g.time
    this.zones.draw(this.bg, w, h, cx, cy, t, g.mapId, this.intensity)
    for (const ctx of [c, fx]) {
      ctx.save()
      ctx.translate(round(w / 2 - cx), round(h / 2 - cy))
    }
    if (g.arena) {
      const { x, y, r } = g.arena
      c.fillStyle = '#142a2bd6'
      c.beginPath()
      c.rect(p.x - w / 2 - 20, p.y - h / 2 - 20, w + 40, h + 40)
      c.arc(x, y, r, 0, TAU, true)
      c.fill('evenodd')
      if (!this.minimal) seal(c, x, y, r, gold, t * 0.08, 1, 0.43 * this.intensity)
      c.lineWidth = 4
      c.strokeStyle = rice
      circle(c, x, y, r)
      c.stroke()
      for (let i = 0; i < 80 && !this.minimal; i += prefs.fx === 'full' ? 1 : 2) {
        const xx = x + Math.cos((i * TAU) / 80) * r,
          yy = y + Math.sin((i * TAU) / 80) * r
        glow(fx, xx, yy, 32, '#d96719', 0.45)
        fx.fillStyle = '#f7ae497d'
        fx.fillRect(xx, yy, 2, -26 - 17 * Math.sin(t * 5 + i))
      }
    }
    if (!g.arena) this.shrines(g, t)
    const visible = (e: Point) => Math.abs(p.x - e.x) < w / 2 + 125 && Math.abs(p.y - e.y) < h / 2 + 185
    const stamps: Effect[] = []
    const crowded = g.effects.length > 52 || g.arsenal.missiles.length > 26
    for (const f of g.effects) {
      if (f.sig) {
        stamps.push(f)
        // A full floor seal has 64 ticks. Merge concurrent washes but keep
        // each weapon's six-line stamp visible outside the combat dial.
        if (stamps.length > 1 || this.minimal) continue
      }
      if (
        f.kind !== 'arc' &&
        f.kind !== 'vine' &&
        f.kind !== 'bolt' &&
        Math.abs(f.x - p.x) < w / 2 + f.r + 10 &&
        Math.abs(f.y - p.y) < h / 2 + f.r + 10
      )
        this.effect(f, crowded)
    }
    this.loot(g, t)
    const actors = g.enemies.filter(visible)
    for (const e of g.echoes) if (visible(e)) actors.push(e)
    actors.sort((a, b) => a.y - b.y)
    for (const a of actors) if (!a.rank && !a.quest) this.actor(a, g, g.time)
    for (const a of actors) if (a.rank || a.quest) this.actor(a, g, g.time)
    c.globalAlpha = this.minimal ? 0.55 : crowded ? 0.65 : prefs.fx === 'full' ? 1 : 0.89
    for (const m of g.arsenal.missiles) if (visible(m)) this.projectile(m)
    c.globalAlpha = 1
    for (const f of g.effects)
      if (f.kind === 'arc' || f.kind === 'vine' || f.kind === 'bolt') this.effect(f, crowded)
    // Decorative stamps, floating numbers, and the compass are below all attack tells.
    // Retain only the main technique stamp in clear mode. All eight remain in the HUD.
    if (!this.minimal)
      for (const f of stamps) {
        if (prefs.fx === 'full' || signs[f.sig! - 1].upper === p.index)
          this.signature(g, f, stamps.length > 3)
      }
    this.numbers(g, visible)
    this.compass(g)
    g.ai.draw(c, false)
    g.ai.draw(c, true)
    for (const a of actors) if ((a.rank || a.quest) && a.hp > 0) this.bars(a, g)
    this.player(g)
    for (const m of g.motes) {
      if (!visible(m)) continue
      fx.globalAlpha = this.intensity * Math.min(1, m.life * 7)
      drop(fx, m.x, m.y, m.size * 0.77, m.size * 0.52, m.color, m.size)
      if (!this.minimal && m.size > 3.2) glow(fx, m.x, m.y, 7, gold, 0.46)
    }
    fx.globalAlpha = 1
    // Suppress stacked additive flashes over the hero, keeping the outer bloom intact.
    if (prefs.fx !== 'full' || actors.length > 100 || g.motes.length > 180) {
      fx.globalCompositeOperation = 'destination-out'
      glow(fx, p.x, p.y - 29, 76, '#ffffff', 0.95, 1.3)
      fx.globalCompositeOperation = 'source-over'
    }
    c.restore()
    fx.restore()
    if (!g.arena) this.direction(g, t)
    if ((g.red > 0 && prefs.flash && !prefs.reduced) || g.p.stone > 0) {
      const v = fx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, Math.hypot(w, h) * 0.51)
      v.addColorStop(0, '#00000000')
      v.addColorStop(1, g.red > 0 && prefs.flash && !prefs.reduced ? '#ff1336' : '#68b73b')
      fx.globalAlpha = g.red > 0 && prefs.flash && !prefs.reduced ? g.red * 1.5 : g.p.stone * 0.5
      fx.fillStyle = v
      fx.fillRect(0, 0, w, h)
      fx.globalAlpha = 1
    }
    if (g.white > 0 && prefs.flash && !this.minimal) {
      fx.fillStyle = 'rgba(255,255,255,' + g.white * (prefs.fx === 'full' ? 2.8 : 1.25) + ')'
      fx.fillRect(0, 0, w, h)
    }
  }

  private numbers(g: Game, visible: (p: Point) => boolean) {
    if (g.options.numbers === 'off') return
    const { c } = this,
      { p } = g
    for (const f of g.floats) {
      if (!visible(f)) continue
      const hero = f.key?.startsWith('player') || f.value.startsWith('−') || f.value.startsWith('+')
      if (g.options.numbers === 'key' && !hero && f.size < 18) continue
      if (!hero && Math.abs(f.x - p.x) < 64 && Math.abs(f.y - p.y + 30) < 61) continue
      c.globalAlpha = Math.min(1, f.life * 4)
      const pop = g.options.reduced ? 1 : 1 + 0.26 * Math.max(0, 1 - (f.ttl - f.life) * 7)
      const size = hero ? Math.max(f.size, 15 * this.uiScale) : f.size
      label(c, f.value, round(f.x + (hero ? 62 : 0)), round(f.y), f.color, round(size * pop))
    }
    c.globalAlpha = 1
  }

  private menu(t: number) {
    const { w, h, bg, c } = this
    const vertical = w < h * 0.94
    const x = round(w * (vertical ? 0.5 : 0.74)),
      y = round(vertical ? Math.min(h * 0.405, h - 740) : h * 0.84)
    this.zones.menu(bg, w, h, t, this.mapId, x)
    const hero = gua[this.selected],
      im = this.art.get(hero.art),
      col = hero.color
    const area = vertical ? Math.min(h * 0.321, 516, y - 73) : Math.min(h * 0.701, w * 0.52)
    const height = Math.min(area, (w * (vertical ? 0.77 : 0.471) * im.height) / im.width),
      width = (im.width * height) / im.height
    const shift = options.reduced ? 0 : Math.min(1, Math.max(0, 1 - (t - this.changed) * 4))
    const radius = Math.min(area * 0.55, w * (vertical ? 0.416 : 0.227))
    glow(c, x, y - height * 0.5, radius * 1.45, rice, 0.85)
    c.save()
    c.translate(x, y - height * 0.507)
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.arc(0, 0, radius * (1 + i * 0.024), i * 1.03 + t * 0.14, i * 1.03 + t * 0.14 + PI * 1.65)
      stroke(c, i === 1 ? gold + 'b4' : col + '69', i === 0 ? 2 : 0.92)
    }
    for (let i = 0; i < 8; i++) {
      const q = gua[i],
        a = Math.atan2(q.y, q.x)
      const px = radius * 1.025 * Math.cos(a),
        py = radius * 1.025 * Math.sin(a)
      const active = i === this.selected
      const size = radius * (active ? 0.082 : 0.066)
      drop(c, px, py, size, size, active ? col : rice + 'da')
      circle(c, px, py, size + 1.8)
      stroke(c, active ? gold : gold + 'ae', 1.23)
      yao(c, q.lines, px, py, size * 1.17, active ? rice : ink + 'be')
    }
    c.restore()
    glow(c, x, y, radius * 1.32, ink, 0.67, 0.21)
    seal(c, x, y - 2, radius * 1.06, col, t * 0.083, 0.213, 0.69)
    seal(c, x, y - 4, radius * 0.98, rice, -t * 0.05, 0.206, 0.66)
    c.save()
    c.translate(x + shift * 42, y)
    const lift = 1.7 * Math.sin(t * 2.14)
    c.scale(1, -0.34)
    c.globalAlpha = (1 - shift) * 0.185
    c.drawImage(im, -width * 0.5, -height + lift, width, height - lift)
    c.restore()
    c.save()
    c.translate(x + shift * 42, y)
    c.globalAlpha = 1 - shift
    c.imageSmoothingQuality = 'high'
    c.drawImage(im, -width * 0.5, -height + lift, width, height - lift)
    c.restore()
    for (let i = 0; i < 55 && !options.reduced; i++) {
      const f = (i * 0.619 + t * (0.1 + (i % 5) * 0.021)) % 1
      const a = x + radius * Math.sin(i * 721 + f * 0.85) * 1.1,
        b = y - height * f
      const k = 0.51 + 1.89 * Math.sin(f * PI)
      drop(c, a, b, k, k * 0.66, i % 5 ? '#ffe080' : '#a83b20', t + i * 1.45)
      if (i % 3 === 0) glow(c, a, b, 9, gold, 0.75)
    }
  }
  /** Fixed Later Heaven dial. The teal notch appears only when the player is moving.
   * It is never the tracked destination, which uses the gold hollow pointer. */
  private compass(g: Game) {
    const { c, uiScale: k } = this
    const narrow = this.h / k < 650 && this.w < this.h * 0.94
    const r = Math.max(106, (narrow ? 64 : 74) * k)
    const sector = (round((g.heading * 4) / PI) * PI) / 4
    c.save()
    c.translate(round(g.p.x), round(g.p.y))
    circle(c, 0, 0, r)
    stroke(c, rice + 'c5', 3 * k)
    stroke(c, ink + '8d', k)
    c.textAlign = 'center'
    for (const q of gua) {
      const a = Math.atan2(q.y, q.x)
      const fade = Math.cos(sector - a) > 0.99 ? g.headingFade : 0
      const px = round(r * Math.cos(a)),
        py = round(r * Math.sin(a))
      const radius = (10.2 + 4.2 * fade) * k
      if (fade > 0) {
        c.save()
        c.globalAlpha = fade
        c.beginPath()
        c.arc(0, 0, r, a - 0.33, a + 0.33)
        stroke(c, jade, 3.2 * k)
        const text = q.dir + ' · ' + q.name + '为' + q.nature
        const above = Math.sin(a) < -0.3
        const crowded = above && (narrow || g.noticeTime > 0 || g.journey.show > 0)
        const by = py + (Math.sin(a) > 0.3 ? 32 : -32) * k
        const bx = px
        if (!crowded) {
          c.fillStyle = ink + 'ec'
          c.beginPath()
          c.roundRect(bx - 48 * k, by - 11 * k, 96 * k, 22 * k, 6 * k)
          c.fill()
          c.font = 'bold ' + round(14 * k) + 'px ' + lettering
          c.fillStyle = '#c9ffed'
          c.fillText(text, bx, by + 5 * k)
        }
        c.restore()
      }
      drop(c, px, py, radius, radius, fade > 0.4 ? jade : '#fcf7e5cb')
      circle(c, px, py, radius + 0.6)
      stroke(c, fade > 0.4 ? rice : ink + '52', k)
      yao(c, q.lines, px, py, (14 + 4 * fade) * k, fade > 0.4 ? rice : ink + 'd4')
    }
    c.restore()
  }
  private shrines(g: Game, t: number) {
    const { c, w, h } = this,
      q = g.journey
    for (const s of q.points) {
      const { x, y, radius: r, color: col } = s
      if (Math.abs(g.p.x - x) > w * 0.5 + 140 || Math.abs(g.p.y - y) > h * 0.5 + 140) continue
      const active = !q.hidden && q.tracking === s,
        cool = q.cooldown(s)
      c.save()
      c.translate(x, y)
      if (cool) c.globalAlpha = 0.62
      drop(c, 0, 0, r, r, col + '43')
      drop(c, 0, 0, r * 0.76, r * 0.76, rice + 'eb')
      if (this.minimal) {
        circle(c, 0, 0, r)
        stroke(c, col, 3)
      } else seal(c, 0, 0, r, col, t * 0.15, 1, 0.72)
      if (active) {
        circle(c, 0, 0, r + 4 + 4 * Math.sin(t * 3))
        stroke(c, gold, 3)
      }
      if (q.charge && q.inside === s) {
        c.beginPath()
        c.arc(0, 0, r + 7, -PI * 0.5, TAU * Math.min(1, q.charge / 1.5) - PI * 0.5)
        stroke(c, jade, 9)
      }
      yao(c, s.lines, 0, -26, 46, col)
      c.fillStyle = ink
      c.textAlign = 'center'
      c.font = 'bold ' + Math.max(22, round(14 * this.uiScale)) + 'px ' + lettering
      c.fillText(s.name + '为' + s.nature, 0, 17)
      c.font = 'bold ' + Math.max(16, round(13 * this.uiScale)) + 'px ' + lettering
      c.fillStyle = col
      c.fillText(
        cool
          ? '再等 ' + Math.ceil(cool) + ' 秒'
          : ['蓄力', '回血', '增伤', '落雷', '疾行', '冻结', '护盾', '聚灵回血'][s.index],
        0,
        40,
      )
      label(c, s.dir + ' · ' + s.verse, 0, -r - 11, rice, Math.max(17, round(14 * this.uiScale)))
      c.restore()
    }
  }
  private direction(g: Game, t: number) {
    const q = g.journey,
      s = q.tracking
    if (!s || q.hidden || q.inside === s) return
    const dx = s.x - g.p.x,
      dy = s.y - g.p.y,
      d = Math.hypot(dx, dy)
    // Once the destination is plainly visible, the gold shrine rim takes over.
    if (d < s.radius + 149) return
    const a = Math.atan2(dy, dx)
    const k = this.uiScale
    const portrait = this.w < this.h * 0.94
    const rx = this.w / 2 - 22 * k
    // Keep out of the HUD bands. On an unusually short phone the marker is
    // compacted to just a chevron while the full route stays on the map button.
    const margin = portrait
      ? dy < 0
        ? g.noticeTime > 0 || q.show > 0
          ? 496
          : 401
        : 282
      : dy < 0
        ? g.noticeTime > 0 || q.show > 0
          ? 224
          : 139
        : 134
    const ry = Math.max((this.h / k < 650 ? 92 : 103) * k, this.h / 2 - margin - 18 * k)
    const r =
      Math.min(Math.abs(rx / Math.cos(a)), Math.abs(ry / Math.sin(a)), d - 68, portrait ? 184 * k : 388) -
      2 * Math.sin(t * 4)
    const c = this.fx
    c.save()
    c.translate(this.w * 0.5 + Math.cos(a) * r, this.h * 0.5 + Math.sin(a) * r)
    c.scale(k, k)
    c.rotate(a)
    c.beginPath()
    c.moveTo(13, 0)
    c.lineTo(-9, 9)
    c.lineTo(-5, 0)
    c.lineTo(-9, -9)
    c.closePath()
    c.lineJoin = 'round'
    stroke(c, '#4b351b', 4.6)
    stroke(c, '#ffda76', 2.5)
    c.rotate(-a)
    // Keep the target label away from the teal heading callout when following it.
    const off = Math.sin(a) > 0.18 ? -24 : 24
    if (r / k > 152 && Math.abs((dx / d) * r) < this.w / 2 - 51 * k) {
      c.fillStyle = ink + 'ef'
      c.beginPath()
      c.roundRect(-46, off - 12, 92, 24, 6)
      c.fill()
      stroke(c, gold, 1)
      yao(c, s.lines, -30, off, 18, '#ffdb80')
      c.textAlign = 'center'
      c.font = 'bold 14px "PingFang SC",sans-serif'
      c.fillStyle = rice
      c.fillText(s.name + ' ' + Math.round(d / 10) + '米', 11, off + 5, 62)
    }
    c.restore()
  }
  private loot(g: Game, t: number) {
    const { c, fx, w, h } = this
    for (const a of g.drops) {
      const chest = a.kind === 'spirit_chest',
        dx = a.x - g.p.x,
        dy = a.y - g.p.y
      if (Math.abs(dx) > w / 2 - 40 || Math.abs(dy) > h / 2 - 42) {
        if (chest) {
          const k = Math.min((w / 2 - 50) / Math.abs(dx), (h / 2 - 50) / Math.abs(dy))
          const x = g.p.x + dx * k,
            y = g.p.y + dy * k
          glow(fx, x, y, 40, '#ffba39', 0.5)
          c.drawImage(this.art.get(a.kind), x - 17, y - 17, 34, 34)
          label(c, '灵匣', x, y + 27, '#ffec8c', 12)
        }
        if (Math.abs(dx) > w / 2 + 25 || Math.abs(dy) > h / 2 + 25) continue
      }
      const x = round(a.x),
        y = round(a.y - 4 + Math.sin(t * 4 + x) * 3)
      if (a.kind === 'xp') {
        const col = a.value > 1 ? '#bd7833' : '#087b70'
        drop(c, x + 0.5, y + 3, 5.7, 2.9, '#2e3b3559')
        drop(c, x, y, 4.7, 6.5, col, Math.sin(x) * 0.29)
        drop(c, x - 1, y - 1, 2.1, 4.3, a.value > 1 ? '#fdd585' : '#71dcc0', Math.sin(x) * 0.29)
        drop(c, x - 1.5, y - 3, 1.1, 1.7, '#fffceb')
      } else {
        const r = chest ? 27 : 18
        if (chest) {
          const beam = c.createLinearGradient(x, y - 165, x, y)
          beam.addColorStop(0, '#ffb14100')
          beam.addColorStop(1, '#ffe185aa')
          c.fillStyle = beam
          c.fillRect(x - 16, y - 165, 32, 165)
          seal(c, x, y + 14, 40, '#ffce5f', t * 1.3, 0.42, 0.88)
        }
        glow(fx, x, y, r * 2, chest ? '#ffac32' : '#47dfff', 0.44)
        c.drawImage(this.art.get(a.kind), x - r, y - r, 2 * r, 2 * r)
      }
    }
  }
  // Downsample high-detail brushwork once on the CPU. A single bilinear GPU lookup
  // from the full artwork otherwise shimmers as the small characters turn.
  private thumbnail(key: string, height: number) {
    let stamp = this.actors.get(key)
    if (!stamp) {
      const im = this.art.actor(key)
      stamp = document.createElement('canvas')
      stamp.height = round(height * 1.2)
      stamp.width = Math.max(1, round((stamp.height * im.width) / im.height))
      const ctx = stamp.getContext('2d', { willReadFrequently: true })!
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(im, 0, 0, stamp.width, stamp.height)
      this.actors.set(key, stamp)
    }
    return stamp
  }
  private actor(a: Enemy, g: Game, t: number) {
    const { c, fx } = this
    const { kind: key, rank } = a,
      x = round(a.x),
      y = round(a.y)
    const pace = a.moving ? 13 : 3.4,
      angle = t * pace + a.id
    const bob = Math.sin(angle) * (a.moving ? 1 : 0.25) * (g.options.reduced ? 0.3 : 1)
    const h = rank === 2 ? 168 : rank === 1 ? 106 : round(2.7 * a.r + 6)
    const im = this.thumbnail(key, h)
    const w = round((h * im.width) / im.height)
    drop(c, x, y + 6, 0.38 * w, h * 0.115, '#192e2f52')
    if (rank && !this.minimal) {
      glow(fx, x, y, h * 0.95, gua[a.index].color, 0.18, 0.44)
      seal(c, x, y + 3, h * 0.59, cinnabar, t * 0.8, 0.34, 0.7)
    }
    c.save()
    c.translate(x, y + (rank === 2 ? 12 : 8) - Math.abs(bob) * 3)
    c.rotate(bob * 0.067)
    c.scale(a.face * (1 - 0.05 * bob), 1 + 0.056 * bob)
    if (a.phantom) c.globalAlpha = 0.54
    if (a.hp <= 0) c.globalAlpha *= a.flash / 0.06
    c.drawImage(im, -w / 2, -h, w, h)
    if (a.flash > 0 && g.options.flash && !g.options.reduced) {
      if (!this.white.has(key)) {
        const stamp = document.createElement('canvas')
        stamp.width = w
        stamp.height = h
        const sc = stamp.getContext('2d')!
        sc.drawImage(im, 0, 0, w, h)
        sc.globalCompositeOperation = 'source-in'
        sc.fillStyle = '#fff'
        sc.fillRect(0, 0, w, h)
        this.white.set(key, stamp)
      }
      c.globalAlpha = this.intensity * (rank ? 0.6 : 0.8) * Math.sqrt(a.flash / 0.06)
      c.drawImage(this.white.get(key)!, -w / 2, -h, w, h)
    }
    c.restore()
    if (a.hp <= 0 || this.minimal) return
    if (a.burn > 0) glow(fx, x, y - 15, 32, '#ff5927', 0.35 * this.intensity)
    if (a.slow > 0) glow(fx, x, y - 5, 23, '#39eeff', 0.35 * this.intensity)
  }

  private bars(enemy: Enemy, g: Game) {
    const { c } = this,
      { x, y, rank } = enemy
    const h = rank === 2 ? 168 : rank === 1 ? 106 : round(2.7 * enemy.r + 6)
    const k = this.uiScale
    if (enemy.quest) {
      label(c, '守将', x, y - h - 12, '#ffbb77', 14 * k)
      bar(c, x, y - h - 5, 86, enemy.hp / enemy.maxHp, '#ff8157')
    }
    if (!rank) return
    const b = y - h - 3
    const shield = enemy.shield > 0
    const top = b - g.p.y + this.h / 2
    const nearHud = top < (this.w < this.h * 0.94 ? 425 : 175) + 30 * k
    // The status strip still carries a complete hint for enemies behind the HUD.
    if (nearHud) return
    if (shield) {
      const hint = g.shieldHint(enemy)
      const ready = g.inBurst(enemy) && !!g.breaker(enemy) && g.burstCd <= 0
      const text = ready ? hint : gua[enemy.index].name + '盾 · ' + hint
      c.save()
      c.translate(x, b - 19 * k)
      c.scale(k, k)
      c.font = 'bold 14px "PingFang SC",sans-serif'
      const width = c.measureText(text).width + 40
      c.fillStyle = '#112c34eb'
      c.beginPath()
      c.roundRect(-width / 2, -12, width, 24, 6)
      c.fill()
      const col = ready ? '#ffe085' : '#bfeaff'
      yao(c, gua[enemy.index].lines, -width / 2 + 16, 0, 18, col)
      c.fillStyle = col
      c.textAlign = 'center'
      c.fillText(text, 12, 5)
      c.restore()
    } else label(c, enemy.stun > 0 ? '瘫痪' : names[enemy.kind], x, b - 12, '#ffd67b', round(14 * k))
    bar(c, x, b - 5, 92, enemy.hp / enemy.maxHp, '#fc465b')
    if (shield) bar(c, x, b + 1, 92, enemy.shield / enemy.maxShield, '#85ecff')
  }

  private player(g: Game) {
    const { c } = this,
      p = g.p
    const x = round(p.x),
      y = round(p.y)
    drop(c, x, y + 4, 34, 9, '#132a30a8')
    drop(c, x, y + 4, 31, 7, g.journey.earth > 0 ? '#edbc6c' : '#8ecfc3')
    drop(c, x, y + 4, 27, 5, '#163536')
    this.hero.draw(c, this.art, g, 94)
    if (g.breakTime > 1.05) {
      // Fractured sign left over the feet only for a successful shield break.
      const r = g.options.reduced ? 45 : 39 + 100 * (1.25 - g.breakTime)
      c.save()
      c.globalAlpha = Math.min(1, (g.breakTime - 1.05) * 6)
      for (let i = 0; i < 5; i++) {
        const a = (TAU * i) / 5
        c.beginPath()
        c.arc(x, y - 29, r, a + 0.09, a + 0.84)
        stroke(c, ink, 4)
        stroke(c, '#ffe388', 2)
      }
      c.restore()
    }
    if (g.guard || g.blockElapsed < 0.3) {
      c.save()
      const hit = g.blockElapsed < 0.3
      const r = hit && !g.options.reduced ? 50 + g.blockElapsed * 47 : 50
      c.globalAlpha = hit ? 1 - g.blockElapsed / 0.3 : 0.86
      circle(c, x, y - 33, r)
      stroke(c, '#604825', 4)
      stroke(c, '#ffdd79', 2.5)
      if (hit) {
        c.beginPath()
        c.arc(x, y - 33, r - 4, -2.7, -0.4)
        stroke(c, '#ffdd79', 6)
      }
      c.restore()
    }
    bar(c, x, y + 17, 54, p.hp / p.maxHp, '#66f7ac')
    if (p.stone > 0) bar(c, x, y + 24, 54, p.stone, '#96f245')
    if (p.root > 0 || p.slow > 0)
      label(c, p.root > 0 ? '石化' : '迟缓', x, y + 51, '#a2ffba', round(14 * this.uiScale))
  }
  private projectile(m: Game['arsenal']['missiles'][number]) {
    const { c } = this,
      { x, y, vx, vy, color, form, ult } = m
    const a = Math.atan2(vy, vx)
    if (this.minimal) {
      drop(c, x, y - 8, ult ? 12 : 9, 4, color, a)
      return
    }
    c.save()
    c.translate(x, y - 8)
    c.rotate(a)
    if (ult) c.scale(1.26, 1.26)
    c.lineWidth = 1.3
    c.fillStyle = color
    c.strokeStyle = rice
    if (form === 3) {
      // A gilded blade with a pearlescent cutting edge.
      c.beginPath()
      c.moveTo(-19, -2)
      c.lineTo(13, -4)
      c.lineTo(26, 0)
      c.lineTo(13, 4)
      c.lineTo(-19, 2)
      c.closePath()
      c.fill()
      c.stroke()
      line(c, -22, 0, 22, 0, rice, 1.4)
      line(c, -14, -8, -14, 8, ink, 2.8)
      line(c, -24, 0, -14, 0, ink, 2.5)
      line(c, -43, -2, -21, 0, color, 1.2)
      line(c, -31, 3, -23, 2, cinnabar, 1.6)
    } else if (form === 2) {
      circle(c, 0, 0, 12)
      c.fillStyle = color + '9e'
      c.fill()
      c.stroke()
      c.beginPath()
      c.arc(0, 0, 14, -1.2, 2.22)
      stroke(c, color, 1.9)
      drop(c, 4, -5, 4.9, 2, rice, 0.69)
      drop(c, -3, 4, 1.5, 2.7, '#efc3de', 0.8)
    } else if (form === 7) {
      for (let j = -1; j < 2; j++) {
        c.rotate(j * 0.26)
        c.beginPath()
        c.moveTo(-44, 1)
        c.quadraticCurveTo(6, -18, 16, 0)
        c.quadraticCurveTo(2, 9, -44, 1)
        c.fillStyle = j ? '#df581bae' : color
        c.fill()
        c.rotate(-j * 0.26)
      }
      drop(c, 6, 0, 10, 3.2, '#ffdc77')
      line(c, -33, 0, 19, 0, rice, 1.4)
    } else if (form === 9) {
      c.beginPath()
      c.moveTo(-27, -2)
      c.quadraticCurveTo(-4, 12, 19, 2)
      c.quadraticCurveTo(11, -16, -27, -2)
      c.fill()
      c.stroke()
      c.fillStyle = rice
      c.font = 'bold 15px ' + lettering
      c.textAlign = 'center'
      c.fillText('水', 3, 4)
      c.beginPath()
      c.arc(-1, -22, 30, 1.7, 2.63)
      stroke(c, color, 2)
    } else {
      c.beginPath()
      c.moveTo(-12, 24)
      c.quadraticCurveTo(26, 3, -13, -25)
      c.quadraticCurveTo(6, 2, -12, 24)
      c.closePath()
      c.fill()
      c.stroke()
      c.beginPath()
      c.arc(-16, 0, 28, -1.24, 1.17)
      stroke(c, color, 1.5)
    }
    c.restore()
  }
  // Keep simultaneous upper/lower pairings in separate positions outside the compass.
  private signature(g: Game, f: Effect, dense: boolean) {
    const { c } = this,
      sign = signs[f.sig! - 1],
      slot = g.weapons.find((w) => w.index === sign.upper)?.slot ?? 0
    const row = [-1, 1, -3, 3][Math.floor(slot / 2)] ?? 0
    const x = g.p.x + (slot % 2 ? 1 : -1) * (Math.abs(row) === 1 ? 175 : 149),
      y = g.p.y + row * 43 - 10 * (1 - f.life / f.ttl),
      size = dense ? 15 : 19
    c.save()
    c.globalAlpha = Math.min(dense ? 0.8 : 1, (3 * f.life) / f.ttl)
    drop(c, x, y, size, size, ink)
    stroke(c, gold, 1.5)
    yao(c, sign.lines, x, y, size, rice)
    label(c, sign.name, x, y - size - 5, rice, dense ? 13 : 15)
    c.restore()
  }
  private effect(f: Effect, crowded: boolean) {
    const { c } = this,
      { x, y, kind, color, end, r } = f,
      u = 1 - f.life / f.ttl
    const radius = r * (1 - (1 - u) ** 3)
    c.save()
    c.translate(x, y)
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.globalAlpha = this.intensity * Math.min(1, (1 - u) * 1.58) * (crowded && !f.sig ? 0.61 : 1)
    if (this.minimal) {
      if (end) line(c, 0, 0, end.x - x, end.y - y, color, 2.4)
      else {
        c.beginPath()
        const a = f.angle ?? 0
        c.arc(0, 0, radius, kind === 'arc' ? a - 1.45 : 0, kind === 'arc' ? a + 1.45 : TAU)
        stroke(c, color, 3)
      }
      c.restore()
      return
    }
    if (end) {
      const dx = end.x - x,
        dy = end.y - y
      c.beginPath()
      c.moveTo(0, -9)
      for (let i = 1; i < 8; i++)
        c.lineTo((i * dx) / 8 + Math.sin(i * 9 + x) * 11, (i * dy) / 8 + Math.cos(i * 2 + y) * 10 - 8)
      c.lineTo(dx, dy)
      stroke(c, color + 'ba', 7)
      stroke(c, kind === 'bolt' ? '#fff49e' : rice, 2)
      drop(c, dx, dy, 5, 5, rice)
    } else if (kind === 'arc') {
      c.rotate(f.angle ?? 0)
      const reach = r * (0.64 + u * 0.48)
      c.beginPath()
      c.arc(0, 0, reach, -1.45, 1.45)
      for (let i = 12; i >= 0; i--) {
        const a = (i * 2.9) / 12 - 1.45
        const v = reach * (i % 2 ? 0.68 + 0.14 * Math.sin(i) : 0.91)
        c.lineTo(v * Math.cos(a), v * Math.sin(a))
      }
      c.closePath()
      c.fillStyle = color + 'b8'
      c.fill()
      stroke(c, rice, 1.6)
      c.beginPath()
      c.arc(0, 0, reach * 1.03, -1.4, 1.29)
      stroke(c, color, 3.8)
    } else if (f.sig) {
      const sign = signs[f.sig - 1]!
      const shade = gua[sign.lower].color
      seal(c, 0, 0, r * (0.79 + u * 0.25), shade, u * 0.41, 1, 0.65 * (1 - u))
      for (let i = 0; i < 2; i++) {
        c.beginPath()
        c.arc(0, 0, radius, u * 4 + i * PI, u * 4 + i * PI + PI)
        stroke(c, i ? shade : color, 5)
        stroke(c, rice, 1.3)
      }
    } else if (kind === 'blast') {
      glow(c, 0, 0, radius, '#fe952d', 0.6)
      for (let i = 0; i < 9; i++) {
        c.rotate(TAU / 9)
        const a = radius * (0.78 + 0.22 * Math.sin(i * 13))
        drop(c, a, 0, radius * 0.23, 2.1, i % 2 ? color : rice)
      }
      circle(c, 0, 0, radius)
      stroke(c, color + 'ab', 3.2)
    } else if (kind === 'sigil') {
      const n = 12
      for (let j = 0; j < n; j++) {
        c.rotate(TAU / n)
        c.beginPath()
        c.moveTo(radius * 0.31, 0)
        c.lineTo(radius * 0.52, 14)
        c.lineTo(radius * 0.68, -3)
        c.lineTo(radius * 0.76, 5)
        c.lineTo(radius * (0.91 + 0.22 * Math.sin(j * 32)), 1)
        stroke(c, ink + 'b9', 4.3)
        stroke(c, gold, 1.4)
      }
      circle(c, 0, 0, radius)
      stroke(c, color + 'ce', 3)
      circle(c, 0, 0, radius * 0.97)
      stroke(c, rice, 2)
    } else if (kind === 'frost') {
      for (let j = 0; j < 3; j++) {
        const a = (TAU * j) / 3 + u * 2
        c.beginPath()
        c.arc(0, 0, radius, a, a + 1.86)
        stroke(c, color + '92', 10)
        stroke(c, '#e0faff', 2)
        c.beginPath()
        c.arc(0, 0, radius * 0.89, a + 0.5, a + 1.65)
        stroke(c, color + '8f', 2.5)
      }
    } else if (kind === 'lotus') {
      for (let j = 0; j < 8; j++) {
        c.rotate(PI / 4)
        drop(c, radius * 0.5, 0, radius * 0.5, radius * 0.156, color + '3c')
        stroke(c, color, 1.5)
      }
    } else {
      circle(c, 0, 0, radius)
      stroke(c, color + 'a9', 3.8)
      circle(c, 0, 0, radius * 0.93)
      stroke(c, rice, 1.55)
    }
    c.restore()
  }
}
function stroke(c: C, col: string, w: number) {
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}
