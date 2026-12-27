import { gua, hex } from '../core/gua'
import { resonate } from './techniques'
export { describe, specialty } from './techniques'
import type { Game } from '../core/game'
import type { Enemy, Point } from '../core/model'

export interface Weapon {
  slot: number
  index: number
  lv: number
  ult: boolean
  cd: number
  lower: number
}

export type Effect = Point & {
  kind: 'ring' | 'bolt' | 'vine' | 'lotus' | 'arc' | 'sigil' | 'frost' | 'blast'
  color: string
  r: number
  life: number
  ttl: number
  angle?: number
  end?: Point
  sig?: number
}

const SKY = 0,
  LAKE = 1,
  FIRE = 2,
  THUNDER = 3,
  WIND = 4,
  WATER = 5,
  MOUNTAIN = 6,
  EARTH = 7
const tau = Math.PI * 2
const at = (p: Point, a: number, r: number) => ({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r })
const angle = (p: Point, q: Point) => Math.atan2(q.y - p.y, q.x - p.x)
const sq = (p: Point, q: Point) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2
const touches = (p: Point, e: Enemy, r: number) => sq(p, e) <= (r + e.r) ** 2

// 选卡和战斗使用同一份数值。重拳与地震每次出一击，强化数量换成威力与范围。
const forms = [
  { damage: 23, count: 4, cd: 0.46, reach: 570 },
  { damage: 20, count: 3, cd: 0.59, reach: 485 },
  { damage: 26, count: 7, cd: 0.5, reach: 485 },
  { damage: 22, count: 13, cd: 0.47, reach: 465 },
  { damage: 24, count: 7, cd: 0.49, reach: 455 },
  { damage: 22, count: 3, cd: 0.61, reach: 182 },
  { damage: 36, count: 1, cd: 0.58, reach: 216 },
  { damage: 27, count: 1, cd: 0.59, reach: 205 },
]
function stats(index: number, lv: number, lower?: number) {
  const f = forms[index],
    step = lv - 1
  const combined = lv >= 3 && lower !== undefined
  const pure = combined && lower === index
  const extra = combined && index < MOUNTAIN ? (pure && index === SKY ? 2 : 1) : 0
  return {
    damage: Math.round(f.damage * (1 + step * (index >= WATER ? 0.48 : 0.38)) * (combined ? 1.24 : 1)),
    count: f.count + extra + (index === THUNDER ? 2 * step : index >= MOUNTAIN ? 0 : Math.floor(step / 2)),
    cd: (f.cd - 0.025 * step) * (combined ? 0.93 : 1),
    reach: (f.reach + (index >= WATER ? 15 * step : 0)) * (combined ? (index >= WATER ? 1.22 : 1.05) : 1),
  }
}

export function upgrade(index: number, lv: number, from?: number, lower?: number) {
  const card = (lv: number) => {
    const base = stats(index, lv, lower)
    // 双音、双翼、双鞭与双刃每次打两组。
    if (index === lower && lv >= 3 && index >= LAKE && index <= WIND) base.count *= 2
    return base
  }
  const next = card(lv),
    prev = from ? card(from) : undefined
  const diff = (key: 'count' | 'damage' | 'cd' | 'reach', scale = 1) => {
    const format = (v: number) => Number((v * scale).toFixed(key === 'reach' ? 1 : 3))
    return (prev && prev[key] !== next[key] ? format(prev[key]) + ' → ' : '') + format(next[key])
  }
  const count =
    index >= MOUNTAIN
      ? '范围 ' + diff('reach', 0.1) + ' 米'
      : index === THUNDER
        ? '最多 ' + diff('count') + ' 连击'
        : '每次 ' + diff('count') + ' ' + ['把剑', '个音泡', '枚火羽', '', '道风刃', '张水符'][index]
  return '基础伤害 ' + diff('damage') + ' · ' + count + '\n攻击间隔 ' + diff('cd') + ' 秒'
}
// 每次出手保留自己的伤害、卦位和目标，飞行中更换装备不会改变已发出的弹道。
type Cast = {
  upper: number
  lower?: number
  ult: boolean
  pure: boolean
  power: number
  count: number
  reach: number
  range: number
  cd: number
  mark: Enemy
  state: Rhythm
  scorched?: Map<number, number>
}
type Rhythm = {
  seal: number
  shield: number
  healing: number
  reward: number
  trigger: number
  hits: number
  charge: number
  last: number
  guarding: boolean
}

