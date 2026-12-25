import { BattleClock } from './clock'
import { combos, tenGod } from './relations'
import {
  pillars,
  tools,
  items,
  colors,
  counters,
  generates,
  activeTrines,
  slots,
  controls,
  counterLesson,
  elements,
  type Tool,
} from './baziEngine'
import { names, elites } from '../entities/bestiary'
import { Journey } from './routes'
import type { Player, Enemy, Point, World } from './model'
import type { Progress } from './save'
import type { Sfx } from '../audio/sfx'
import { Encounters } from '../entities/encounters'
import { Arsenal, type Weapon, type Effect } from '../weapons/arsenal'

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
  icon: string
  apply: () => void
}
export type Phase = 'fight' | 'pause' | 'level' | 'chest' | 'cutin' | 'won' | 'lost' | 'atlas'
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
  gear: Partial<Record<Tool, number>> = {}
  // Spatial order is independent of acquisition order. Never reassign the day pillar.
  readonly loadout: (Weapon | undefined)[] = Array(6).fill(undefined)
  get weapons() {
    return this.loadout.filter((w): w is Weapon => !!w)
  }
  // 只在挂载副武器时更新关系，避免每次碰撞遍历整张关系表。
  bonds: ReturnType<typeof combos> = []
  hasBond(kind: string) {
    return this.bonds.some((b) => b.kind === kind)
  }
  get nextSlot() {
    return this.loadout.findIndex((w) => !w)
  }
  journey: Journey
  perks: number[]
  ai: Encounters
  arsenal: Arsenal
  choices: Choice[] = []
  reward?: Choice
  private mini = 0
  private pressure = new WeakMap<Enemy, { last: number; combo: number }>()
  constructor(
    index: number,
    public save: Progress,
    public sfx: Sfx,
    public mapId = 0,
    public danger = false,
  ) {
    const hp = 120 + (index % 12 === 4 ? 20 : index % 12 === 10 ? 30 : 0)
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
    this.loadout[2] = { index, lv: 1, cd: 0, ult: false, slot: 2 }
    this.journey = new Journey(this)
    this.ai = new Encounters(this)
    this.arsenal = new Arsenal(this)
  }
  // 首领战超过一分钟，结界反噬同时放大双方伤害，防止低输出构筑陷入消耗战。
  get overload() {
    return this.arena ? Math.min(5, 1 + Math.max(0, this.time - 660) * 0.05) : 1
  }
  get need() {
    // Keep the first upgrade quick. Larger waves should not force a card pick every few seconds.
    const cost = 6 + this.level * 3 + 0.82 * this.level ** 2 + 1.25 * Math.max(0, this.level - 4) ** 2
    return Math.ceil(cost * (this.danger && this.level > 1 ? 1.3 : 1))
  }
  get hero() {
    return pillars[this.p.index]
  }
  get main() {
    return this.loadout[2]!
  }
  get domains() {
    return activeTrines(this.weapons.map((w) => w.index))
  }
  get domain() {
    return this.domains[0]
  }
  get links() {
    const a = this.hero.stem.el
    return this.weapons.filter((w) => {
      const b = pillars[w.index].stem.el
      return generates(a, b) || generates(b, a)
    }).length
  }
  get canEvolve() {
    return !this.main.ult && this.main.lv === 5 && !!this.gear[this.hero.tool]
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
    const armor = 2 * (this.gear.coins ?? 0) + (p.index % 12 === 1 ? 3 : p.index % 12 === 7 ? 4 : 0)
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
    v *=
      (this.gear.taser ? 2 : 1) *
      (this.p.index % 12 === 8 ? 1.4 : 1) *
      (e.rank === 2 ? 0.06 : e.rank === 1 ? 0.34 : 1)
    e.kx = Math.cos(a) * v
    e.ky = Math.sin(a) * v
  }
  hit(e: Enemy, base: number, index: number, force = 60, shred = 1, brk = false) {
    if (e.hp <= 0 || this.phase !== 'fight') return
    if (!brk && controls(pillars[index].stem.el, pillars[e.index].stem.el)) base *= 1.15
    const crit =
      Math.random() <
      0.07 + (index % 10 === 3 ? 0.16 : 0) + (index % 12 === 9 ? 0.15 : index % 12 === 5 ? 0.1 : 0)
    // 精英对短时密集命中产生韧性。重击、主动破防和清屏道具不衰减。
    if (e.rank && !brk && base < 420) {
      const q = this.pressure.get(e) ?? { last: this.time, combo: 0 }
      q.combo = Math.max(0, q.combo - 12 * (this.time - q.last)) + 1
      q.last = this.time
      this.pressure.set(e, q)
      base *= 0.28 + 0.72 / (1 + 0.18 * (q.combo - 1))
    }
    if (e.rank === 2) base *= this.overload
    const damage = Math.round(base * (brk ? 4 : crit ? 2 + (this.gear.coffee ?? 0) * 0.2 : 1))
    const color = colors[pillars[e.index].stem.el]
    if (e.shield > 0) {
      e.shield = Math.max(
        0,
        e.shield - damage * shred * (e.burn > 0 ? 1.2 : 1) * (this.hasBond('六破') ? 1.25 : 1),
      )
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
  }
  private kill(e: Enemy) {
    this.kills++
    e.flash = 0.06
    this.echoes.push(e)
    this.particles(e, colors[pillars[e.index].stem.el], e.rank ? 44 : 6)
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
    this.message(names[e.kind] + ' 已击破　·　本命真元 +3')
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
    this.journey.onBurst()
    let broken = false
    let match = ''
    for (const e of this.enemies) {
      if (e.hp <= 0 || dist(this.p, e) > 320 + e.r) continue
      const brk = !!(e.rank && e.shield > 0 && this.weapons.some((w) => counters(w.index, e.index)))
      if (brk) {
        const attacker = this.weapons.find((w) => counters(w.index, e.index))!
        match = counterLesson(attacker.index, e.index)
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
    } else this.message('时柱爆发 · 天克地冲')
  }
  private collect(dt: number) {
    const p = this.p,
      arr = this.drops
    for (let i = arr.length - 1; i >= 0; i--) {
      const d = arr[i],
        distance = dist(p, d)
      if (
        d.kind === 'xp' &&
        distance < (this.gear.compass_phone ? 200 : 100) * (this.journey.hindered ? 0.5 : 1)
      )
        d.pull = true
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
        this.message('四维强磁充电宝 · 全域吸附')
      }
      if (d.kind === 'soup') {
        this.heal(p.maxHp * 0.5)
        this.text(p, '+50%', '#67ffa3', 20)
        this.message('便利店热关东煮 · 恢复生命')
      }
      if (d.kind === 'rod') {
        this.white = 0.19
        this.shake(10)
        this.sfx.play('break')
        this.message('天台引雷针 · 天雷降临')
        for (const e of this.enemies)
          if (Math.abs(e.x - p.x) < this.w / 2 + 20 && Math.abs(e.y - p.y) < this.h / 2 + 20 && e.hp > 0) {
            this.arsenal.line({ x: e.x - 120, y: e.y - this.h }, e, '#9cf3ff', 'bolt')
            this.hit(e, e.rank ? 450 : e.maxHp * 2, p.index)
          }
        if (this.phase !== 'fight') return
      }
    }
  }
  private toolChoice(id: Tool): Choice {
    const lv = this.gear[id] ?? 0
    return {
      title: items[id][0],
      tag: (lv ? '工具 · 等级 ' + (lv + 1) : '新工具') + (id === this.hero.tool ? ' / 进化所需' : ''),
      icon: id,
      desc: items[id][1] + '　' + items[id][2],
      apply: () => {
        this.gear[id] = lv + 1
        if (id === 'coins') this.guardCd = 0
      },
    }
  }
  private weaponChoice(index: number): Choice {
    const w = this.weapons.find((a) => a.index === index),
      p = pillars[index]
    const tag = w
      ? (w === this.main ? '本命' : '副武器') + ' · 等级 ' + (w.lv + 1)
      : '新副武器 · ' + slots[this.nextSlot]
    const a = this.hero.stem.el,
      b = p.stem.el
    let info = w ? '威力、攻速提升' : tenGod(this.p.index, index)
    const predicted = w
      ? []
      : combos([...this.weapons.map((w) => w.index), index]).filter(
          (c) => !this.bonds.some((b) => c.label === b.label),
        )
    if (!w)
      info +=
        ' · ' +
        (predicted
          .slice(0, 2)
          .map((c) => c.label)
          .join('、') || '可组' + p.branch.trine.name)
    if (!w) {
      if (generates(a, b) || generates(b, a))
        info +=
          ' · ' + (generates(a, b) ? elements[a] + '生' + elements[b] : elements[b] + '生' + elements[a])
      if (this.nextSlot === 4) info += ' · 周期增威'
      if (this.nextSlot === 5) info += ' · 周期连发'
    }
    return {
      title: (w === this.main ? '' : p.name + ' · ') + p.weapon,
      tag,
      desc: info + '。' + p.stem.desc,
      icon: 'w' + index,
      apply: () => {
        if (w) w.lv++
        else if (this.nextSlot >= 0 && !this.weapons.some((x) => x.index === index)) {
          const slot = this.nextSlot
          this.loadout[slot] = { index, lv: 1, ult: false, cd: 0, slot }
          this.bonds = combos(this.weapons.map((w) => w.index))
        }
      },
    }
  }
  private newSide() {
    if (this.nextSlot < 0) return
    const branches = this.weapons.map((w) => pillars[w.index].branch.name)
    const pool = pillars.filter((p) => !branches.includes(p.branch.name))
    const preferred = pool.filter((p) =>
      this.weapons.some((w) => pillars[w.index].branch.trine === p.branch.trine),
    )
    return this.weaponChoice(pick(preferred.length && Math.random() < 0.75 ? preferred : pool).index)
  }
  private toolPool() {
    const n = Object.keys(this.gear).length
    return tools.filter((id) => (this.gear[id] ? this.gear[id]! < 5 : n < 4)).map((id) => this.toolChoice(id))
  }
  levelUp() {
    if (this.phase !== 'fight') return
    this.level++
    this.heal(8)
    this.sfx.play('level')
    const pool = this.toolPool(),
      side = this.newSide(),
      choices: Choice[] = []
    if (this.main.lv < 5) choices.push(this.weaponChoice(this.main.index))
    const key = pool.find((c) => c.icon === this.hero.tool)
    if (key && !this.gear[this.hero.tool]) choices.push(key)
    if (side) choices.push(side)
    const all = [
      ...pool,
      ...this.weapons.filter((w) => w !== this.main && w.lv < 5).map((w) => this.weaponChoice(w.index)),
    ]
    while (choices.length < 3 && all.length) {
      const [c] = all.splice(Math.floor(Math.random() * all.length), 1)
      if (!choices.some((b) => b.icon === c.icon)) choices.push(c)
    }
    const extras: Choice[] = [
      {
        title: '淬炼体魄',
        tag: '灵气',
        desc: '生命上限 +12，并恢复 12 点生命',
        icon: 'soup',
        apply: () => {
          this.p.maxHp += 12
          this.heal(12)
        },
      },
      {
        title: '万象归心',
        tag: '灵气',
        desc: '立即恢复 35% 生命',
        icon: 'magnet',
        apply: () => this.heal(this.p.maxHp * 0.35),
      },
      {
        title: '时柱回转',
        tag: '灵气',
        desc: '重置爆发冷却并获得 5 秒免伤',
        icon: 'rod',
        apply: () => {
          this.burstCd = 0
          this.p.invuln = 5
        },
      },
    ]
    this.choices = choices.concat(extras).slice(0, 3)
    this.setPhase('level')
  }
  private openChest() {
    const side = this.newSide(),
      pool = this.toolPool(),
      w = this.main
    if (this.canEvolve) {
      this.reward = {
        title: this.hero.ult,
        tag: '本命超武 · 进化',
        desc: this.hero.ultDesc,
        icon: 'w' + w.index,
        apply: () => {
          w.ult = true
          w.cd = 0
          this.ring(this.p, this.hero.color, 530)
          this.white = 0.22
        },
      }
    } else if (side && Math.random() < 0.4) this.reward = side
    else if (pool.length && Math.random() < 0.7)
      this.reward = pool.find((c) => c.icon === this.hero.tool && !this.gear[this.hero.tool]) ?? pick(pool)
    else {
      const n = Math.random() < 0.5 ? 2 : 3
      this.reward = {
        title: '灵气灌顶',
        tag: '连续提升 ' + n + ' 级',
        desc: '立即获得 ' + n + ' 次三选一改命机会',
        icon: 'spirit_chest',
        apply: () => {
          for (let i = 0; i < n; i++) {
            this.xp += this.need
            this.level++
          }
          this.level -= n
        },
      }
    }
    this.sfx.play('chest')
    this.setPhase('chest')
  }
  choose(i = 0) {
    if (this.phase !== 'level' && this.phase !== 'chest') return
    const c = this.phase === 'level' ? this.choices[i] : this.reward
    if (!c) return
    const before = this.domains
    c.apply()
    this.sfx.play('level')
    const unlocked = this.domains.find((t) => !before.includes(t))
    this.message(
      unlocked
        ? unlocked.name + ' · ' + elements[unlocked.el] + '之领域展开'
        : this.canEvolve
          ? '已满足进化条件 · 寻找四维灵匣'
          : c.title,
    )
    this.setPhase('fight')
    this.p.invuln = Math.max(this.p.invuln, 0.4)
  }
  debug(cmd: string) {
    if (this.phase !== 'fight') return
    switch (cmd) {
      case 'level':
        this.levelUp()
        break
      case 'max':
        this.main.lv = 5
        this.message('本命武器已升至五级')
        break
      case 'tool': {
        if (!this.gear[this.hero.tool] && Object.keys(this.gear).length === 4)
          delete this.gear[Object.keys(this.gear).pop() as Tool]
        this.gear[this.hero.tool] ??= 1
        this.message('已装备 ' + items[this.hero.tool][0])
        break
      }
      case 'mini': {
        const kind = elites[this.mini++ % elites.length]
        const p = this.p,
          dx = p.x > 0 ? -210 : 210
        const e = this.ai.spawn(kind, p.x + dx, p.y)
        e.index = (p.index + 6) % 60
        this.message(names[kind] + ' · 六冲可破防')
        break
      }
      case 'chest':
        this.drop('spirit_chest', this.p)
        break
      case 'route': {
        const point = this.journey.tracking
        if (point && !this.arena) {
          this.p.x = point.x
          this.p.y = point.y
          this.p.kx = this.p.ky = 0
          this.p.invuln = 1
          this.burstCd = 0
        } else this.message('当前没有可追踪的阵眼')
        break
      }
      case 'fill': {
        for (let i = 0; i < 5; i++) this.newSide()?.apply()
        this.message('六个技能槽已装备')
        break
      }
      case 'hydra':
      case 'baihu':
      case 'medusa':
      case 'taotie':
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
    const p = this.p,
      gear = this.gear
    this.shakePower *= Math.exp(-14 * dt)
    this.noticeTime -= dt
    this.red -= dt
    this.white -= dt
    this.breakTime -= dt
    this.burstCd = Math.max(0, this.burstCd - dt)
    if (gear.coins && (this.guardCd -= dt) <= 0) {
      this.guard = true
      this.guardCd = 14 - gear.coins * 1.6
    }
    p.invuln -= dt
    p.flash -= dt
    p.slow -= dt
    p.root -= dt
    const mag = Math.hypot(dir.x, dir.y),
      speed =
        (gear.coffee ? 275 : 220) *
        (this.journey.wind > 0 ? 1.2 : 1) *
        (p.slow > 0 ? 0.48 : 1) *
        (1 - 0.76 * p.stone)
    p.moving = mag > 0.01 && p.root <= 0
    if (p.moving) {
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
