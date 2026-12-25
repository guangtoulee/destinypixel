import { counters, colors, pillars } from '../core/baziEngine'
import type { Game } from '../core/game'
import type { Enemy, Point } from '../core/model'
export interface Weapon {
  slot: number
  index: number
  lv: number
  ult: boolean
  cd: number
}
export type Effect = Point & {
  kind: 'ring' | 'bolt' | 'vine' | 'lotus' | 'arc' | 'sigil' | 'frost' | 'blast'
  color: string
  r: number
  life: number
  ttl: number
  angle?: number
  end?: Point
}
interface Missile extends Point {
  vx: number
  vy: number
  color: string
  form: number
  damage: number
  life: number
  target: Enemy
  index: number
  ult: boolean
  hits: number
  past: Set<number>
  scale: number
}
const pi = Math.PI,
  tau = pi * 2
const distanceSq = (p: Point, q: Point) => (q.x - p.x) ** 2 + (q.y - p.y) ** 2
function touches(p: Point, e: Enemy, r: number) {
  const reach = r + e.r
  return Math.abs(e.x - p.x) <= reach && distanceSq(p, e) <= reach * reach
}
const angle = (p: Point, q: Point) => Math.atan2(q.y - p.y, q.x - p.x)
const at = (p: Point, a: number, r: number) => ({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r })
const gap = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