interface Missile extends Point {
  vx: number
  vy: number
  color: string
  form: 2 | 3 | 7 | 8 | 9
  life: number
  target?: Enemy
  ult: boolean
  hits: number
  past: Set<number>
  cast: Cast
  turn?: number
  orbit?: number
  returning?: boolean
}

export class Arsenal {
  missiles: Missile[] = []
  private clocks = new WeakMap<Weapon, Rhythm>()
  private chilled = new WeakMap<Enemy, number>()
  private delayed: { at: number; run: () => void }[] = []
  private nextImpact = 0
  private nextGuard = 0
  // 武器共享吸血额度，起始 6 点，每秒恢复 1.4 点。阵眼、道具与升级回血独立。
  private healingPool = 6
  constructor(private g: Game) {}

  private fx(
    kind: Effect['kind'],
    p: Point,
    r: number,
    color: string,
    ttl = 0.36,
    angle?: number,
    sig?: number,
  ) {
    if (!sig && this.g.effects.length > 94) return
    this.g.effects.push({ kind, x: p.x, y: p.y, r, color, life: ttl, ttl, angle, sig })
  }
  line(p: Point, q: Point, color: string, kind: 'bolt' | 'vine') {
    if (this.g.effects.length > 98) return
    this.g.effects.push({
      kind,
      x: p.x,
      y: p.y,
      end: { x: q.x, y: q.y - 12 },
      r: 0,
      color,
      life: 0.21,
      ttl: 0.21,
    })
  }
  private impact(n: number) {
    if (this.g.time < this.nextImpact) return
    this.nextImpact = this.g.time + 1.15
    this.g.shake(n)
    this.g.freeze = 0.036
  }
  private later(seconds: number, run: () => void) {
    this.delayed.push({ at: this.g.time + seconds, run })
  }
  private nearest(p: Point, range: number, skip: Set<number>) {
    let best: Enemy | undefined,
      min = Infinity
    for (const e of this.g.enemies) {
      if (e.hp <= 0) continue
      const d = sq(p, e)
      if (d < min && d <= (range + e.r) ** 2 && !skip.has(e.id)) {
        min = d
        best = e
      }
    }
    return best
  }
  // 次级溅射不再触发下卦。任何规模的怪群都不能递归引爆或无限回血。
  private splash(c: Cast, pos: Point, r: number, factor: number, force = 0) {
    // 同一轮火羽的扇形与回燃重叠时，每个目标最多吃三段溅射。
    const burns = c.upper === FIRE ? (c.scorched ??= new Map<number, number>()) : undefined
    for (const e of this.g.enemies) {
      if (e.hp <= 0 || !touches(pos, e, r)) continue
      let power = factor
      if (burns) {
        const count = burns.get(e.id) ?? 0
        if (count >= 3) continue
        burns.set(e.id, count + 1)
        if (count > 0) power *= 0.7
      }
      this.g.hit(e, c.power * power, c.upper, force)
    }
  }
  private leech(n: number) {
    const g = this.g
    const hp = Math.min(Math.floor(this.healingPool), g.p.maxHp - g.p.hp, n)
    if (hp <= 0 || g.phase !== 'fight') return false
    this.healingPool -= hp
    g.heal(hp)
    g.text(g.p, '+' + hp, '#70e4b2')
    this.fx('ring', g.p, 55, '#70e4b2')
    return true
  }
  private recover(c: Cast, n: number) {
    if (this.g.time >= c.state.healing && this.leech(n)) c.state.healing = this.g.time + 0.95
  }
  private shield(c: Cast, cd: number) {
    const g = this.g
    if (g.time < this.nextGuard || g.time < c.state.shield || g.guard) return
    this.nextGuard = g.time + 7
    c.state.shield = g.time + cd
    c.state.guarding = true
    g.guard = true
    this.fx('ring', g.p, 85, gua[MOUNTAIN].color)
  }
  private pull(pos: Point, r: number, strength: number) {
    for (const e of this.g.enemies)
      if (!e.rank && e.hp > 0 && touches(pos, e, r)) {
        const d = Math.sqrt(sq(pos, e))
        if (d > 24) this.g.knock(e, pos, -Math.min(strength, d * 7))
      }
  }
  private shock(c: Cast, start: Point) {
    let pos = start
    const skip = new Set<number>()
    for (let i = 0; i < 5; i++) {
      const e = this.nearest(pos, 185 * c.range, skip)
      if (!e) break
      skip.add(e.id)
      this.line(pos, e, gua[THUNDER].color, 'bolt')
      this.g.hit(e, c.power * 0.89, c.upper, 0)
      pos = e
    }
  }
  // 每个上卦均调用同一个命中入口，下卦修正生效于主攻击，稀有组合另有联动。
  private strike(c: Cast, e: Enemy, force = 65, factor = 1, shred = 1) {
    if (e.hp <= 0) return
    const g = this.g,
      s = c.state,
      lower = c.lower,
      now = g.time
    let crit = 0
    if (lower === SKY) crit = e === c.mark ? 0.48 : 0.15
    if (lower === LAKE) crit = 0.18
    if (c.ult && lower === WATER && c.upper === FIRE) {
      const missing = 1 - g.p.hp / g.p.maxHp
      crit = 0.15 + 0.65 * missing
      factor *= 1 + 0.8 * missing
    }
    const shield = e.shield
    const critical = g.hit(e, c.power * factor, c.upper, force, shred, false, crit)
    s.hits++
    switch (lower) {
      case SKY:
        if (e === c.mark && now >= s.trigger) {
          s.trigger = now + 0.5
          this.fx('ring', e, 42, gua[SKY].color, 0.21)
        }
        break
      case LAKE:
        if (critical) this.recover(c, c.pure ? 4 : 3)
        break
      case FIRE: {
        e.burn = Math.max(e.burn, 2.4)
        e.burnSource = c.upper
        const shattered = c.ult && c.upper === LAKE && shield > 0 && !e.shield
        if (shattered || (now >= s.trigger && s.hits >= 3)) {
          s.hits = 0
          s.trigger = now + 0.16
          const radius = (shattered ? 255 : 107) * c.range
          this.fx('blast', e, radius, gua[FIRE].color)
          this.splash(c, e, radius, shattered ? 2.5 : 0.78, 85)
        }
        break
      }
      case THUNDER:
        if (now >= s.trigger && s.hits >= 3) {
          s.hits = 0
          s.trigger = now + 0.18
          this.shock(c, e)
        }
        if (c.ult && c.upper === WIND && e.hp <= 0 && !e.phantom && now >= s.reward) {
          s.reward = now + 1.5
          g.drop('xp', e, 1)
          this.fx('ring', e, 30, gua[THUNDER].color, 0.24)
        }
        break
      case WATER:
        if ((this.chilled.get(e) ?? -1) > now) {
          e.stun = Math.max(e.stun, e.rank ? 0.04 : 0.39)
          this.chilled.delete(e)
        } else this.chilled.set(e, now + 1.2)
        e.slow = Math.max(e.slow, 1.5)
        break
      case MOUNTAIN:
        e.stun = Math.max(e.stun, e.rank ? 0.035 : 0.23)
        break
      case EARTH:
        if (now >= s.trigger) {
          s.trigger = now + 0.48
          this.fx('ring', e, 176 * c.range, gua[EARTH].color)
          this.pull(e, 176 * c.range, 580)
        }
        break
    }
  }

