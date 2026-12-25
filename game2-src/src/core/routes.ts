import { gua, type Gua } from './gua'
import type { Game } from './game'
import type { Point } from './model'

export const maps = [
  {
    name: '碧溪竹渡',
    quest: '寻八方',
    flavor: '踏入八处阵眼，收齐八卦。',
    width: 755,
    height: 540,
    order: [5, 6, 3, 4, 2, 7, 1, 0],
  },
  {
    name: '寒江雪汀',
    quest: '守寒灯',
    flavor: '在每处阵眼内停留 1.5 秒点灯。',
    width: 860,
    height: 600,
    order: [2, 1, 0, 5, 6, 3, 4, 7],
  },
  {
    name: '丹霞古道',
    quest: '破八阵',
    flavor: '在每处阵眼中使用爆发破阵。',
    width: 795,
    height: 620,
    order: [3, 2, 1, 5, 0, 7, 4, 6],
  },
]
export type Shrine = Gua & { radius: number }
export function distanceUnits(a: Point, b: Point) {
  return Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 10)
}
export class Journey {
  points: Shrine[]
  seals = new Set<number>()
  private until = Array(8).fill(0) as number[]
  private selected?: number
  private last?: number
  boost = 0
  wind = 0
  charge = 0
  show = 0
  caption = ''
  constructor(private g: Game) {
    const m = maps[g.mapId]
    this.points = gua.map((p) => ({ ...p, x: p.x * m.width, y: p.y * m.height, radius: 98 }))
    // Start with a complementary lower trigram. The player can choose a different route at any time.
    this.selected = [7, 6, 5, 4, 3, 2, 1, 0][g.p.index]
  }
  get multiplier() {
    return this.boost > 0 ? 1.3 : 1
  }
  get tracking() {
    const i = this.selected ?? maps[this.g.mapId].order.find((i) => !this.seals.has(i))
    return i === undefined ? undefined : this.points[i]
  }
  track(i: number) {
    this.selected = i
  }
  cooldown(s: Shrine) {
    return Math.max(0, this.until[s.index] - this.g.time)
  }
  get inside() {
    const p = this.g.p
    return this.points.find((s) => (p.x - s.x) ** 2 + (p.y - s.y) ** 2 <= s.radius ** 2)
  }
  get hint() {
    if (this.g.mapId === 1)
      return this.charge > 0 ? '守灯 ' + this.charge.toFixed(1) + ' / 1.5 秒' : '入阵停留 1.5 秒'
    if (this.g.mapId === 2) return '在阵内按爆发'
    return '踏入阵眼取辅助'
  }
  onBurst() {
    const s = this.inside
    if (s && this.g.mapId === 2 && !this.g.arena && !this.cooldown(s)) this.light(s)
  }
  update(dt: number) {
    this.boost = Math.max(0, this.boost - dt)
    this.wind = Math.max(0, this.wind - dt)
    this.show = Math.max(0, this.show - dt)
    if (this.g.arena) return
    const s = this.inside
    if (!s || this.cooldown(s)) {
      this.charge = 0
      this.last = undefined
      return
    }
    if (this.last !== s.index) {
      this.last = s.index
      this.charge = 0
      if (this.g.mapId === 2) this.g.message('阵中按爆发，点亮' + s.name + '卦')
    }
    if (this.g.mapId === 2) return
    if (this.g.mapId === 1 && (this.charge += dt) < 1.5) return
    this.light(s)
  }
  private light(s: Shrine) {
    const g = this.g,
      first = !this.seals.has(s.index)
    this.until[s.index] = g.time + 45
    this.seals.add(s.index)
    if (this.selected === s.index) this.selected = undefined
    this.charge = 0
    this.caption = s.dir + ' · ' + s.name + '为' + s.nature + ' · ' + s.verse
    this.show = 3
    g.ring(s, s.color, 260)
    g.particles(s, s.color, 26)
    g.sfx.play('chest')
    if (s.index === 0) g.burstCd = 0
    if (s.index === 1) g.heal(g.p.maxHp * 0.3)
    if (s.index === 2) this.boost = 30
    if (s.index === 4) this.wind = 30
    if (s.index === 6 || s.index === 7) g.guard = true
    if (s.index === 5 || s.index === 3)
      for (const e of g.enemies) {
        if (e.hp <= 0 || Math.hypot(e.x - s.x, e.y - s.y) > 520) continue
        if (s.index === 5) e.stun = e.rank ? 0.5 : 2.5
        else g.hit(e, 100 + g.level * 8, 3, 130)
      }
    if (first && this.seals.size === 8) {
      g.p.maxHp += 20
      g.heal(40)
      g.drop('spirit_chest', g.p)
      g.message('八方集齐 · 生命上限 +20，获得灵匣')
    }
    if (first && this.seals.size === 4) g.drop('spirit_chest', g.p)
    if (g.phase === 'fight') g.offerTool(s.index)
  }
}
export const blessings = [
  '爆发立刻充满',
  '恢复三成生命',
  '30 秒伤害提高三成',
  '落雷轰击附近敌人',
  '30 秒移速提高两成',
  '冻结附近怪群',
  '格挡下一次伤害',
  '格挡下一次伤害',
]
