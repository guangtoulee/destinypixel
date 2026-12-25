import { BattleClock } from './clock'
import { gua, counter, hex } from './gua'
import { names, elites } from '../entities/bestiary'
import { Journey, blessings } from './routes'
import type { Player, Enemy, Point, World } from './model'
import type { Progress } from './save'
import type { Sfx } from '../audio/sfx'
import { Encounters } from '../entities/encounters'
import { Arsenal, describe, upgrade, type Weapon, type Effect } from '../weapons/arsenal'

type DropKind = 'xp' | 'spirit_chest' | 'magnet' | 'rod' | 'soup'
interface Drop extends Point {
  kind: DropKind
  value: number
  pull: boolean
}
interface Mote extends Point {
  vx: number
  vy: number
  color: string
  life: number
  size: number
}
interface FloatText extends Point {
  value: string
  color: string
  size: number
  life: number
  ttl: number
}
export interface Choice {
  title: string
  tag: string
  desc: string
  upper?: number
  lower?: number
  detail: string
  note: string
  apply: () => void
}
export type Phase =
  | 'fight'
  | 'pause'
  | 'level'
  | 'chest'
  | 'cutin'
  | 'won'
  | 'lost'
  | 'atlas'
  | 'altar'
  | 'evolve'
export { names }
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)]
const bound = (v: number, b: number) => Math.max(-b, Math.min(b, v))
export const timer = (t: number) =>
  [Math.floor(t / 60), Math.floor(t % 60)].map((x) => String(x).padStart(2, '0')).join(':')

export class Game implements World {
  p: Player
  enemies: Enemy[] = []
  echoes: Enemy[] = []
  readonly clock = new BattleClock()
  time = 0
  w = 1280
  h = 720
  arena: World['arena'] = null
  phase: Phase = 'fight'
  elapsed = 0
  revision = 0
  level = 1
  xp = 0
  kills = 0
  earned = 0
  burstCd = 0
  guard = false
  guardCd = 0
  boss?: Enemy
  freeze = 0
  white = 0
  shakePower = 0
  red = 0
  breakTime = 0
  notice = ''
  noticeTime = 0
  effects: Effect[] = []
  motes: Mote[] = []
  floats: FloatText[] = []
  drops: Drop[] = []
  weapons: Weapon[] = []
  heading = -Math.PI / 2
  altar = 0
  evolved?: ReturnType<typeof hex>
  found = false
  journey: Journey
  perks: number[]
  ai: Encounters
  arsenal: Arsenal
  choices: Choice[] = []

