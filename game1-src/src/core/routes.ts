import { palaces, type Palace } from './bagua'
import {
  branchTarget,
  branchLesson,
  branchLabels,
  branches,
  colors,
  elements,
  pillars,
  type BranchRule,
} from './baziEngine'
import type { Game } from './game'
import type { Point } from './model'
export const maps = [
  {
    name: '雨夜十字路口',
    quest: '逆转五行',
    flavor: '在受克的阵眼发动天克地冲，逆转压制。',
    color: '#6ddafc',
    width: 815,
    height: 605,
  },
  {
    name: '雾港栈桥',
    quest: '引潮点灯',
    flavor: '找到日主所生的五行，守住港灯，驱散海雾。',
    color: '#6bf9cd',
    width: 919,
    height: 571,
  },
  {
    name: '赤霞古城',
    quest: '镇守城门',
    flavor: '用日主所克的五行作阵眼，击退城门守将。',
    color: '#ff9f64',
    width: 740,
    height: 640,
  },
]
type Bond = 'parent' | 'child' | 'rival' | 'target' | 'same'
type Action = Bond | BranchRule
const routes: Action[][] = [
  ['parent', 'rival', 'clash', 'harm', 'punish', 'union'],
  ['parent', 'child', 'harm', 'union', 'punish', 'clash'],
  ['parent', 'target', 'punish', 'clash', 'harm', 'union'],
]
export const directions = ['东方', '南方', '中央', '西方', '北方']
const branchDirs = [
  '北',
  '北偏东',
  '东偏北',
  '东',
  '东偏南',
  '南偏东',
  '南',
  '南偏西',
  '西偏南',
  '西',
  '西偏北',
  '北偏西',
]
const meanings: Record<Bond, [string, string]> = {
  parent: ['生我', '恢复 20% 生命，威力提升 25% 持续 35 秒'],
  rival: ['克我', '受克 10 秒，威力降低 25%。在阵内爆发可解'],
  target: ['我克', '冲击周围妖魔，重置爆发冷却'],
  child: ['我生', '移速增加 20%，持续 25 秒'],
  same: ['同我', '同气相助，获得一层免伤护盾'],
}
const names: Record<BranchRule, [string, string, string]> = {
  clash: ['冲', '靠近后按空格破阵', '爆发击碎冲印，释放冲击波'],
  punish: ['刑', '入阵后快速撤离', '刑环收拢前退出，逾时受击'],
  harm: ['害', '在阵内击杀 4 只怪', '阵中拾取范围减半，击杀可消除'],
  union: ['合', '在阵内停留 2 秒', '两支相合，获得免伤护盾'],
}
export interface Shrine extends Point {
  palace?: Palace
  kind: Action
  symbol: string
  dir: string
  relation: string
  law: string
  effect: string
  color: string
  radius: number
}
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export function fields(index: number, mapId: number): Shrine[] {
  const el = pillars[index].stem.el,
    map = maps[mapId]
  return palaces.map((palace) => {
    const k = palace.el,
      symbol = elements[k]
    const kind = (['same', 'child', 'target', 'rival', 'parent'] as const)[(k - el + 5) % 5]
    const [relation, effect] = meanings[kind]
    const law =
      kind === 'parent'
        ? symbol + '生' + elements[el]
        : kind === 'child'
          ? elements[el] + '生' + symbol
          : kind === 'target'
            ? elements[el] + '克' + symbol
            : kind === 'rival'
              ? symbol + '克' + elements[el]
              : '同属' + symbol + '行'
    return {
      palace,
      kind,
      symbol,
      dir: palace.dir,
      relation,
      law,
      effect,
      color: colors[k],
      radius: 88,
      x: palace.x * map.width,
      y: palace.y * map.height,
    }
  })
}
function gate(index: number, kind: BranchRule): Shrine {
  const i = branchTarget(index % 12, kind),
    a = (i * Math.PI) / 6
  return {
    x: Math.round(Math.sin(a) * 1220),
    y: -Math.round(Math.cos(a) * 907),
    kind,
    symbol: branches[i].name,
    dir: branchDirs[i],
    relation: branchLabels[kind],
    law: branchLesson(index % 12, kind),
    effect: names[kind][2],
    radius: 115,
    color: { harm: '#d884ff', clash: '#ff986e', punish: '#ff4872', union: '#57efbf' }[kind],
  }
}
export const isGate = (s: Shrine): s is Shrine & { kind: BranchRule } => s.kind in names
export function itinerary(index: number, mapId: number, points = fields(index, mapId)) {
  return routes[mapId].map((kind) => points.find((s) => s.kind === kind) ?? gate(index, kind as BranchRule))
}
export const distanceUnits = (a: Point, b: Point) => Math.round(dist(a, b) / 10)
export class Journey {
  readonly points: Shrine[]
  readonly steps: Shrine[]
  done = 0
  readonly seals = new Set<number>()
  beacon?: Shrine
  get tracking() {
    return this.beacon ?? this.target
  }
  private lastStep = -1
  private recharge = new Map<Shrine, number>()
  private occupied?: Shrine
  private gateKills = 0
  private startKills = 0
  private sentry?: ReturnType<Game['ai']['spawn']>
  inside = false
  armed = false
  charge = 0
  boost = 0
  drain = 0
  wind = 0
  caption = ''
  note = ''
  tint = '#ffffff'
  show = 0
  constructor(private g: Game) {
    this.points = fields(g.p.index, g.mapId)
    this.steps = itinerary(g.p.index, g.mapId, this.points)
  }
  get target(): Shrine | undefined {
    return this.steps[this.done]
  }
  get hindered() {
    return this.inside && this.target?.kind === 'harm' && !this.g.arena
  }
  get multiplier() {
    return (this.boost > 0 ? 1.25 : 1) * (this.drain > 0 ? 0.75 : 1)
  }
  get hint() {
    if (this.beacon) return '寻卦 · ' + this.beacon.palace!.verse
    const s = this.target
    if (!s) return '六处阵眼已解'
    switch (s.kind) {
      case 'parent':
        return '前往' + s.dir + s.symbol + '位，获取生助'
      case 'rival':
        return '在' + s.dir + s.symbol + '位施放爆发'
      case 'child':
        return '守住港灯 ' + Math.min(5, this.charge).toFixed(1) + ' / 5 秒'
      case 'target':
        return this.sentry ? '击败赤鬼守将' : '进入阵眼，引出守将'
      case 'harm':
        return '在阵内击杀 ' + this.gateKills + ' / 4'
      case 'union':
        return '停留 ' + this.charge.toFixed(1) + ' / 2 秒'
      case 'punish':
        return this.armed
          ? '立即撤出！ ' + Math.max(0, 2 - this.charge).toFixed(1) + ' 秒'
          : names.punish[1]
      case 'clash':
        return this.inside ? '按空格或右键击碎冲印' : '靠近冲印，施放爆发'
      default:
        return s.effect
    }
  }
  get status() {
    return [
      this.boost > 0 ? '生助 ' + Math.ceil(this.boost) + '秒' : '',
      this.drain > 0 ? '受克 ' + Math.ceil(this.drain) + '秒' : '',
      this.wind > 0 ? '疾行 ' + Math.ceil(this.wind) + '秒' : '',
      this.hindered ? '相害 · 拾取减半' : '',
    ]
      .filter(Boolean)
      .join('　')
  }
  cooldown(s: Shrine) {
    return Math.max(0, (this.recharge.get(s) ?? 0) - this.g.time)
  }
  announce(title: string, note: string, color: string) {
    this.caption = title
    this.note = note
    this.tint = color
    this.show = 3.6
  }
  private sparkle(s: Shrine, hostile = false) {
    const g = this.g,
      c = hostile ? '#ff446b' : s.color
    g.ring(s, c, hostile ? 140 : 205, 0.68)
    g.particles(g.p, c, 40)
    g.sfx.play(hostile ? 'hurt' : 'level')
    if (hostile) g.shake(4)
  }
  private finish(s: Shrine, detail: string, explanation = s.effect) {
    const g = this.g
    this.done++
    this.lastStep = g.time
    if (this.done === 1 && this.steps[1].kind === 'rival') this.recharge.delete(this.steps[1])
    this.charge = 0
    this.inside = this.armed = false
    this.sparkle(s)
    const chest = this.done === 3 || this.done === this.steps.length
    if (chest) g.drop('spirit_chest', { x: s.x * 0.92, y: s.y * 0.92 })
    if (this.done === this.steps.length) {
      g.p.maxHp += 20
      g.heal(20)
      g.guard = true
    }
    g.xp += Math.ceil(g.need * 0.33)
    this.announce(
      (s.palace?.lines ? s.palace.verse + ' · ' : '') + s.law + '  ·  ' + detail,
      this.done === this.steps.length
        ? '全图完成 · 生命上限 +20，灵匣已掉落'
        : explanation + (chest ? ' · 灵匣已掉落' : ''),
      s.color,
    )
  }
  private enter(s: Shrine) {
    const g = this.g
    const palace = s.palace!
    if (palace.lines) {
      const before = this.seals.size
      this.seals.add(palace.num)
      if (before !== 8 && this.seals.size === 8) {
        g.drop('spirit_chest', { x: s.x * 0.9, y: s.y * 0.9 })
        g.p.maxHp += 15
        g.heal(15)
        g.message('八卦集齐 · 生命上限 +15，灵匣已掉落')
      }
    }
    const nearby = g.enemies.filter((e) => e.hp > 0 && dist(e, s) < 445)
    if (palace.name === '坤') g.guard = true
    if (palace.name === '乾') g.burstCd = 0
    if (palace.name === '中') g.p.invuln = Math.max(g.p.invuln, 1)
    for (const e of nearby) {
      switch (palace.name) {
        case '震':
          g.arsenal.line({ x: e.x - 55, y: e.y - 300 }, e, s.color, 'bolt')
          g.hit(e, 65 + g.level * 4, g.p.index)
          break
        case '离':
          e.burn = 3
          e.burnSource = g.p.index
          g.hit(e, 80 + g.level * 5, g.p.index)
          break
        case '艮':
          e.stun = Math.max(e.stun, e.rank ? 0.65 : 2.5)
          break
        case '兑':
          if (e.shield) e.shield = Math.max(1, e.shield * 0.5)
          g.hit(e, 44 + g.level, g.p.index, 75, 2)
          break
        case '巽':
          g.knock(e, s, 900)
          break
        case '坎':
          e.slow = 6
          break
      }
    }
    g.ring(s, s.color, 425, 0.6)
    this.recharge.set(s, g.time + 70)
    switch (s.kind) {
      case 'parent':
        this.boost = 35
        g.heal(g.p.maxHp * 0.2)
        break
      case 'rival':
        this.drain = 10
        break
      case 'same':
        g.guard = true
        break
      case 'child':
        this.wind = 25
        break
      case 'target':
        g.burstCd = 0
        g.ring(s, s.color, 270)
        for (const e of g.enemies) if (dist(e, s) < 270) g.hit(e, 65 + g.level * 5, g.p.index, 460)
        break
    }
    if (s === this.target && s.kind === 'parent') {
      this.finish(s, '日主得生', palace.skill + '　' + s.effect)
      return
    }
    this.sparkle(s, s.kind === 'rival')
    this.announce(
      s.dir + ' · ' + palace.verse + ' · ' + s.law,
      palace.skill + '　' + s.effect,
      s.kind === 'rival' ? '#ff6280' : s.color,
    )
  }
  onBurst() {
    const s = this.target
    if (this.g.arena) return
    const rival = this.points.find((p) => p.kind === 'rival' && dist(this.g.p, p) <= p.radius)
    if (rival) {
      this.drain = 0
      if (s === rival) {
        this.finish(s, '逆转压制', s.law + ' · 已解除受克')
        return
      }
    }
    if (s?.kind === 'clash' && dist(this.g.p, s) <= s.radius + 30) {
      this.g.sfx.play('break')
      this.g.white = 0.16
      this.finish(s, '冲印破碎')
    }
  }
  update(dt: number) {
    const g = this.g,
      p = g.p
    this.boost -= dt
    this.wind -= dt
    this.drain -= dt
    this.show -= dt
    if (g.arena) return
    const current = this.points.find((s) => dist(p, s) <= s.radius)
    if (this.beacon && current === this.beacon) this.beacon = undefined
    if (current !== this.occupied) {
      this.occupied = current
      if (current && !this.cooldown(current)) this.enter(current)
    }
    const s = this.target
    if (!s || g.time - this.lastStep < 0.3) return
    const near = dist(p, s) <= s.radius
    if (s.kind === 'target' && this.sentry && this.sentry.hp <= 0) {
      this.finish(s, '守将伏诛', '用日主克制阵眼，城门已守住')
      return
    }
    if (s.kind === 'punish' && this.armed) {
      this.charge += dt
      if (!near) {
        this.finish(s, '避开刑环', '识别刑支，成功脱身')
        return
      }
      if (this.charge >= 2) {
        g.hurt(9, s, 0)
        this.charge = 0
        this.sparkle(s, true)
        this.announce(s.law + ' · 刑环收拢', '向圈外移动，脱离刑环', s.color)
      }
    }
    if (!near) {
      this.inside = false
      if (s.kind === 'union' || s.kind === 'child') this.charge = 0
      return
    }
    if (!this.inside) {
      this.inside = true
      this.startKills = g.kills
      if (isGate(s)) {
        this.armed = true
        this.sparkle(s, s.kind !== 'union')
        this.announce(s.law, s.effect, s.color)
        if (s.kind === 'clash') {
          const a = Math.atan2(p.y - s.y, p.x - s.x)
          p.kx = Math.cos(a) * 105
          p.ky = Math.sin(a) * 105
        }
      }
      if (s.kind === 'target' && !this.sentry) {
        this.sentry = g.ai.spawn('oni', s.x - Math.sign(s.x || 1) * 154, s.y)
        this.sentry.quest = true
        this.sentry.hp = this.sentry.maxHp = Math.ceil(this.sentry.maxHp * 4)
        g.message('赤鬼守将 · ' + s.law)
      }
    }
    if (s.kind === 'harm') {
      this.gateKills += Math.max(0, g.kills - this.startKills)
      this.startKills = g.kills
      if (this.gateKills >= 4) {
        this.finish(s, '净化害印', '已恢复拾取范围')
      }
    }
    if (s.kind === 'union' || s.kind === 'child') {
      this.charge += dt
      if (this.charge >= (s.kind === 'union' ? 2 : 5)) {
        if (s.kind === 'union') g.guard = true
        this.finish(s, s.kind === 'union' ? '六合护体' : '港灯重燃')
      }
    }
  }
}
