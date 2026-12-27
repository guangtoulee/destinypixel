import { decorativeRandom, options } from './settings'
import { Study } from './study'
import { testTrace } from './trace'
import { BattleClock } from './clock'
import { gua, baseLabel, counter, hex } from './gua'
import { names, elites } from '../entities/bestiary'
import { bonuses, supports, supportLimit, supportRanks, valueOfSupport, type Support } from './support'
import { pace } from '../entities/pressure'
import { Journey } from './routes'
import type { Player, Enemy, Point, World } from './model'
import type { Progress } from './save'
import type { Sfx } from '../audio/sfx'
import { Encounters } from '../entities/encounters'
import { Arsenal, describe, specialty, upgrade, type Weapon, type Effect } from '../weapons/arsenal'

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
  key?: string
  amount?: number
  at?: number
}
export interface Choice {
  title: string
  tag: string
  desc: string
  upper?: number
  lower?: number
  support?: number
  gain?: number
  locked?: boolean
  forms?: boolean
  detail: string
  note: string
  apply: () => void
}
export type Phase =
  'fight' | 'pause' | 'level' | 'chest' | 'cutin' | 'won' | 'lost' | 'atlas' | 'altar' | 'evolve'
export { names }
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const draw = <T>(items: T[]) => items.splice(Math.floor(Math.random() * items.length), 1)[0]
// 乾取坎成讼、艮取坎成蒙、坤取乾成泰。可在卦谱或选卡时改走任意一路。
export const defaultPaths = [5, 2, 5, 4, 3, 2, 5, 0] as const
export const timer = (t: number) =>
  [Math.floor(t / 60), Math.floor(t % 60)].map((x) => String(x).padStart(2, '0')).join(':')