  private launch(c: Cast, form: Missile['form'], a: number, target?: Enemy) {
    const g = this.g,
      speed = form === 3 ? 830 : form === 2 ? 740 : form === 7 ? 575 : 680
    const radius = form === 9 ? (c.ult ? 112 : 84) * c.range : form === 3 && c.pure ? 68 : 10
    const pos = at(g.p, a, radius)
    if (form === 3 && target) a = angle(pos, target)
    this.missiles.push({
      ...pos,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      cast: c,
      target,
      form,
      ult: c.ult,
      hits: form === 7 ? 1 : form === 9 ? Infinity : form === 2 ? (c.ult ? 6 : 4) : c.ult ? 10 : 6,
      life: form === 9 ? c.cd + 0.018 : (form === 2 ? 1.08 : form === 8 ? 1.3 : 1.05) * c.range,
      orbit: form === 9 ? a : undefined,
      turn: form === 8 ? 0.47 * c.range : undefined,
      color: gua[form === 8 ? WIND : c.upper].color,
      past: new Set(),
    })
  }

  private collide(m: Missile, e: Enemy) {
    const c = m.cast,
      form = m.form
    m.past.add(e.id)
    m.hits--
    const ratio = form === 8 && c.upper !== WIND ? 0.5 : c.pure && form === 8 ? 0.78 : 1
    this.strike(c, e, form === 7 ? 100 : 55, ratio)
    if (form === 7 || form === 2) {
      const steam = c.ult && c.lower === WATER && form === 7
      const r = (form === 7 ? 85 : 45) * (c.ult ? 1.12 : 1) * c.range
      if (this.g.effects.length < 110)
        this.fx(form === 7 ? 'blast' : 'ring', e, r, steam ? '#e1f8ff' : m.color, 0.27)
      this.splash(c, e, r, form === 7 ? 0.67 : 0.38, 25)
      if (c.pure && form === 7) {
        const spot = { x: e.x, y: e.y }
        this.later(0.21, () => {
          this.fx('blast', spot, r * 1.26, m.color)
          this.splash(c, spot, r * 1.26, 0.48)
        })
      }
      if (form === 2 && m.hits > 0) m.target = this.nearest(e, 245 * c.range, m.past)
    }
    if (form === 3 && c.ult) this.splash(c, e, 55 * c.range, 0.3)
    if (form === 8 && c.ult && c.upper === WIND && c.lower === THUNDER && this.g.effects.length < 100) {
      this.fx('ring', e, 48, gua[THUNDER].color, 0.18)
    }
  }

