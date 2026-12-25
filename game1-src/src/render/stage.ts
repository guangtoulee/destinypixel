import { Art } from './art'
import { Zones } from './zones'
import { isGate, distanceUnits } from '../core/routes'
import { Street } from './street'
import { featured, pillars, colors, counters } from '../core/baziEngine'
import type { Enemy, Point, Player } from '../core/model'
import { Game, names } from '../core/game'
import type { Effect } from '../weapons/arsenal'

type C = CanvasRenderingContext2D
const PI = Math.PI,
  TAU = 2 * PI
const round = Math.round
const ink = '#050916'
function circle(c: C, x: number, y: number, r: number) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
}
function line(c: C, x: number, y: number, u: number, v: number) {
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
  c.strokeStyle = '#060b20'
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
  c.globalAlpha = alpha
  c.strokeStyle = color
  c.fillStyle = color
  for (const k of [0.66, 0.85, 0.95, 1]) {
    c.lineWidth = k === 1 ? 2 : 1
    circle(c, 0, 0, r * k)
    c.stroke()
  }
  for (let i = 0; i < 120; i++) {
    c.rotate(TAU / 120)
    c.fillRect(-0.75, r * 0.95, 1.5, i % 10 === 0 ? -r * 0.1 : i % 5 === 0 ? -r * 0.06 : -r * 0.02)
    if (i % 10 === 0) {
      line(c, 0, r * 0.85, 0.738 * r, -0.425 * r)
      if (r > 135) {
        c.font = 'bold ' + r * 0.109 + 'px STSong,serif'
        c.textAlign = 'center'
        c.fillText('子丑寅卯辰巳午未申酉戌亥'[i / 10], 0, -r * 0.715)
      }
    }
  }
  c.restore()
}
function rain(c: C, w: number, h: number, t: number, alpha: number) {
  c.save()
  for (let j = 0; j < 3; j++) {
    c.beginPath()
    c.strokeStyle = '#bef3ff'
    c.globalAlpha = alpha * (1 + j * 0.65)
    c.lineWidth = 0.7 + j * 0.32
    for (let i = j; i < (w * h) / 2100; i += 3) {
      const x = (((i * 371.17 - t * (188 + 51 * j)) % (w + 60)) + (w + 60)) % (w + 60)
      const y = ((i * 87.32 + t * (725 + 199 * j)) % (h + 48)) - 48,
        len = 9 + j * 9 + (i % 11)
      c.moveTo(x, y)
      c.lineTo(x - len * 0.26, y + len)
    }
    c.stroke()
  }
  c.restore()
}