export class Game implements World {
  p: Player
  enemies: Enemy[] = []
  echoes: Enemy[] = []
  readonly clock = new BattleClock()
  time = 0
  readonly options = options
  readonly trace = testTrace(() => this.time)
  readonly study: Study
  private paintRandom = decorativeRandom(97531)
  attackElapsed = 10
  attackAngle = 0
  burstElapsed = 10
  blockElapsed = 10
  headingFade = 0
  private nextSample = 0
  private lastNumbers = options.numbers
  private lastFx = options.fx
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
  targets: number[] = [...defaultPaths]
  priority?: number
  supports: Support[] = []
  bonus = bonuses([])
  nextLevel = 8
  get levelWait() {
    return Math.max(0, Math.ceil(this.nextLevel - this.time))
  }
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
    this.weapons.push({ index, lower: this.targets[index], lv: 1, cd: 0, ult: false, slot: 0 })
    this.trace?.('start', {
      hero: index,
      map: mapId,
      danger,
      growth: this.perks.join('/'),
      mode: this.options.fx,
    })
    this.study = new Study(this)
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
      (52 + 12 * n + 4 * n * n + 3.2 * Math.max(0, n - 4) ** 2) * (this.danger && n > 1 ? 1.3 : 1),
    )
  }
  get hero() {
    return gua[this.p.index]
  }
  get main() {
    return this.weapons[0]
  }
  setPhase(phase: Phase) {
    this.trace?.('phase', {
      phase,
      level: this.level,
      hp: this.p.hp,
      kills: this.kills,
      speed: this.clock.rate,
    })
    this.phase = phase
    this.elapsed = 0
    this.revision++
  }
  message(s: string) {
    this.notice = s
    this.noticeTime = 2.25
  }
  shake(power: number) {
    if (this.options.shake && !this.options.reduced) this.shakePower = Math.max(this.shakePower, power)
  }
  particles({ x, y }: Point, color: string, n: number) {
    const fx = this.options.reduced ? 'minimal' : this.options.fx
    const limit = fx === 'full' ? 550 : fx === 'clear' ? 220 : 70
    n = Math.ceil(n * (fx === 'full' ? 1 : fx === 'clear' ? 0.46 : 0.15))
    for (let i = 0; i < n && this.motes.length < limit; i++) {
      const a = this.paintRandom() * 6.283,
        v = 45 + this.paintRandom() * 220
      this.motes.push({
        x,
        y: y - 10,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 60,
        color,
        size: 1.5 + this.paintRandom() * 3,
        life: 0.15 + this.paintRandom() * 0.25,
      })
    }
  }
  ring({ x, y }: Point, color: string, r: number, duration = 0.38) {
    this.effects.push({ kind: 'ring', x, y, color, r, life: duration, ttl: duration })
  }
  text(p: Point, value: string, color: string, size = 16, ttl = 0.62) {
    const { numbers } = this.options
    const enemy = p as Enemy
    if (numbers === 'off') return
    let key: string | undefined
    let amount: number | undefined
    if (numbers === 'key') {
      const hero = p === this.p
      if (!hero && !enemy.rank) return
      if (!hero && size < 18) return
      if (/^[+−]?\d+$/.test(value)) {
        const prefix = hero ? value[0] : ''
        key = hero ? 'player' + prefix : 'heavy' + enemy.id
        amount = Number(value.replace(/^[+−]/, ''))
        const existing = this.floats.find((f) => f.key === key && this.time - (f.at ?? 0) < 0.25)
        if (existing) {
          existing.amount = (existing.amount ?? 0) + amount
          existing.value = prefix + existing.amount
          existing.life = ttl
          return
        }
      }
      const cap = this.w < this.h ? 6 : 10
      if (this.floats.length >= cap) {
        const discard = this.floats.findIndex((f) => !f.key?.startsWith('player') && f.size < 42)
        if (discard < 0 && !hero && size < 42) return
        this.floats.splice(Math.max(0, discard), 1)
      }
    } else {
      if (this.floats.length >= 38 && size === 14) return
      if (this.floats.length >= 56 && size === 23) return
      if (this.floats.length >= 64) this.floats.shift()
    }
    this.floats.push({
      key,
      amount,
      at: this.time,
      x: p.x + (this.paintRandom() - 0.5) * 24,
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
    const before = this.p.hp
    this.p.hp = Math.min(this.p.maxHp, this.p.hp + n)
    if (this.p.hp > before) this.trace?.('heal', { amount: this.p.hp - before })
  }
  hurt(damage: number, source: Point, force = 100) {
    const p = this.p
    if (this.phase !== 'fight' || p.invuln > 0 || p.hp <= 0) return
    if (this.guard) {
      this.guard = false
      this.blockElapsed = 0
      this.trace?.('guard')
      p.invuln = 0.6
      this.ring(p, '#f3df86', 85)
      this.text(p, '护盾抵消', '#ffdf84')
      return
    }
    const armor = (this.p.index === 7 ? 3 : 1) + this.bonus.armor
    const n = Math.max(1, Math.round(damage * (this.danger ? 1.2 : 1) * this.overload - armor))
    this.trace?.('hurt', {
      amount: Math.min(n, p.hp),
      source: (source as Enemy).kind ?? 'area',
      threats: this.ai.threatCount,
    })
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
    v *=
      (v > 0 ? this.bonus.force : 1) *
      (this.p.index === 6 ? 1.4 : 1) *
      (e.rank === 2 ? 0.06 : e.rank === 1 ? 0.34 : 1)
    e.kx = Math.cos(a) * v
    e.ky = Math.sin(a) * v
  }
  hit(e: Enemy, base: number, index: number, force = 60, shred = 1, brk = false, critChance = 0): boolean {
    if (e.hp <= 0 || this.phase !== 'fight') return false
    if (!brk && e.kind === 'golem' && this.ai.rockGuard(e)) return false
    if (!brk && counter(index, e.index)) base *= 1.15
    const crit = Math.random() < 0.1 + critChance + this.bonus.crit
    // 精英对短时密集命中产生韧性。重击、主动破防和清屏道具不衰减。
    if (e.rank && !brk && base < 420) {
      const q = this.pressure.get(e) ?? { last: this.time, combo: 0 }
      q.combo = Math.max(0, q.combo - 12 * (this.time - q.last)) + 1
      q.last = this.time
      this.pressure.set(e, q)
      base *= 0.28 + 0.72 / (1 + 0.18 * (q.combo - 1))
    }
    if (e.rank === 2) base *= this.overload
    const damage = Math.round(base * this.bonus.damage * (brk ? 4 : crit ? 2 : 1))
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
    this.trace?.('kill', { kind: e.kind, id: e.id, rank: e.rank })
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
        x: e.x + Math.cos(angle) * 68,
        y: e.y + Math.sin(angle) * 68,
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
  breaker(e: Enemy) {
    return e.rank && e.shield > 0 ? this.weapons.find((w) => counter(w.index, e.index)) : undefined
  }
  inBurst(e: Enemy) {
    return dist(this.p, e) <= 320 + e.r
  }
  shieldHint(e: Enemy) {
    if (!e.rank || e.hp <= 0 || e.shield <= 0) return ''
    const pair = gua[7 - e.index].name
    if (!this.breaker(e)) return '缺' + pair + '卦'
    if (!this.inBurst(e)) return '有' + pair + ' · 靠近'
    if (this.burstCd > 0) return '爆发 ' + Math.ceil(this.burstCd) + ' 秒'
    return pair + '破' + gua[e.index].name + ' · 爆发'
  }
  burst() {
    if (this.burstCd > 0 || this.phase !== 'fight') return
    this.burstElapsed = 0
    this.burstCd = this.bonus.burst
    this.shake(9)
    this.ring(this.p, '#b8fbff', 320, 0.42)
    this.ring(this.p, this.hero.color, 295, 0.59)
    this.particles(this.p, this.hero.color, 50)
    this.sfx.play('burst')
    this.p.invuln = Math.max(this.p.invuln, 0.34)
    let broken = false
    let match = ''
    for (const e of this.enemies) {
      if (e.hp <= 0 || !this.inBurst(e)) continue
      const attacker = this.breaker(e)
      const brk = !!attacker
      if (attacker) {
        this.trace?.('break', { upper: attacker.index, enemy: e.kind, shield: e.index })
        match = gua[attacker.index].name + '破' + gua[e.index].name
        e.stun = 3.2
        e.shield = 0
        broken = true
      }
      this.hit(e, 45 + this.level * 6, this.p.index, 850, 1, brk)
    }
    this.trace?.('burst', { broken })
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
      // 灵匣留在原地。只回收离开数个屏幕的普通掉落，吸附中的灵气保留。
      if (!d.pull && d.kind !== 'spirit_chest' && distance > Math.max(3200, this.w * 1.6, this.h * 1.6)) {
        arr.splice(i, 1)
        continue
      }
      if (d.kind === 'xp' && distance < 125 * this.bonus.magnet) d.pull = true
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
  // 选择卦谱中的格子时，改变尚未合成的路线，并保证下次选卡看得到该武器。
  plan(upper: number, lower: number) {
    const w = this.weapons.find((v) => v.index === upper)
    if (!gua[upper] || !gua[lower] || w?.ult) return false
    this.trace?.('recipe', { upper, lower })
    this.targets[upper] = lower
    if (w) w.lower = lower
    this.priority = upper
    this.revision++
    return true
  }
  retarget(card: number, lower: number) {
    const c = this.choices[card]
    if (c?.upper === undefined || !gua[lower] || this.weapons.some((w) => w.index === c.upper && w.ult))
      return
    this.trace?.('recipe', { upper: c.upper, lower })
    this.targets[c.upper] = lower
    const w = this.weapons.find((v) => v.index === c.upper)
    if (w) w.lower = lower
    this.choices[card] = this.weaponChoice(c.upper, c.gain)
    this.revision++
  }
  private forge(w: Weapon, animate = true) {
    if (w.ult || w.lv < 3) return
    const result = hex(w.index, w.lower)
    w.ult = true
    w.cd = 0
    if (!animate) return
    this.evolved = result
    this.study.forge(w.index, w.lower)
    this.found = this.save.record(result.no)
    this.p.invuln = Math.max(1.3, this.p.invuln)
    this.ring(this.p, gua[w.index].color, 410)
    this.white = 0.14
    this.sfx.play('chest')
    if (this.found) this.setPhase('evolve')
    else this.message(result.name + ' · 上' + gua[w.index].name + '下' + gua[w.lower].name + '，合成完成')
  }
  private weaponChoice(index: number, gain = 1): Choice {
    const a = gua[index],
      w = this.weapons.find((w) => w.index === index),
      before = w?.lv ?? 0,
      lv = Math.min(before + gain, 5),
      lower = this.targets[index],
      pair = hex(index, lower)
    const forms = lv >= 3 && !w?.ult
    return {
      upper: index,
      lower,
      gain,
      forms,
      locked: w?.ult,
      title: lv >= 3 ? pair.name : baseLabel(index),
      tag: (forms ? '将合成' : w ? '强化' : '新武器') + ' · ' + (w ? before + ' → ' : '') + lv + ' 级',
      desc: lv >= 3 ? describe(index, lower) : a.desc,
      detail: upgrade(index, lv, before || undefined, lower),
      note:
        lv >= 3
          ? specialty(index, lower) + ' · ' + pair.meaning
          : '3 级合成 ' + pair.name + ' · ' + specialty(index, lower),
      apply: () => {
        const item = w ?? { index, lower, lv, slot: this.weapons.length, cd: 0, ult: false }
        if (!w) {
          this.weapons.push(item)
          this.study.see(index)
        }
        item.lv = lv
        this.forge(item)
        if (this.priority === index) this.priority = undefined
      },
    }
  }
  private supportChoice(index: number, gain = 1): Choice {
    const a = supports[index],
      item = this.supports.find((s) => s.index === index)
    const prev = item?.lv ?? 0,
      lv = Math.min(supportRanks, prev + gain)
    return {
      support: index,
      title: a.name,
      tag: '天干辅助 · ' + (prev ? prev + ' → ' + lv + ' 级' : '新获 ' + lv + ' 级'),
      desc: a.desc,
      detail: a.stat + ' ' + (prev ? valueOfSupport(index, prev) + ' → ' : '') + valueOfSupport(index, lv),
      note: '全局生效 · 不占武器位',
      apply: () => {
        if (item) item.lv = lv
        else this.supports.push({ index, lv })
        const old = this.bonus
        this.bonus = bonuses(this.supports)
        const extra = this.bonus.health - old.health
        this.p.maxHp += extra
        if (extra) this.heal(extra)
        this.burstCd = Math.min(this.burstCd, this.bonus.burst)
        this.message(a.sign + ' · ' + a.name + '　' + a.stat + ' ' + valueOfSupport(index, lv))
      },
    }
  }
  private supportPool() {
    return supports.flatMap((_, index) => {
      const item = this.supports.find((s) => s.index === index)
      return (item ? item.lv < supportRanks : this.supports.length < supportLimit) ? [index] : []
    })
  }
  offerShrine(index: number, first: boolean) {
    // 大多阵眼只给即时祝福，减少战斗中断。每境两个里程碑提供独立的辅助三选一。
    const count = this.journey.seals.size
    if (!first || !(count === 2 || count === 6) || this.phase !== 'fight') return
    const pool = this.supportPool()
    this.choices = []
    while (this.choices.length < 3 && pool.length) this.choices.push(this.supportChoice(draw(pool)))
    this.choices = this.choices.concat(this.extras()).slice(0, 3)
    this.altar = index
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
  private rewards(chest: boolean) {
    const list: Choice[] = []
    const held = this.weapons.filter((w) => w.lv < 5).map((w) => w.index)
    const fresh = gua.filter((a) => !this.weapons.some((w) => w.index === a.index)).map((a) => a.index)
    const support = this.supportPool()
    const add = (pool: number[], preferred?: number) => {
      if (!pool.length) return
      const i = preferred !== undefined ? pool.indexOf(preferred) : -1
      const n = i < 0 ? draw(pool) : pool.splice(i, 1)[0]
      list.push(this.weaponChoice(n, chest ? 2 : 1))
    }
    // 每次给一个现有武器、一个新武器、一件辅助。灵匣优先让两把待练武器可选。
    const next = held.find((i) => !this.weapons.find((w) => w.index === i)?.ult)
    add(held, this.priority !== undefined && held.includes(this.priority) ? this.priority : next)
    if (chest && held.length && !fresh.includes(this.priority ?? -1)) add(held)
    else add(fresh, this.priority)
    if (support.length) list.push(this.supportChoice(draw(support), chest ? 2 : 1))
    while (list.length < 3 && (held.length || fresh.length)) add(held.length ? held : fresh)
    while (list.length < 3 && support.length) list.push(this.supportChoice(draw(support)))
    this.choices = list.concat(this.extras()).slice(0, 3)
  }
  levelUp() {
    if (this.phase !== 'fight') return
    this.level++
    this.nextLevel = this.time + 9
    this.heal(5)
    this.sfx.play('level')
    this.rewards(false)
    this.setPhase('level')
  }
  private openChest() {
    this.sfx.play('chest')
    this.rewards(true)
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
    this.trace?.('pick', { title: c.title, upper: c.upper ?? -1, lower: c.lower ?? -1 })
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
        this.forge(this.main)
        break
      case 'tool': {
        const pool = this.supportPool()
        if (pool.length) this.supportChoice(draw(pool)).apply()
        break
      }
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
        for (const a of gua)
          if (!this.weapons.some((w) => w.index === a.index)) this.weaponChoice(a.index).apply()
        for (const w of this.weapons) {
          w.lv = 5
          this.forge(w, false)
        }
        this.message('八件满级武器 · 试用合成不计入图鉴')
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
    if (this.lastNumbers !== this.options.numbers) {
      this.lastNumbers = this.options.numbers
      this.floats.length = 0
    }
    if (this.lastFx !== this.options.fx) {
      this.lastFx = this.options.fx
      this.motes.length = 0
    }
    this.elapsed += dt
    if (this.phase === 'cutin' && this.elapsed >= 2.85) this.setPhase('fight')
    if (this.phase !== 'fight') return
    if (this.freeze > 0) {
      this.freeze -= dt
      return
    }
    const before = this.time
    this.time += dt
    this.attackElapsed += dt
    this.burstElapsed += dt
    this.blockElapsed += dt
    if (this.trace && this.time >= this.nextSample) {
      const goal = this.journey.tracking
      this.trace('sample', {
        x: Math.round(this.p.x),
        y: Math.round(this.p.y),
        dir: this.heading,
        level: this.level,
        speed: this.clock.rate,
        target: goal?.index ?? -1,
        distance: goal ? Math.round(dist(this.p, goal) / 10) : -1,
        hp: this.p.hp,
        kills: this.kills,
        threats: this.ai.threatCount,
      })
      this.nextSample += 0.5
    }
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
      speed = pace(this)
    p.moving = mag > 0.01 && p.root <= 0
    this.headingFade = p.moving ? 1 : Math.max(0, this.headingFade - dt * 4)
    if (p.moving) {
      this.heading = Math.atan2(dir.y, dir.x)
      if (this.save.golden && this.paintRandom() < dt * 16) this.particles(p, '#cca539', 2)
      p.x += (dir.x / mag) * speed * dt
      p.y += (dir.y / mag) * speed * dt
      if (dir.x) p.face = Math.sign(dir.x)
    }
    p.x += p.kx * dt
    p.y += p.ky * dt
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
    if (this.phase === 'fight' && this.xp >= this.need && !this.levelWait) {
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