  private mini = 0
  private pressure = new WeakMap<Enemy, { last: number; combo: number }>()
  constructor(
    index: number,
    public save: Progress,
    public sfx: Sfx,
    public mapId = 0,
    public danger = false,
  ) {
    const hp = 150 + (index === 6 || index === 7 ? 25 : 0)
    this.p = {
      index,
      hp,
      maxHp: hp,
      x: 0,
      y: 184,
      kx: 0,
      ky: 0,
      r: 15,
      moving: false,
      face: 1,
      invuln: 0,
      flash: 0,
      slow: 0,
      stone: 0,
      root: 0,
    }
    this.perks = save.get(index).slice()
    this.weapons.push({ index, lv: 1, cd: 0, ult: false, slot: 0 })
    this.journey = new Journey(this)
    this.ai = new Encounters(this)
    this.arsenal = new Arsenal(this)
  }
  // 首领战超过一分钟，结界反噬同时放大双方伤害，防止低输出构筑陷入消耗战。
  get overload() {
    return this.arena ? Math.min(5, 1 + Math.max(0, this.time - 660) * 0.05) : 1
  }
  get need() {
    const n = this.level
    return Math.ceil(
      (19 + 7 * n + 2 * n * n + 2.65 * Math.max(0, n - 4) ** 2) * (this.danger && n > 1 ? 1.3 : 1),
    )
  }
  get hero() {
    return gua[this.p.index]
  }
  get main() {
    return this.weapons[0]
  }
  setPhase(phase: Phase) {
    this.phase = phase
    this.elapsed = 0
    this.revision++
  }
  message(s: string) {
    this.notice = s
    this.noticeTime = 2.25
  }
  shake(power: number) {
    this.shakePower = Math.max(this.shakePower, power)
  }
  particles({ x, y }: Point, color: string, n: number) {
    for (let i = 0; i < n && this.motes.length < 550; i++) {
      const a = Math.random() * 6.283,
        v = 45 + Math.random() * 220
      this.motes.push({
        x,
        y: y - 10,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 60,
        color,
        size: 1.5 + Math.random() * 3,
        life: 0.15 + Math.random() * 0.25,
      })
    }
  }
  ring({ x, y }: Point, color: string, r: number, duration = 0.38) {
    this.effects.push({ kind: 'ring', x, y, color, r, life: duration, ttl: duration })
  }
  text(p: Point, value: string, color: string, size = 16, ttl = 0.62) {
    // Leave room for player damage, shield breaks and important hits during a mass kill.
    if (this.floats.length >= 38 && size === 14) return
    if (this.floats.length >= 56 && size === 23) return
    if (this.floats.length >= 64) this.floats.shift()
    this.floats.push({
      x: p.x + (Math.random() - 0.5) * 24,
      y: p.y - 26,
      value,
      color,
      size,
      life: ttl,
      ttl,
    })
  }
  cutin(boss: Enemy) {
    this.journey.show = 0
    this.breakTime = 0
    this.red = 0
    this.white = 0
    this.freeze = 0
    this.boss = boss
    this.setPhase('cutin')
    this.sfx.play('warning')
    this.noticeTime = 0
    this.p.invuln = 1.6
  }
  heal(n: number) {
    this.p.hp = Math.min(this.p.maxHp, this.p.hp + n)
  }
  hurt(damage: number, source: Point, force = 100) {
    const p = this.p
    if (this.phase !== 'fight' || p.invuln > 0 || p.hp <= 0) return
    if (this.guard) {
      this.guard = false
      p.invuln = 0.6
      this.ring(p, '#f3df86', 85)
      this.text(p, '护盾抵消', '#ffdf84')
      return
    }
    const armor = this.p.index === 7 ? 3 : 1
    const n = Math.max(1, Math.round(damage * (this.danger ? 1.2 : 1) * this.overload - armor))
    p.hp = Math.max(0, p.hp - n)
    p.invuln = 0.63
    p.flash = 0.06
    const a = Math.atan2(p.y - source.y, p.x - source.x)
    p.kx = Math.cos(a) * force
    p.ky = Math.sin(a) * force
    this.red = 0.3
    this.shake(5)
    this.particles(p, this.hero.color, 12)
    this.text(p, '−' + n, '#ff535b', 22)
    this.sfx.play('hurt')
    if (!p.hp) {
      this.setPhase('lost')
      this.sfx.play('lose')
    }
  }
  knock(e: Enemy, p: Point, v: number) {
    if (e.kind === 'minotaur') return
    if (e.kind === 'golem') v *= 0.25
    const a = Math.atan2(e.y - p.y, e.x - p.x)
    v *= (this.p.index === 6 ? 1.4 : 1) * (e.rank === 2 ? 0.06 : e.rank === 1 ? 0.34 : 1)
    e.kx = Math.cos(a) * v
    e.ky = Math.sin(a) * v
  }
  hit(e: Enemy, base: number, index: number, force = 60, shred = 1, brk = false, critChance = 0): boolean {
    if (e.hp <= 0 || this.phase !== 'fight') return false
    if (!brk && counter(index, e.index)) base *= 1.15
    const crit = Math.random() < 0.1 + critChance
    // 精英对短时密集命中产生韧性。重击、主动破防和清屏道具不衰减。
    if (e.rank && !brk && base < 420) {
      const q = this.pressure.get(e) ?? { last: this.time, combo: 0 }
      q.combo = Math.max(0, q.combo - 12 * (this.time - q.last)) + 1
      q.last = this.time
      this.pressure.set(e, q)
      base *= 0.28 + 0.72 / (1 + 0.18 * (q.combo - 1))
    }
    if (e.rank === 2) base *= this.overload
    const damage = Math.round(base * (brk ? 4 : crit ? 2 : 1))
    const color = gua[e.index].color
    if (e.shield > 0) {
      e.shield = Math.max(0, e.shield - damage * shred * (e.burn > 0 ? 1.2 : 1))
      if (!e.shield) {
        this.sfx.play('break')
        this.particles(e, '#a3edff', 25)
        e.stun = 1.4
        this.text(e, '破盾', '#b7fbff', 18)
      } else e.hp -= damage * 0.26
      if (!e.shield) e.hp -= damage
    } else e.hp -= damage
    if (force) this.knock(e, this.p, force)
    if (e.flash <= 0 || brk) {
      e.flash = 0.06
      this.particles(e, color, brk ? 42 : crit ? 8 : 3)
      this.sfx.play(crit ? 'crit' : 'hit')
      this.text(
        e,
        (brk ? '×4  ' : '') + Math.round(e.shield ? damage * 0.26 : damage),
        brk ? '#ff2048' : crit ? '#ffcc53' : e.shield ? '#8deaff' : '#f5f9ff',
        brk ? 42 : crit ? 23 : 14,
        brk ? 1 : 0.54,
      )
    }
    if (e.hp <= 0) this.kill(e)
    return crit
  }
  private kill(e: Enemy) {
    this.kills++
    e.flash = 0.06
    this.echoes.push(e)
    this.particles(e, gua[e.index].color, e.rank ? 44 : 6)
    if (!e.phantom) this.drop('xp', e, e.rank ? 8 : Math.random() < 0.12 ? 3 : 1)
    if (!e.rank) return
    const n = e.rank === 2 ? 15 : 3
    this.earned += n
    this.save.earn(n)
    if (e.rank === 2) {
      this.setPhase('won')
      this.sfx.play('win')
      return
    }
    this.drop('spirit_chest', e)
    const supplies = ['soup', 'magnet', 'rod'] as const
    supplies.forEach((kind, i) => {
      const angle = 2.094 * i
      this.drop(kind, {
        x: bound(e.x + Math.cos(angle) * 68, 1440),
        y: bound(e.y + Math.sin(angle) * 68, 1040),
      })
    })
    this.message(names[e.kind] + ' 已击破　·　真元 +3')
    this.shake(9)
    this.ring(e, '#ffc570', 145)
    this.sfx.play('chest')
  }
  drop(kind: DropKind, p: Point, value = 1) {
    // Merge crowded XP drops without losing value, even on long stationary runs.
    if (kind === 'xp' && this.drops.length > 180) {
      const radius = Math.min(96, 24 + (this.drops.length - 180) * 0.24)
      const cluster = this.drops.find(
        (o) => o.kind === 'xp' && !o.pull && Math.abs(o.x - p.x) < radius && Math.abs(o.y - p.y) < radius,
      )
      if (cluster) {
        cluster.value += value
        return
      }
    }
    this.drops.push({ kind, x: p.x, y: p.y, value, pull: false })
  }
  burst() {
    if (this.burstCd > 0 || this.phase !== 'fight') return
    this.burstCd = 6
    this.shake(9)
    this.ring(this.p, '#b8fbff', 320, 0.42)
    this.ring(this.p, this.hero.color, 295, 0.59)
    this.particles(this.p, this.hero.color, 50)
    this.sfx.play('burst')
    this.p.invuln = Math.max(this.p.invuln, 0.34)
    let broken = false
    let match = ''
    for (const e of this.enemies) {
      if (e.hp <= 0 || dist(this.p, e) > 320 + e.r) continue
      const brk = !!(e.rank && e.shield > 0 && this.weapons.some((w) => counter(w.index, e.index)))
      if (brk) {
        const attacker = this.weapons.find((w) => counter(w.index, e.index))!
        match = gua[attacker.index].name + '破' + gua[e.index].name
        e.stun = 3.2
        e.shield = 0
        broken = true
      }
      this.hit(e, 45 + this.level * 6, this.p.index, 850, 1, brk)
    }
    if (broken) {
      this.message(match + ' · 清盾并造成四倍伤害')
      this.white = 0.22
      this.freeze = 0.04
      this.breakTime = 1.25
      this.sfx.play('break')
      this.shake(14)
    } else this.message('八方爆发 · 震退近敌')
    if (this.phase === 'fight') this.journey.onBurst()
  }
  private collect(dt: number) {
    const p = this.p,
      arr = this.drops
    for (let i = arr.length - 1; i >= 0; i--) {
      const d = arr[i],
        distance = dist(p, d)
      if (d.kind === 'xp' && distance < 125) d.pull = true
      if (d.pull && distance > 18) {
        const step = Math.min(1, (dt * (650 + distance * 2)) / distance)
        d.x += (p.x - d.x) * step
        d.y += (p.y - d.y) * step
        continue
      }
      if (distance > (d.kind === 'xp' ? 20 : 36)) continue
      arr.splice(i, 1)
      if (d.kind === 'xp') {
        this.xp += d.value
        this.sfx.play('xp')
        continue
      }
      this.sfx.play('level')
      if (d.kind === 'spirit_chest') {
        this.openChest()
        return
      }
      if (d.kind === 'magnet') {
        for (const gem of arr) if (gem.kind === 'xp') gem.pull = true
        this.message('聚灵符 · 吸取所有灵气')
      }
      if (d.kind === 'soup') {
        this.heal(p.maxHp * 0.5)
        this.text(p, '+50%', '#67ffa3', 20)
        this.message('回春汤 · 恢复生命')
      }
      if (d.kind === 'rod') {
        this.white = 0.19
        this.shake(10)
        this.sfx.play('break')
        this.message('引雷符 · 天雷降临')
        for (const e of this.enemies)
          if (Math.abs(e.x - p.x) < this.w / 2 + 20 && Math.abs(e.y - p.y) < this.h / 2 + 20 && e.hp > 0) {
            this.arsenal.line({ x: e.x - 120, y: e.y - this.h }, e, '#9cf3ff', 'bolt')
            this.hit(e, e.rank ? 450 : e.maxHp * 2, p.index)
          }
        if (this.phase !== 'fight') return
      }
    }
  }
  private weaponChoice(index: number): Choice {
    const a = gua[index],
      w = this.weapons.find((w) => w.index === index),
      lv = (w?.lv ?? 0) + 1
    const pair = w?.lower === undefined ? undefined : hex(index, w.lower)
    return {
      upper: index,
      lower: w?.lower,
      title: a.weapon,
      tag: w
        ? '武器升级  ' + w.lv + ' → ' + lv + ' 级'
        : '新武器 · 第 ' + (this.weapons.length + 1) + ' 格',
      desc: a.desc,
      detail: upgrade(index, lv, w?.lv),
      note: pair
        ? '已配' + gua[pair.lower].tool + ' · ' + (lv === 5 ? '开匣合成' : '5 级可合成') + pair.name
        : '上卦 ' + a.name + ' · 可配任意辅助',
      apply: () => {
        if (w) w.lv = lv
        else this.weapons.push({ index, slot: this.weapons.length, lv: 1, ult: false, cd: 0 })
      },
    }
  }
  private toolChoice(w: Weapon, lower: number): Choice {
    const a = gua[w.index],
      b = gua[lower],
      pair = hex(w.index, lower)
    return {
      upper: w.index,
      lower,
      title: b.tool,
      tag: a.weapon + (w.lower === undefined ? ' · 新辅助' : ' · 替换' + gua[w.lower].tool),
      desc: b.mod,
      detail: a.weapon + ' ＋ ' + b.tool + ' → ' + pair.name,
      note: describe(w.index, lower),
      apply: () => {
        w.lower = lower
        this.message(a.weapon + ' 已装上' + b.tool + ' · ' + pair.name)
      },
    }
  }
  offerTool(lower: number) {
    const available = this.weapons.filter((w) => !w.ult && w.lower !== lower)
    if (!available.length) {
      this.message(gua[lower].name + '阵已点亮 · ' + blessings[lower])
      return
    }
    this.altar = lower
    this.choices = available.map((w) => this.toolChoice(w, lower))
    this.setPhase('altar')
  }
  private extras(): Choice[] {
    return [
      {
        title: '强身',
        tag: '修炼',
        desc: '生命上限增加 12 点',
        detail: '同时恢复 12 点生命',
        note: '本局有效',
        apply: () => {
          this.p.maxHp += 12
          this.heal(12)
        },
      },
      {
        title: '静心',
        tag: '疗伤',
        desc: '恢复最大生命的 35%',
        detail: '立即回复 ' + Math.round(this.p.maxHp * 0.35) + ' 点',
        note: '生命不会超过上限',
        apply: () => this.heal(this.p.maxHp * 0.35),
      },
      {
        title: '护体',
        tag: '防御',
        desc: '立刻获得 5 秒无敌',
        detail: '同时重置爆发冷却',
        note: '被包围时可脱身',
        apply: () => {
          this.burstCd = 0
          this.p.invuln = 5
        },
      },
    ]
  }
  levelUp() {
    if (this.phase !== 'fight') return
    this.level++
    this.heal(7)
    this.sfx.play('level')
    const list: Choice[] = []
    const canLevel = this.weapons.filter((w) => w.lv < 5)
    const empty = this.weapons.filter((w) => !w.ult && w.lower === undefined)
    const other = gua.filter((a) => !this.weapons.some((w) => w.index === a.index))
    if (canLevel.length) list.push(this.weaponChoice(canLevel[0].index))
    if (this.weapons.length < 4) list.push(this.weaponChoice(pick(other).index))
    if (empty.length) list.push(this.toolChoice(empty[0], pick(gua).index))
    const pool = canLevel.slice(1).map((w) => this.weaponChoice(w.index))
    if (this.weapons.length < 4)
      for (const a of other)
        if (!list.some((c) => c.upper === a.index)) pool.push(this.weaponChoice(a.index))
    while (list.length < 3 && pool.length)
      list.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
    this.choices = list.concat(this.extras()).slice(0, 3)
    this.setPhase('level')
  }
  get ready() {
    return this.weapons.filter((w) => !w.ult && w.lv === 5 && w.lower !== undefined)
  }
  private openChest() {
    this.sfx.play('chest')
    this.choices = this.ready.map((w) => {
      const lower = w.lower!,
        a = hex(w.index, lower)
      return {
        upper: w.index,
        lower,
        title: a.name,
        tag: '进化 · 第 ' + a.no + ' 卦',
        desc: describe(w.index, lower),
        detail: gua[w.index].weapon + ' ＋ ' + gua[lower].tool,
        note: a.meaning,
        apply: () => {
          w.ult = true
          w.cd = 0
          this.evolved = a
          this.found = this.save.record(a.no)
          this.p.invuln = 1.5
          this.ring(this.p, gua[w.index].color, 460)
          this.white = 0.16
          this.sfx.play('chest')
          this.setPhase('evolve')
        },
      }
    })
    if (!this.choices.length) {
      const w = this.weapons.find((w) => w.lv < 5)
      if (w) {
        const n = Math.min(5 - w.lv, 2)
        this.choices = [
          {
            upper: w.index,
            title: gua[w.index].weapon,
            tag: '灵匣奖励 · 升 ' + n + ' 级',
            desc: gua[w.index].desc,
            detail: upgrade(w.index, w.lv + n, w.lv),
            note: '当前 ' + w.lv + ' 级 → ' + (w.lv + n) + ' 级',
            apply: () => {
              w.lv += n
            },
          },
        ]
      } else {
        const empty = this.weapons.find((w) => w.lower === undefined)
        if (empty) this.choices = [this.toolChoice(empty, 7 - empty.index)]
        else this.choices = this.extras()
      }
    }
    this.setPhase('chest')
  }
  choose(i = 0) {
    if (this.phase === 'evolve') {
      this.setPhase('fight')
      return
    }
    if (!['level', 'chest', 'altar'].includes(this.phase)) return
    if (i === -1 && this.phase === 'altar') {
      this.setPhase('fight')
      return
    }
    const c = this.choices[i]
    if (!c) return
    this.setPhase('fight')
    c.apply()
    this.sfx.play('tap')
  }
  debug(cmd: string) {
    if (this.phase !== 'fight') return
    switch (cmd) {
      case 'level':
        this.levelUp()
        break
      case 'max':
        this.main.lv = 5
        this.message('主武器已到 5 级')
        break
      case 'tool':
        if (!this.main.ult) this.main.lower = this.journey.tracking?.index ?? this.main.index
        break
      case 'mini': {
        const e = this.ai.spawn(elites[this.mini++ % elites.length])
        e.index = 7 - this.p.index
        break
      }
      case 'chest':
        this.drop('spirit_chest', this.p)
        break
      case 'route': {
        const t = this.journey.tracking
        if (t && !this.arena) {
          this.p.x = t.x
          this.p.y = t.y
          this.p.kx = this.p.ky = 0
          this.p.invuln = 2
          this.burstCd = 0
        }
        break
      }
      case 'fill':
        for (const a of gua) {
          if (this.weapons.length === 4) break
          if (!this.weapons.some((w) => w.index === a.index)) this.weaponChoice(a.index).apply()
        }
        for (const w of this.weapons) {
          w.lv = 5
          w.lower ??= 7 - w.index
        }
        break
      case 'medusa':
      case 'taotie':
      case 'hydra':
      case 'baihu':
        this.time = 600
        this.ai.summon(cmd)
        break
    }
    this.revision++
  }
  update(dt: number, dir: Point) {
    this.elapsed += dt
    if (this.phase === 'cutin' && this.elapsed >= 2.85) this.setPhase('fight')
    if (this.phase !== 'fight') return
    if (this.freeze > 0) {
      this.freeze -= dt
      return
    }
    const before = this.time
    this.time += dt
    if (this.arena && before < 660 && this.time >= 660) this.message('结界过载 · 双方伤害持续提升')
    const p = this.p
    this.shakePower *= Math.exp(-14 * dt)
    this.noticeTime -= dt
    this.red -= dt
    this.white -= dt
    this.breakTime -= dt
    this.burstCd = Math.max(0, this.burstCd - dt)
    p.invuln -= dt
    p.flash -= dt
    p.slow -= dt
    p.root -= dt
    const mag = Math.hypot(dir.x, dir.y),
      speed = 235 * (this.journey.wind > 0 ? 1.2 : 1) * (p.slow > 0 ? 0.48 : 1) * (1 - 0.76 * p.stone)
    p.moving = mag > 0.01 && p.root <= 0
    if (p.moving) {
      this.heading = Math.atan2(dir.y, dir.x)
      if (this.save.golden && Math.random() < dt * 16) this.particles(p, '#cca539', 2)
      p.x += (dir.x / mag) * speed * dt
      p.y += (dir.y / mag) * speed * dt
      if (dir.x) p.face = Math.sign(dir.x)
    }
    p.x = bound(p.x + p.kx * dt, 1450)
    p.y = bound(p.y + p.ky * dt, 1050)
    p.kx *= Math.exp(-9 * dt)
    p.ky *= Math.exp(-9 * dt)
    this.echoes = this.echoes.filter((e) => {
      e.x += e.kx * dt * 0.35
      e.y += e.ky * dt * 0.35
      return (e.flash -= dt) > 0
    })
    for (const e of this.enemies) {
      e.flash -= dt
      if (e.burn > 0) {
        const remaining = e.burn
        e.burn = Math.max(0, e.burn - dt)
        if (Math.ceil(remaining * 2) > Math.ceil(e.burn * 2)) {
          this.hit(e, 3 + this.level * 0.35, e.burnSource ?? this.p.index, 0)
          if (this.phase !== 'fight') return
        }
      }
    }
    this.ai.update(dt)
    if (this.phase !== 'fight') return
    const a = this.arena
    if (a) {
      const d = dist(p, a)
      if (d > a.r - p.r) {
        p.x = a.x + ((p.x - a.x) * (a.r - p.r)) / d
        p.y = a.y + ((p.y - a.y) * (a.r - p.r)) / d
      }
    }
    this.journey.update(dt)
    if (this.phase !== 'fight') return
    this.arsenal.update(dt)
    if (this.phase !== 'fight') return
    this.enemies = this.enemies.filter((e) => e.hp > 0)
    this.collect(dt)
    if (this.phase === 'fight' && this.xp >= this.need) {
      this.xp -= this.need
      this.levelUp()
    }
    this.effects = this.effects.filter((f) => (f.life -= dt) > 0)
    this.floats = this.floats.filter((f) => {
      f.y -= 54 * dt
      return (f.life -= dt) > 0
    })
    this.motes = this.motes.filter((m) => {
      m.x += m.vx * dt
      m.y += m.vy * dt
      m.vy += 490 * dt
      return (m.life -= dt) > 0
    })
  }
}