  private moveShot(m: Missile, dt: number) {
    if ((m.life -= dt) <= 0) return false
    const p = this.g.p
    let dx = m.vx * dt,
      dy = m.vy * dt
    if (m.orbit !== undefined) {
      m.orbit += 4.8 * dt
      const next = at(p, m.orbit, (m.ult ? 112 : 84) * m.cast.range)
      dx = next.x - m.x
      dy = next.y - m.y
      m.vx = -Math.sin(m.orbit)
      m.vy = Math.cos(m.orbit)
    } else {
      if (m.turn !== undefined && (m.turn -= dt) <= 0 && !m.returning) {
        m.returning = true
        m.past.clear()
        m.hits = m.ult ? 16 : 8
      }
      const target = m.returning ? p : m.target
      if (target && target.hp > 0 && (m.returning || !m.past.has((target as Enemy).id))) {
        const a = angle(m, target)
        const speed = m.returning ? 790 : m.form === 3 ? 830 : 740
        if (m.returning && sq(m, p) < (speed * dt + 8) ** 2) return false
        m.vx = Math.cos(a) * speed
        m.vy = Math.sin(a) * speed
        dx = m.vx * dt
        dy = m.vy * dt
      }
    }
    // 沿整段路径做碰撞，先剔除包围盒之外的敌人。回程风刃可再命中同一敌人一次。
    const lengthSq = dx * dx + dy * dy || 1,
      radius = m.form === 8 ? 23 : m.form === 9 ? 21 : m.ult ? 16 : 11
    const extentX = Math.abs(dx) + radius,
      extentY = Math.abs(dy) + radius
    m.x += dx
    m.y += dy
    if (m.hits > 0)
      for (const e of this.g.enemies) {
        const x = m.x - e.x,
          y = m.y - e.y
        if (Math.abs(x) > extentX + e.r || Math.abs(y) > extentY + e.r || e.hp <= 0) continue
        const u = Math.max(0, Math.min(1, (x * dx + y * dy) / lengthSq))
        if ((x - u * dx) ** 2 + (y - u * dy) ** 2 > (e.r + radius) ** 2 || m.past.has(e.id)) continue
        this.collide(m, e)
        if (!m.hits) return m.form === 8 && !m.returning
      }
    return true
  }

  private chain(c: Cast, targets: Enemy[]) {
    const g = this.g,
      col = gua[THUNDER].color
    const skip = new Set<number>()
    for (let arm = 0; arm < (c.pure ? 2 : 1); arm++) {
      let pos: Point = g.p
      for (let i = 0; i < c.count; i++) {
        const e: Enemy | undefined = i === 0 ? targets[arm] : this.nearest(pos, 220 * c.range, skip)
        if (!e || e.hp <= 0) break
        skip.add(e.id)
        this.line(pos, e, col, 'bolt')
        this.strike(c, e, 28)
        if (i % 3 === 0) {
          this.fx('ring', e, 64 * c.range, col, 0.22)
          this.splash(c, e, 64 * c.range, 0.45)
        }
        pos = e
      }
      if (c.pure) skip.clear()
    }
    if (c.pure) {
      const at = targets[0]
      this.line({ x: at.x + 15, y: at.y - 430 }, at, col, 'bolt')
      this.fx('blast', at, 135 * c.range, col, 0.3)
      this.splash(c, at, 135 * c.range, 1.45)
    }
    if (c.ult && c.lower === WIND) {
      const state = c.state
      state.charge = g.time - state.last < 1.5 ? Math.min(10, state.charge + 1) : 1
      state.last = g.time
      this.fx('ring', g.p, Math.hypot(g.w, g.h) * 0.5, gua[WIND].color, 0.58)
      for (const e of g.enemies)
        if (e.hp > 0 && Math.abs(e.x - g.p.x) < g.w / 2 && Math.abs(e.y - g.p.y) < g.h / 2)
          g.hit(e, c.power * (0.08 + 0.018 * state.charge), THUNDER, 0)
    }
  }