/** 战斗模拟只写出坐标、形态与生命周期，画面可自由调整发光与拖尾。 */
export class Arsenal {
  missiles: Missile[] = []
  blades: (Point & { angle: number; color: string; ult: boolean })[] = []
  private lastTouch = new WeakMap<Enemy, number>()
  private pulse = 0
  private yearVolley = 0
  private heavyCd = 0
  private range = 1
  constructor(private g: Game) {}
  private fx(kind: Effect['kind'], p: Point, r: number, color: string, ttl = 0.38, angle?: number) {
    this.g.effects.push({ x: p.x, y: p.y, kind, r, color, life: ttl, ttl, angle })
  }
  line(p: Point, q: Point, color: string, kind: 'bolt' | 'vine') {
    this.g.effects.push({
      kind,
      x: p.x,
      y: p.y,
      end: { x: q.x, y: q.y - 12 },
      r: 0,
      color,
      life: 0.29,
      ttl: 0.29,
    })
  }
  private impact(n: number) {
    if (this.heavyCd <= 0) {
      this.heavyCd = 0.62
      this.g.shake(n)
      this.g.freeze = 0.038
    }
  }
  private targets(p: Point, r: number) {
    return this.g.enemies
      .filter((e) => e.hp > 0 && touches(p, e, r))
      .sort((a, b) => distanceSq(p, a) - distanceSq(p, b))
  }
  private nearest(p: Point, r: number, skip: Set<number>) {
    let best: Enemy | undefined
    let bestSq = Infinity
    for (const e of this.g.enemies) {
      if (e.hp <= 0) continue
      const d2 = distanceSq(p, e)
      // 同距离保留先到者，与原本稳定排序取首项一致。
      if (d2 >= bestSq || d2 > (r + e.r) ** 2 || skip.has(e.id)) continue
      best = e
      bestSq = d2
    }
    return best
  }
  private explode(pos: Point, r: number, damage: number, index: number, kind: 'lotus' | 'blast' | 'sigil') {
    const g = this.g
    this.fx(kind, pos, r, pillars[index].color, 0.35)
    for (const e of g.enemies) {
      if (e.hp <= 0 || !touches(pos, e, r)) continue
      if (kind === 'sigil') e.stun = Math.max(e.stun, e.rank ? 0.1 : 0.68)
      if (kind === 'blast') {
        e.burn = Math.max(e.burn, 1.5)
        e.burnSource = index
      }
      g.hit(e, damage, index, kind === 'sigil' ? 290 : 65, kind === 'blast' ? 2.5 : 1)
    }
  }
  private orbit(w: Weapon, count: number, power: number) {
    const g = this.g,
      p = g.p,
      num = (w.ult ? 5 : 2) + count
    for (let i = 0; i < num; i++) {
      const a = (tau * i) / num + g.time * (w.ult ? 5.6 : 3.9)
      const loc = at(p, a, (w.ult ? 94 : 68) * this.range)
      this.blades.push({ ...loc, angle: a + pi / 2, color: pillars[w.index].color, ult: w.ult })
      for (const e of g.enemies) {
        if (e.hp <= 0 || !touches(loc, e, 18) || g.time < (this.lastTouch.get(e) ?? 0)) continue
        this.lastTouch.set(e, g.time + 0.28)
        g.hit(e, power * 0.68, w.index, 114)
        if (w.ult) this.explode(e, 68, power * 0.42, w.index, 'blast')
      }
    }
  }
  private fire(w: Weapon, count: number, power: number) {
    const g = this.g,
      p = g.p,
      idx = w.index,
      form = idx % 10,
      ul = w.ult,
      color = pillars[idx].color
    const r = ul
      ? Math.hypot(g.w, g.h) / 2
      : [180, 340, 440, 425, 360, 172, 213, 510, 340, 420][form] * this.range
    const targets = this.targets(p, r)
    if (!targets.length && form !== 0 && form !== 5) {
      w.cd = 0.06
      return false
    }
    if (ul && ![0, 3, 6, 9].includes(form)) this.explode(p, 265 * this.range, power * 0.7, idx, 'sigil')
    const fired = targets.length > 0
    switch (form) {
      case 0: {
        const radius = (ul ? 304 : 152) * this.range
        this.fx('frost', p, radius, '#58dfff', 0.73)
        for (const e of targets) {
          if (!touches(p, e, radius)) continue
          e.slow = 1.24
          if (ul) e.stun = Math.max(e.stun, e.rank ? 0.11 : 0.69)
          g.hit(e, power * (ul ? 0.66 : 0.4), idx, 0)
        }
        const alive = targets.filter((e) => e.hp > 0)
        for (let i = 0; i < count + (ul ? 5 : 1) && alive.length; i++) {
          const e = alive[i % alive.length]
          if (e.hp <= 0) continue
          this.line(at(p, i * 2, 0.15 * radius), e, color, 'vine')
          g.hit(e, power * 0.83 + (ul ? e.maxHp * 0.001 : 0), idx, 30)
          g.heal(ul ? p.maxHp * 0.007 : 0.57)
        }
        break
      }
      case 1: {
        let start: Point = p
        for (const e of targets.slice(0, count + (ul ? 6 : 2))) {
          this.line(start, e, color, 'vine')
          e.slow = 1.3
          g.hit(e, power, idx, 46)
          if (ul) this.explode(e, this.range * 78, power * 0.51, idx, 'lotus')
          start = e
        }
        break
      }
      case 4:
      case 5: {
        if (form === 4) {
          for (const e of targets.slice(0, count)) {
            this.explode(e, 104 * this.range, power * 1.76, idx, 'sigil')
            if (ul) this.explode(at(e, angle(p, e), 108), 128 * this.range, power * 0.92, idx, 'sigil')
          }
          this.impact(4)
        } else {
          this.fx('sigil', p, r, color, 0.55)
          for (const e of targets) {
            e.slow = 1
            g.hit(e, power * (0.5 + 0.24 * count), idx, 37)
          }
        }
        break
      }
      case 6: {
        const a = angle(p, targets[0]),
          reach = (ul ? 385 : 213) * this.range
        const arcs = Math.min(count, 5)
        for (let i = 0; i < arcs; i++)
          this.fx('arc', p, reach * (1 - 0.07 * i), color, 0.31, a + (i % 2 ? -0.14 : 0.14) * i)
        for (const e of targets) {
          if (!touches(p, e, reach) || gap(a, angle(p, e)) > (ul ? 2.1 : 1.35) + 0.09 * arcs) continue
          const strong = counters(idx, e.index)
          g.hit(e, power * (1.45 + 0.33 * count), idx, 460, strong ? 5 : 2)
        }
        if (ul) {
          let last: Point = p
          for (const e of targets.filter((e) => e.hp > 0).slice(0, 9 + count)) {
            this.line(last, e, '#b4ddff', 'bolt')
            g.hit(e, power * 0.8, idx, 70, 3)
            last = e
          }
        }
        this.impact(6)
        break
      }
      case 9:
        if (ul) {
          let last: Point = p
          for (const e of targets.slice(0, count + 6)) {
            this.line(last, e, color, 'bolt')
            this.explode(e, 87 * this.range, power * (0.95 + count * 0.24), idx, 'lotus')
            last = e
          }
          break
        }
      // Unascended water charms travel and ricochet like physical projectiles.
      // falls through
      default: {
        const n = count + (form === 8 ? 2 : form === 7 ? 1 : ul ? 5 : 0)
        for (let i = 0; i < (ul && form === 8 ? n * 2 : n); i++) {
          const target = targets[i % targets.length]
          const start = form === 3 ? at(p, g.time * 3.9 + (tau * i) / n, 56 * this.range) : { x: p.x, y: p.y }
          const a =
            form === 8
              ? angle(start, targets[0]) + ((i % n) - (n - 1) / 2) * (ul ? 0.39 : 0.26) + (i >= n ? pi : 0)
              : angle(start, target) + (i >= targets.length ? (i % 2 ? 1 : -1) * 0.047 * i : 0)
          const speed = [0, 0, 405, 655, 0, 0, 0, 810, 400, 530][form]
          this.missiles.push({
            ...start,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            target,
            form,
            color,
            index: idx,
            damage: power * (form === 7 ? 0.74 : 1),
            ult: ul,
            life: (r + 65) / speed + (form === 9 ? 0.72 : 0),
            hits: form === 2 ? 1 : ul ? 7 : form === 9 ? 4 : 3,
            past: new Set(),
            scale: this.range,
          })
        }
      }
    }
    return fired
  }
  private moveShots(dt: number) {
    const g = this.g
    this.missiles = this.missiles.filter((m) => {
      if ((m.life -= dt) <= 0) return false
      if ((m.form === 3 || m.form === 9) && m.target.hp > 0 && !m.past.has(m.target.id)) {
        const a = angle(m, m.target),
          speed = Math.hypot(m.vx, m.vy)
        m.vx = Math.cos(a) * speed
        m.vy = Math.sin(a) * speed
      }
      const dx = m.vx * dt,
        dy = m.vy * dt,
        lengthSq = dx * dx + dy * dy || 1,
        radius = m.form === 8 ? 27 : m.ult ? 16 : 9,
        extentX = Math.abs(dx) + radius,
        extentY = Math.abs(dy) + radius
      m.x += dx
      m.y += dy
      for (const e of g.enemies) {
        // 粗筛必须包含整段飞行路径，避免高速穿透弹漏判。
        const x = m.x - e.x,
          y = m.y - e.y
        if (Math.abs(x) > extentX + e.r || Math.abs(y) > extentY + e.r || e.hp <= 0) continue
        const u = Math.min(1, Math.max(0, (x * dx + y * dy) / lengthSq))
        if ((x - u * dx) ** 2 + (y - u * dy) ** 2 > (e.r + radius) ** 2 || m.past.has(e.id)) continue
        m.past.add(e.id)
        m.hits--
        g.hit(e, m.damage, m.index, m.form === 8 ? 305 : 75)
        if (m.form === 9) {
          this.explode(e, 59 * m.scale, m.damage * 0.58, m.index, 'lotus')
          const next = m.hits && this.nearest(e, 245 * m.scale, m.past)
          if (next) m.target = next
        }
        if (m.form === 2 || (m.ult && m.form === 3)) {
          this.explode(e, (m.ult ? 77 : 66) * m.scale, m.damage * 0.66, m.index, 'blast')
          if (m.ult && e.rank) this.impact(4)
        }
        if (!m.hits) return false
      }
      return true
    })
  }
  update(dt: number) {
    const g = this.g,
      b = g.p.index % 12,
      gear = g.gear,
      links = g.links,
      domains = g.domains
    const base =
      (g.hasBond('五合') ? 1.08 : 1) *
      g.journey.multiplier *
      (1 + 0.1 * (gear.taser ?? 0)) *
      (b === 2 ? 1.1 : b === 6 ? 1.12 : 1)
    const cooldown = (1 - 0.08 * (gear.headphones ?? 0)) * (b === 0 ? 0.94 : b === 11 ? 0.92 : 1)
    this.range =
      (g.hasBond('三会') ? 1.12 : 1) * (1 + 0.12 * (gear.compass_phone ?? 0)) * (b === 3 ? 1.15 : 1)
    this.heavyCd -= dt
    this.blades = []
    for (const w of g.weapons) {
      const [power, extra, haste, res] = w === g.main ? g.perks : [0, 0, 0, 0]
      const synergies = Math.min(3, links) * (1 + res * 0.25)
      const stem = pillars[w.index].stem
      const count = 1 + Math.floor((w.lv - 1) / 2) + extra + Math.ceil((gear.sunglasses ?? 0) / 2)
      const damage =
        (17 + (w.lv - 1) * 6) *
        (stem.polarity === '阳' ? 1.13 : 1) *
        (1 + power * 0.1) *
        base *
        (w.slot === 4 && g.time % 30 < 8 ? 1.6 : 1) *
        (1 + synergies * 0.14) *
        (w.ult ? 1.47 : 1)
      if (w.index % 10 === 3) this.orbit(w, count, damage)
      if ((w.cd -= dt) > 0) continue
      w.cd =
        (stem.cd * cooldown * (1 - haste * 0.05) * (1 - 0.05 * (w.lv - 1)) * (w.ult ? 0.7 : 1)) /
        (1 + synergies * 0.08)
      const fired = this.fire(w, count, damage)
      if (fired && w.slot === 5 && g.time >= this.yearVolley && g.enemies.length) {
        this.yearVolley = g.time + 12
        this.fire(w, count, damage * 0.8)
        g.ring(g.p, pillars[w.index].color, 98, 0.48)
      }
    }
    if (domains.length && (this.pulse -= dt) <= 0)
      for (const domain of domains) {
        this.pulse = 2
        let healing = 0
        g.ring(g.p, colors[domain.el], Math.hypot(g.w, g.h) / 2, 1.1)
        for (const e of g.enemies)
          if (Math.abs(e.x - g.p.x) < g.w / 2 && Math.abs(e.y - g.p.y) < g.h / 2) {
            if (domain.el === 4) e.slow = 1.5
            if (domain.el === 1) {
              e.burn = Math.max(e.burn, 1.5)
              e.burnSource = g.p.index
            }
            if (domain.el === 0 && e.hp > 0) healing = Math.min(8, healing + 0.25)
            g.hit(e, (20 + g.main.lv * 8) * (1 + g.perks[3] * 0.25), g.p.index, 90, domain.el === 3 ? 4 : 1)
          }
        if (healing) g.heal(healing)
      }
    this.moveShots(dt)
  }
}