export class Stage {
  private layers = ['ground', 'cast', 'bloom'].map((id) => document.getElementById(id) as HTMLCanvasElement)
  private bg = this.layers[0].getContext('2d', { alpha: false })!
  private c = this.layers[1].getContext('2d')!
  private fx = this.layers[2].getContext('2d')!
  private street = new Street()
  private zones = new Zones()
  mapId = 0
  private white = new Map<string, HTMLCanvasElement>()
  w = 1280
  h = 720
  scale = 1
  selected = 33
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
      el.getContext('2d')!.imageSmoothingEnabled = false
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
      this.menu(t)
      return
    }
    const p = g.p
    const cx = round(p.x + g.shakePower * (Math.random() * 2 - 1)),
      cy = round(p.y + g.shakePower * (Math.random() * 2 - 1))
    if (g.mapId === 0) this.street.draw(this.bg, w, h, cx, cy, t)
    else this.zones.draw(this.bg, w, h, cx, cy, t, g.mapId)
    for (const ctx of [c, fx]) {
      ctx.save()
      ctx.translate(round(w / 2 - cx), round(h / 2 - cy))
    }
    fx.globalCompositeOperation = 'lighter'
    if (g.arena) {
      const { x, y, r } = g.arena
      c.fillStyle = '#160920a8'
      c.beginPath()
      c.rect(p.x - w / 2 - 20, p.y - h / 2 - 20, w + 40, h + 40)
      c.arc(x, y, r, 0, TAU, true)
      c.fill('evenodd')
      seal(c, x, y, r, '#d85dff', t * 0.08, 1, 0.48)
      c.lineWidth = 4
      c.strokeStyle = '#f7aaff'
      circle(c, x, y, r)
      c.stroke()
      for (let i = 0; i < 80; i++) {
        const xx = x + Math.cos((i * TAU) / 80) * r,
          yy = y + Math.sin((i * TAU) / 80) * r
        glow(fx, xx, yy, 32, '#be43fd', 0.45)
        fx.fillStyle = '#d782ff7d'
        fx.fillRect(xx, yy, 2, -26 - 17 * Math.sin(t * 5 + i))
      }
    }
    if (!g.arena) this.shrines(g, t)
    const domains = g.domains,
      domain = domains[0]
    domains.forEach((d, i) =>
      seal(c, p.x, p.y, 245 + i * 45, colors[d.el], (i ? -1 : 1) * t * 0.2, 0.69, 0.38),
    )
    for (const f of g.effects)
      if (['ring', 'sigil', 'frost', 'lotus', 'blast'].includes(f.kind)) this.effect(f)
    this.loot(g, t)
    const visible = (e: Point) => Math.abs(p.x - e.x) < w / 2 + 125 && Math.abs(p.y - e.y) < h / 2 + 185
    const actors = g.enemies.filter(visible)
    for (const e of g.echoes) if (visible(e)) actors.push(e)
    actors.sort((a, b) => a.y - b.y)
    for (const a of actors) if (!a.rank && !a.quest) this.actor(a, g, g.time)
    // Dense formations must not hide attack tells, elite shields or the player's feet.
    g.ai.draw(c, false)
    for (const a of actors) if (a.rank || a.quest) this.actor(a, g, g.time)
    for (const s of g.arsenal.blades) this.blade(s.x, s.y - 12, s.angle, s.color, s.ult ? 1.3 : 0.94)
    for (const m of g.arsenal.missiles) {
      const { x, y, color, form } = m
      const a = Math.atan2(m.vy, m.vx)
      if (form === 3 || form === 7) this.blade(x, y - 10, a, color, m.ult ? 1.7 : 1)
      else {
        c.save()
        c.translate(x, y - 10)
        c.rotate(a)
        glow(fx, x, y - 10, 32, color, 0.77)
        c.fillStyle = color
        if (form === 9) {
          c.fillRect(-12, -7, 24, 14)
          c.fillStyle = ink
          c.fillRect(-10, -5, 20, 10)
          c.fillStyle = '#eeebff'
          c.fillRect(-6, -1, 12, 2)
          c.fillRect(1, -4, 2, 8)
        } else if (form === 2) {
          circle(c, 0, 0, 11)
          c.fill()
        } else {
          c.lineWidth = 6
          c.strokeStyle = '#b3eeff'
          c.beginPath()
          c.arc(-20, 0, 32, -1, 1)
          c.stroke()
        }
        c.restore()
      }
    }
    for (const f of g.effects) if (['arc', 'vine', 'bolt'].includes(f.kind)) this.effect(f)
    this.actor(p, g, g.time)
    g.ai.draw(c, true)
    for (const m of g.motes) {
      fx.globalAlpha = Math.min(1, m.life * 7)
      fx.fillStyle = m.color
      fx.fillRect(round(m.x), round(m.y), round(m.size), round(m.size))
      glow(fx, m.x, m.y, 9, m.color, 0.55)
    }
    fx.globalAlpha = 1
    // Suppress stacked additive flashes over the hero, keeping the outer bloom intact.
    if (actors.length > 100 || g.motes.length > 180) {
      fx.globalCompositeOperation = 'destination-out'
      glow(fx, p.x, p.y - 29, 76, '#ffffff', 0.95, 1.3)
      fx.globalCompositeOperation = 'lighter'
    }
    for (const f of g.floats) {
      if ((f.size === 14 || f.size === 23) && Math.abs(f.x - p.x) < 38 && Math.abs(f.y - p.y + 30) < 54)
        continue
      c.globalAlpha = Math.min(1, f.life * 4)
      label(
        c,
        f.value,
        round(f.x),
        round(f.y),
        f.color,
        round(f.size * (1 + 0.33 * Math.max(0, 1 - (f.ttl - f.life) * 7))),
      )
    }
    c.restore()
    fx.restore()
    if (!g.mapId) rain(fx, w, h, t, 0.073)
    if (!g.arena) this.direction(g, t)
    if (g.red > 0 || g.p.stone > 0 || domain) {
      const v = fx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, Math.hypot(w, h) * 0.51)
      v.addColorStop(0, '#00000000')
      v.addColorStop(1, g.red > 0 ? '#ff1336' : g.p.stone > 0 ? '#7bff83' : colors[domain!.el])
      fx.globalAlpha = g.red > 0 ? g.red * 2 : g.p.stone > 0 ? g.p.stone * 0.5 : 0.2
      fx.fillStyle = v
      fx.fillRect(0, 0, w, h)
      fx.globalAlpha = 1
    }
    if (g.white > 0) {
      fx.fillStyle = 'rgba(255,255,255,' + g.white * 3.65 + ')'
      fx.fillRect(0, 0, w, h)
    }
  }
  private menu(t: number) {
    const { bg, c, fx, w, h } = this
    if (!this.mapId) this.street.menu(bg, w, h, t)
    else this.zones.menu(bg, w, h, t, this.mapId)
    const vertical = w < h * 0.94
    const x = round(w * (vertical ? 0.5 : 0.708)),
      y = round(vertical ? Math.min(h * 0.405, h - 745) : h * 0.843)
    const hero = pillars[this.selected],
      im = this.art.get(hero.art),
      color = hero.color
    const height = round(vertical ? Math.min(h * 0.322, 510, y - 70) : Math.min(h * 0.716, w * 0.485))
    const width = round((height * im.width) / im.height)
    const shadow = vertical
      ? c.createLinearGradient(0, h * 0.25, 0, h * 0.59)
      : c.createLinearGradient(0, 0, w * 0.65, 0)
    shadow.addColorStop(0, vertical ? '#080d1a00' : '#040713f9')
    shadow.addColorStop(0.54, vertical ? '#060c1bd4' : '#050818e5')
    shadow.addColorStop(1, vertical ? '#050918' : '#050a1900')
    c.fillStyle = shadow
    c.fillRect(0, 0, w, h)
    const floor = c.createLinearGradient(0, h * 0.68, 0, h)
    floor.addColorStop(0, '#02041200')
    floor.addColorStop(1, '#040716d4')
    c.fillStyle = floor
    c.fillRect(0, 0, w, h)
    if (!this.mapId) rain(c, w, h, t, 0.086)
    c.fillStyle = '#06051296'
    c.beginPath()
    c.ellipse(x, y - 5, height * 0.38, height * 0.062, 0, 0, TAU)
    c.fill()
    glow(c, x, y, height * 0.54, color, 0.42, 0.23)
    seal(c, x, y - 6, height * 0.465, color, t * 0.15, 0.218, 0.86)
    c.save()
    c.translate(x, y)
    c.scale(1, -0.55)
    c.globalAlpha = 0.26
    c.drawImage(im, -width / 2, -height, width, height)
    c.restore()
    const shift = Math.max(0, 1 - (t - this.changed) * 4)
    c.save()
    c.globalAlpha = 1 - shift
    c.translate(round(x + 45 * shift), y)
    const stretch = height + round(1.5 * Math.sin(t * 2.2))
    c.drawImage(im, round(-width / 2), -stretch, width, stretch)
    // Re-inscribe shared portraits with the calculated day pillar.
    if (!featured.includes(this.selected) || !(im instanceof HTMLImageElement)) {
      const [px, py] =
        im instanceof HTMLImageElement
          ? ({
              dingyou: [0.52, 0.295],
              guimao: [0.535, 0.265],
              gengshen: [0.55, 0.272],
              jiazi: [0.46, 0.296],
            }[hero.art] ?? [0.5, 0.31])
          : [0.5, 0.39]
      const cx = width * (px - 0.5),
        cy = stretch * (py - 1),
        radius = height * 0.054
      c.save()
      c.translate(cx, cy)
      c.shadowBlur = 15
      c.shadowColor = color
      c.fillStyle = '#17172b'
      c.strokeStyle = color
      c.lineWidth = 1.7
      circle(c, 0, 0, radius)
      c.fill()
      c.stroke()
      c.rotate(PI / 4)
      c.strokeRect(-radius * 0.81, -radius * 0.81, radius * 1.62, radius * 1.62)
      c.rotate(-PI / 4)
      c.font = 'bold ' + round(radius * 0.94) + 'px "Songti SC",serif'
      c.textAlign = 'center'
      c.fillStyle = '#fffcf7'
      c.fillText(hero.name[0], 0, -1)
      c.fillText(hero.name[1], 0, radius * 0.81)
      c.restore()
    }
    c.restore()
    fx.save()
    fx.globalCompositeOperation = 'lighter'
    glow(fx, x, y - height * 0.66, height * 0.105, color, 0.42 + 0.14 * Math.sin(t * 4))
    for (let i = 0; i < 106; i++) {
      const u = (t * (0.28 + (i % 5) * 0.03) + i * 0.618) % 1
      const px = round(
        x + height * (0.17 + 0.31 * ((i * 0.317) % 1)) * (i % 2 ? 1 : -1) + Math.sin(t * 1.9 + i) * 24,
      )
      const py = round(y - u * height * (0.39 + 0.51 * ((i * 0.176) % 1)))
      fx.globalAlpha = Math.sin(PI * u) * 0.95
      fx.fillStyle = color
      fx.fillRect(px, py, 2 + (i % 3), 2 + (i % 6))
      glow(fx, px, py, 11, color, 0.68)
    }
    fx.restore()
  }
  private shrines(g: Game, t: number) {
    const { c, fx, w, h } = this,
      q = g.journey
    for (const s of q.target && isGate(q.target) ? [...q.points, q.target] : q.points) {
      const { x, y, radius: r, palace } = s
      if (Math.abs(g.p.x - x) > w / 2 + 140 || Math.abs(g.p.y - y) > h / 2 + 150) continue
      const active = q.tracking === s,
        bad = s.kind === 'rival' || s.kind === 'punish' || s.kind === 'harm',
        col = bad ? '#ff5a80' : s.color
      const cool = q.cooldown(s)
      const strength = cool ? 0.28 : active ? 1 : 0.73
      c.save()
      fx.save()
      c.translate(x, y)
      fx.translate(x, y)
      c.globalAlpha = strength
      fx.globalAlpha = strength
      glow(fx, 0, 0, r * 1.52, col, 0.22 + 0.06 * Math.sin(3 * t))
      c.fillStyle = '#060d21ae'
      circle(c, 0, 0, r)
      c.fill()
      c.lineWidth = active ? 2.6 : 1.5
      c.strokeStyle = col
      c.stroke()
      c.save()
      c.rotate(t * 0.24)
      c.beginPath()
      for (let i = 0; i <= 8; i++)
        c.lineTo(Math.cos((i * PI) / 4) * (r - 6), Math.sin((i * PI) / 4) * (r - 6))
      c.lineWidth = 1.3
      c.stroke()
      c.setLineDash([8, 5])
      circle(c, 0, 0, r - 19)
      c.stroke()
      c.restore()
      if (palace?.lines) {
        c.fillStyle = col
        for (let i = 0; i < 3; i++) {
          const yy = -35 + i * 10
          if (palace.lines[i] === '1') c.fillRect(-19, yy, 38, 6)
          else {
            c.fillRect(-19, yy, 16, 6)
            c.fillRect(3, yy, 16, 6)
          }
        }
      }
      label(
        c,
        palace ? (palace.lines ? palace.name + ' · ' + s.symbol : '中 · 土') : s.symbol,
        0,
        palace ? 22 : 12,
        col,
        palace ? 22 : 48,
      )
      label(c, cool ? Math.ceil(cool) + ' 秒' : s.relation, 0, 43, '#fbf5e6', 14)
      if (q.target === s && q.charge > 0) {
        c.strokeStyle = '#fff'
        c.lineWidth = 5
        if (s.kind === 'punish') {
          circle(c, 0, 0, r * (1 - q.charge / 2))
          c.stroke()
        } else {
          c.beginPath()
          c.arc(0, 0, r, -PI / 2, -PI / 2 + (TAU * q.charge) / (s.kind === 'child' ? 5 : 2))
          c.stroke()
        }
      }
      if (!cool) {
        const beam = c.createLinearGradient(0, -175, 0, 0)
        beam.addColorStop(0, col + '00')
        beam.addColorStop(1, col + '38')
        c.fillStyle = beam
        c.fillRect(-30, -175, 60, 175)
        for (let i = 0; i < 20; i++) {
          const f = (t * 0.48 + i * 0.38) % 1
          fx.fillStyle = col
          fx.globalAlpha = strength * Math.sin(f * PI)
          fx.fillRect(Math.sin(i * 34.1) * 58, -f * 140, 2 + (i % 3), 5)
        }
      }
      c.globalAlpha = 1
      const screenY = h / 2 + y - g.p.y
      const top = screenY < 65 + r ? r + 24 : -r - 16
      const side = w / h >= 0.94 && Math.abs(g.p.x - x) < 136 && screenY + top < 137
      if (screenY + top < h - 103 || Math.abs(x - g.p.x) > 260)
        label(c, s.dir + ' · ' + s.law, side ? r + 85 : 0, side ? 6 : top, col, 17)
      c.restore()
      fx.restore()
    }
  }
  private direction(g: Game, t: number) {
    const s = g.journey.tracking
    if (!s) return
    const dx = s.x - g.p.x,
      dy = s.y - g.p.y,
      d = Math.hypot(dx, dy)
    if (d < s.radius + 30) return
    const a = Math.atan2(dy, dx),
      r = Math.min(d - 80, Math.min(this.w, this.h) * 0.255 + Math.sin(t * 4) * 4)
    const x = this.w / 2 + Math.cos(a) * r,
      y = this.h / 2 + Math.sin(a) * r
    const c = this.fx,
      col = s.kind === 'rival' ? '#ff6388' : s.color
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.fillStyle = col
    c.strokeStyle = '#071225'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(15, 0)
    c.lineTo(-9, 10)
    c.lineTo(-4, 0)
    c.lineTo(-9, -10)
    c.closePath()
    c.fill()
    c.stroke()
    c.rotate(-a)
    const v = s.palace?.name ?? s.symbol,
      text = v + ' · ' + distanceUnits(s, g.p) + '米'
    const yOffset = Math.sin(a) > 0.2 ? -27 : 27
    c.fillStyle = '#060c1ce6'
    c.beginPath()
    c.roundRect(-46, yOffset - 13, 92, 25, 6)
    c.fill()
    label(c, text, 0, yOffset + 5, col, 14)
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
        const col = a.value > 1 ? '#a783ff' : '#09eeeb'
        glow(fx, x, y, 18, col, 0.57)
        c.fillStyle = ink
        c.fillRect(x - 4, y - 6, 9, 12)
        c.fillStyle = col
        c.fillRect(x - 3, y - 5, 7, 10)
        c.fillRect(x - 5, y - 2, 11, 4)
        c.fillStyle = 'white'
        c.fillRect(x - 1, y - 4, 2, 5)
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
  private actor(a: Player | Enemy, g: Game, t: number) {
    const { c, fx } = this,
      enemy = 'kind' in a ? a : null,
      p = g.p
    const key = enemy?.kind ?? g.hero.art,
      im = this.art.actor(key),
      x = round(a.x),
      y = round(a.y)
    const pace = a.moving ? 13 : 3.4,
      angle = t * pace + (enemy?.id ?? 0)
    const bob = Math.sin(angle) * (a.moving ? 1 : 0.25),
      rank = enemy?.rank
    const h = enemy ? (rank === 2 ? 168 : rank === 1 ? 106 : round(2.7 * a.r + 6)) : 86
    const w = round((h * im.width) / im.height),
      color = enemy ? colors[pillars[enemy.index].stem.el] : g.hero.color
    const base = y + (rank === 2 ? 12 : 8)
    c.fillStyle = '#030516ad'
    c.beginPath()
    c.ellipse(x, y + 6, 0.38 * w, h * 0.115, 0, 0, TAU)
    c.fill()
    if (!enemy || rank) {
      glow(fx, x, y, h * 0.95, color, 0.29, 0.44)
      seal(c, x, y + 3, h * 0.59, rank ? '#db56fa' : color, t * 0.8, 0.34, 0.84)
      if (rank === 2) {
        glow(c, x, y, 99, '#23032c', 1, 0.33)
        seal(c, x, y + 4, 92, '#ea70ff', -t, 0.34, 1)
      }
    }
    c.save()
    c.translate(x, base - Math.abs(bob) * 3)
    c.rotate(bob * 0.067)
    c.scale(
      a.face *
        (key === 'medusa' && this.art.get(key) instanceof HTMLImageElement ? -1 : 1) *
        (1 - 0.05 * bob),
      1 + 0.056 * bob,
    )
    if (enemy?.phantom) c.globalAlpha = 0.54
    if (a.hp <= 0) c.globalAlpha *= a.flash / 0.06
    if (!enemy && p.invuln > 0.1) c.globalAlpha = 0.69 + 0.28 * Math.cos(t * 30)
    c.drawImage(im, -w / 2, -h, w, h)
    if (a.flash > 0) {
      if (!this.white.has(key)) {
        const stamp = document.createElement('canvas')
        stamp.width = w
        stamp.height = h
        const sc = stamp.getContext('2d')!
        sc.imageSmoothingEnabled = false
        sc.drawImage(im, 0, 0, w, h)
        sc.globalCompositeOperation = 'source-in'
        sc.fillStyle = '#fff'
        sc.fillRect(0, 0, w, h)
        this.white.set(key, stamp)
      }
      c.globalAlpha = (rank ? 0.65 : 0.95) * Math.sqrt(a.flash / 0.06)
      c.drawImage(this.white.get(key)!, -w / 2, -h, w, h)
    }
    c.restore()
    if (a.hp <= 0) return
    if (!enemy) {
      glow(fx, x, y - h * 0.58, 12, g.hero.color, 0.57)
      if (g.guard) {
        c.strokeStyle = '#ffdd79'
        c.lineWidth = 2
        circle(c, x, y - 27, 50)
        c.stroke()
      }
      bar(c, x, y + 17, 54, p.hp / p.maxHp, '#66f7ac')
      if (p.stone > 0) bar(c, x, y + 24, 54, p.stone, '#96f245')
      if (p.root > 0 || p.slow > 0) label(c, p.root > 0 ? '石化' : '迟缓', x, y - h - 3, '#a2ffba', 15)
    } else {
      if (enemy.quest) {
        label(c, '赤鬼守将', x, y - h - 12, '#ffbb77', 15)
        bar(c, x, y - h - 5, 86, enemy.hp / enemy.maxHp, '#ff8157')
      }
      if (enemy.burn > 0) glow(fx, x, y - 15, 39, '#ff5927', 0.58)
      if (enemy.slow > 0) glow(fx, x, y - 5, 27, '#39eeff', 0.5)
      if (rank) {
        const b = y - h - 3
        const match = g.weapons.some((w) => counters(w.index, enemy.index))
        const mark =
          enemy.stun > 0
            ? '瘫痪'
            : enemy.shield > 0
              ? pillars[enemy.index].name + (match ? ' · 可冲破' : ' · 护盾')
              : names[enemy.kind]
        label(c, mark, x, b - 15, match || enemy.stun ? '#ffd67b' : '#9eefff', 15)
        bar(c, x, b - 5, 92, enemy.hp / enemy.maxHp, '#fc465b')
        if (enemy.shield > 0) bar(c, x, b + 1, 92, enemy.shield / enemy.maxShield, '#85ecff')
      }
    }
  }
  private blade(x: number, y: number, a: number, color: string, k: number) {
    const c = this.c
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.scale(k, k)
    c.fillStyle = color + '87'
    c.beginPath()
    c.moveTo(-32, -3)
    c.lineTo(-4, 3)
    c.lineTo(10, 0)
    c.lineTo(-4, -4)
    c.fill()
    c.fillStyle = color
    c.beginPath()
    c.moveTo(-10, 0)
    c.lineTo(-4, 5)
    c.lineTo(17, 0)
    c.lineTo(-4, -5)
    c.fill()
    c.fillStyle = '#fff6bd'
    c.fillRect(-6, -1, 18, 2)
    c.fillRect(-5, -6, 2, 12)
    c.restore()
    glow(this.fx, x, y, 27, color, 0.7)
  }
  private effect(f: Effect) {
    const { fx, c } = this,
      { x, y, kind, color, r, end } = f,
      u = 1 - f.life / f.ttl
    fx.save()
    c.save()
    fx.globalAlpha = c.globalAlpha = Math.min(1, 1.5 - u * 1.5)
    c.strokeStyle = color
    c.lineWidth = 2
    fx.fillStyle = fx.strokeStyle = color
    if (end) {
      const vine = kind === 'vine'
      const path = new Path2D()
      path.moveTo(x, y - 9)
      for (let i = 1; i < 11; i++) {
        const dx = Math.sin(i * 17 + x) * 14,
          dy = Math.cos(i * 5 - y) * 14
        const xx = x + ((end.x - x) * i) / 11 + dx,
          yy = y + ((end.y - y) * i) / 11 + dy
        path.lineTo(xx, yy)
        if (vine) {
          path.lineTo(xx + dx, yy + dy)
          path.lineTo(xx + 3, yy)
        }
      }
      path.lineTo(end.x, end.y)
      fx.lineWidth = vine ? 5 : 3
      fx.stroke(path)
      c.strokeStyle = vine ? '#2aa875' : '#b9f9ff'
      c.lineWidth = vine ? 7 : 1
      c.stroke(path)
    } else if (kind === 'arc') {
      c.translate(x, y)
      c.rotate(f.angle ?? 0)
      c.fillStyle = color + 'bf'
      c.beginPath()
      c.arc(0, 0, r * (0.63 + u * 0.5), -1.45, 1.45)
      c.arc(-25, 0, r * (0.63 + u * 0.5) - 10, 1.45, -1.45, true)
      c.fill()
      c.strokeStyle = '#fff6d1'
      c.lineWidth = 3
      c.stroke()
    } else {
      const radius = r * (1 - Math.pow(1 - u, 3))
      if (kind === 'lotus') {
        c.translate(x, y)
        c.fillStyle = color + '45'
        for (let i = 0; i < 8; i++) {
          c.rotate(PI / 4)
          c.beginPath()
          c.ellipse(radius / 2, 0, radius / 2, radius * 0.17, 0, 0, TAU)
          c.fill()
          c.stroke()
        }
      } else if (kind === 'sigil' || kind === 'frost') {
        seal(c, x, y, r * (0.6 + 0.4 * u), color, u, 1, 0.5 * (1 - u))
        glow(fx, x, y, r, color, 0.29)
        if (kind === 'frost') {
          c.translate(x, y)
          c.fillStyle = '#89eaff69'
          c.strokeStyle = '#d5faffb5'
          for (let j = 0; j < 19; j++) {
            c.rotate(TAU / 19)
            const len = ((j % 4) + 2) * 5 * Math.sin(u * PI)
            const rad = radius * (0.77 + 0.18 * Math.sin(j * 11))
            c.beginPath()
            c.moveTo(rad - 6, 0)
            c.lineTo(rad, -5)
            c.lineTo(rad + len, 1)
            c.lineTo(rad, 5)
            c.closePath()
            c.fill()
            c.stroke()
          }
        }
      } else {
        fx.lineWidth = 2 + (1 - u) * 5
        circle(fx, x, y, radius)
        fx.stroke()
        if (kind === 'blast') glow(fx, x, y, r, color, 0.28)
        else {
          circle(c, x, y, radius * 0.96)
          c.stroke()
        }
      }
    }
    c.restore()
    fx.restore()
  }
}