  private tide(c: Cast) {
    const p = this.g.p,
      steam = c.ult && c.lower === FIRE
    const phase = this.g.time * 4.8
    for (let i = 0; i < c.count; i++) this.launch(c, 9, phase + (i * tau) / c.count)
    this.fx('frost', p, c.reach, gua[WATER].color, 0.55)
    let hit = false
    for (const e of this.g.enemies)
      if (e.hp > 0 && touches(p, e, c.reach)) {
        e.slow = Math.max(e.slow, 0.63)
        this.strike(c, e, steam ? 410 : 40)
        hit = true
      }
    if (steam && hit) {
      this.fx('blast', p, c.reach, '#edede3', 0.53)
      this.later(0.23, () => {
        this.fx('ring', p, 75, gua[WATER].color, 0.28)
        this.recover(c, 2)
      })
    }
    if (c.pure)
      this.later(0.17, () => {
        this.fx('frost', p, c.reach * 1.26, gua[WATER].color, 0.38)
        for (const e of this.g.enemies)
          if (e.hp > 0 && touches(p, e, c.reach * 1.26)) this.strike(c, e, 65, 0.7)
      })
  }

  private punch(c: Cast, target: Enemy) {
    const p = this.g.p,
      a = angle(p, target)
    this.fx('arc', p, c.reach, gua[MOUNTAIN].color, 0.28, a)
    for (const e of this.g.enemies)
      if (e.hp > 0 && touches(p, e, c.reach)) {
        if (sq(e, p) < 74 ** 2 || Math.cos(a - angle(p, e)) > 0.035) this.strike(c, e, 430, 1, 3.5)
        else this.strike(c, e, 105, 0.38, 1.5)
      }
    if (target.rank) this.impact(5)
  }

  private quake(c: Cast) {
    const g = this.g,
      p = g.p,
      r = c.reach
    if (c.ult && c.lower === SKY) {
      const screen = Math.hypot(g.w, g.h) * 0.5
      this.pull(p, screen, 575)
      this.fx('ring', p, screen, gua[SKY].color, 0.56)
      this.shield(c, 9)
    }
    if (c.pure) this.pull(p, r * 1.35, 720)
    const wave = (second: boolean) => {
      this.fx('sigil', p, r, gua[EARTH].color, 0.41)
      for (const e of g.enemies)
        if (e.hp > 0 && touches(p, e, r)) {
          e.stun = Math.max(e.stun, e.rank ? 0.045 : second ? 0.23 : 0.16)
          this.strike(c, e, c.pure && !second ? 0 : 190, second ? 0.85 : 1, 1.8)
        }
    }
    wave(false)
    if (c.pure) this.later(0.23, () => wave(true))
  }
  private cast(c: Cast, targets: Enemy[]) {
    const p = this.g.p,
      center = angle(p, targets[0])
    if (c.lower === SKY) this.fx('ring', c.mark, 37, gua[SKY].color, 0.22)
    if (c.lower === MOUNTAIN && (!c.pure || !p.moving)) this.shield(c, c.pure ? 7 : 14)
    if (c.lower === WIND && !c.pure) {
      const n = 2
      for (let i = 0; i < n; i++) this.launch(c, 8, center + (i - (n - 1) / 2) * 0.57)
    }
    if (c.ult && c.lower !== undefined && this.g.time >= c.state.seal) {
      const no = hex(c.upper, c.lower).no
      c.state.seal = this.g.time + 2.6
      this.fx('ring', p, 160, gua[c.upper].color, 0.75, undefined, no)
      resonate(
        no,
        this.g,
        c.upper,
        c.lower,
        c.power,
        targets,
        (dt, run) => this.later(dt, run),
        (n) => this.leech(n),
      )
    }
    switch (c.upper) {
      case SKY:
        for (let i = 0; i < c.count; i++) {
          const target = c.pure || i === 0 ? c.mark : targets[i % targets.length]
          this.launch(c, 3, c.pure ? (i * tau) / c.count : angle(p, target), target)
        }
        if (c.ult && c.lower === EARTH) {
          this.fx('ring', p, 152 * c.range, gua[SKY].color, 0.28)
          this.splash(c, p, 152 * c.range, 0.55, 620)
        }
        break
      case LAKE:
        for (let i = 0; i < c.count; i++) {
          const target = targets[i % targets.length]
          this.launch(c, 2, angle(p, target), target)
          if (c.pure) {
            const back = targets[(i + Math.floor(targets.length / 2)) % targets.length]
            this.launch(c, 2, angle(p, back), back)
          }
        }
        break
      case FIRE:
        for (let i = 0; i < c.count; i++) {
          const a = center + ((i - (c.count - 1) * 0.5) * 2.72) / (c.count - 1)
          this.launch(c, 7, a)
          if (c.pure) this.launch(c, 7, a + Math.PI)
        }
        break
      case THUNDER:
        this.chain(c, targets)
        break
      case WIND:
        for (let i = 0; i < c.count; i++) {
          const a = center + (i * tau) / c.count
          this.launch(c, 8, a)
          if (c.pure) this.launch(c, 8, a + Math.PI / c.count)
        }
        break
      case WATER:
        this.tide(c)
        break
      case MOUNTAIN:
        this.punch(c, targets[0])
        break
      case EARTH:
        this.quake(c)
        break
    }
  }

  update(dt: number) {
    const g = this.g
    this.healingPool = Math.min(6, this.healingPool + dt * 1.4)
    for (let i = this.delayed.length - 1; i >= 0; i--)
      if (this.delayed[i].at <= g.time) this.delayed.splice(i, 1)[0].run()
    for (const w of g.weapons) {
      let state = this.clocks.get(w)
      if (state?.guarding && !g.guard) {
        state.guarding = false
        if (w.ult && w.index === MOUNTAIN && w.lower === MOUNTAIN) {
          this.fx('sigil', g.p, 280 * g.bonus.range, gua[MOUNTAIN].color, 0.45)
          for (const e of g.enemies)
            if (e.hp > 0 && touches(g.p, e, 280 * g.bonus.range)) g.hit(e, 420, MOUNTAIN, 575, 4)
          this.impact(6)
        }
      }
      if ((w.cd -= dt) > 0) continue
      const upper = w.index,
        lower = w.ult ? w.lower : undefined,
        ult = w.ult && lower !== undefined,
        pure = ult && upper === lower
      const [power, extra, haste, res] = w === g.main ? g.perks : [0, 0, 0, 0]
      const base = stats(upper, w.lv, lower)
      const range = g.bonus.range
      const reach = (base.reach + (upper >= MOUNTAIN ? extra * 8 : 0)) * range
      const targets = g.enemies
        .filter((e) => e.hp > 0 && touches(g.p, e, reach))
        .sort((a, b) => sq(g.p, a) - sq(g.p, b))
      if (!targets.length) {
        w.cd = 0.055
        continue
      }
      if (!state) {
        state = {
          seal: 0,
          trigger: 0,
          healing: 0,
          reward: 0,
          hits: 0,
          shield: 0,
          guarding: false,
          charge: 0,
          last: 0,
        }
        this.clocks.set(w, state)
      }
      const damage =
        base.damage *
        (1 + 0.1 * power) *
        g.journey.multiplier *
        (ult ? 1 + 0.1 * res : 1) *
        (upper >= MOUNTAIN ? 1 + 0.18 * extra : 1)
      const count = base.count + extra
      const cd = base.cd * (1 - 0.05 * haste) * g.bonus.haste
      const near = targets[0]
      const mark = lower === SKY || upper === SKY ? (targets.find((e) => e.rank > 0) ?? near) : near
      if (w === g.main) {
        g.attackElapsed = 0
        g.attackAngle = angle(g.p, mark)
      }
      this.cast({ upper, lower, ult, pure, power: damage, count, cd, reach, range, mark, state }, targets)
      w.cd = cd
    }
    this.missiles = this.missiles.filter((m) => this.moveShot(m, dt))
  }
}
