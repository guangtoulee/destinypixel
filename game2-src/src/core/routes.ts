import { gua, type Gua } from './gua'
import type { Game } from './game'
import type { Point } from './model'

export const maps = [
  {
    name: '碧溪竹渡',
    quest: '寻八方',
    flavor: '踏入八处阵眼，收齐八卦。',
    width: 1110,
    height: 1110,
    order: [5, 6, 3, 4, 2, 7, 1, 0],
  },
  {
    name: '寒江雪汀',
    quest: '守寒灯',
    flavor: '在每处阵眼内停留 1.5 秒点灯。',
    width: 1280,
    height: 1280,
    order: [2, 1, 0, 5, 6, 3, 4, 7],
  },
  {
    name: '丹霞古道',
    quest: '破八阵',
    flavor: '在每处阵眼中使用爆发破阵。',
    width: 1210,
    height: 1210,
    order: [3, 2, 1, 5, 0, 7, 4, 6],
  },
]
// A region holds one complete Later Heaven dial. Cell coordinates never wrap,
// so enemies, projectiles and loot need no special seam handling.
export const regionSize = 5400
const shrineRadius = 106
const headings = ['正东', '东南', '正南', '西南', '正西', '西北', '正北', '东北']
type Region = { seals: Set<number>; until: number[] }
export type Shrine = Gua & { radius: number }
export function distanceUnits(a: Point, b: Point) {
  return Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 10)
}
export class Journey {
  points: Shrine[] = []
  private visits = new Map<string, Region>()
  private region!: Region
  private column = 0
  private row = 0
  regionName = '中境'
  get seals() {
    return this.region.seals
  }
  private selected?: number
  private last?: number
  earth = 0
  private nextEarth = 0
  private concealed = false
  private lastHeading = new WeakMap<Point, number>()
  get hidden() {
    return this.concealed
  }
  set hidden(v: boolean) {
    this.concealed = v
    this.g.trace?.('navigation', { hidden: v })
  }
  // 当前位置与固定卦位都以本境中心为参照，不等同于前往目标的转向。
  get position() {
    const shrine = this.inside
    if (shrine) return shrine.name + '阵内'
    const dx = this.g.p.x - this.column * regionSize,
      dy = this.g.p.y - this.row * regionSize
    if (dx * dx + dy * dy < shrineRadius ** 2) return '境中心'
    return '中心' + headings[(Math.round((Math.atan2(dy, dx) * 4) / Math.PI) + 8) % 8] + '侧'
  }
  get center(): Point {
    return { x: this.column * regionSize, y: this.row * regionSize }
  }
  boost = 0
  wind = 0
  charge = 0
  show = 0
  caption = ''
  constructor(private g: Game) {
    this.enter(0, 0)
    // Begin with the opposite trigram. A route only guides movement, never a weapon recipe.
    this.selected = 7 - g.p.index
  }
  private enter(column: number, row: number) {
    this.column = column
    this.row = row
    const key = column + ',' + row
    this.regionName =
      (column ? (column > 0 ? '东' : '西') + Math.abs(column) : '') +
        (row ? (row > 0 ? '南' : '北') + Math.abs(row) : '') || '中境'
    let region = this.visits.get(key)
    if (!region) {
      region = { seals: new Set(), until: Array(8).fill(0) }
      this.visits.set(key, region)
    }
    this.region = region
    this.charge = 0
    this.last = undefined
    const m = maps[this.g.mapId]
    this.points = gua.map((s) => ({
      ...s,
      x: column * regionSize + s.x * m.width,
      y: row * regionSize + s.y * m.height,
      radius: shrineRadius,
    }))
  }
  private checkRegion() {
    const p = this.g.p
    // Switch only in the empty belt between adjacent dials. A margin avoids
    // toggling at the boundary due to recoil. A tracked index follows the dial.
    const next = (v: number, i: number) =>
      Math.abs(v - i * regionSize) > regionSize / 2 + 128 ? Math.round(v / regionSize) : i
    const x = next(p.x, this.column),
      y = next(p.y, this.row)
    if (x !== this.column || y !== this.row) {
      this.enter(x, y)
      this.caption = '行至' + this.regionName + ' · 本境点亮 ' + this.seals.size + ' / 8'
      this.show = 2.5
    }
  }
  direction(s: Point) {
    const dx = s.x - this.g.p.x,
      dy = s.y - this.g.p.y
    if (dx * dx + dy * dy <= shrineRadius ** 2) return '阵内'
    const bearing = (Math.atan2(dy, dx) * 4) / Math.PI
    const last = this.lastHeading.get(s)
    // 八方分界附近保留约四度回差，避免追踪文本来回跳。
    if (last !== undefined && Math.abs(((bearing - last + 12) % 8) - 4) < 0.59) return headings[last]
    const next = (Math.round(bearing) + 8) % 8
    this.lastHeading.set(s, next)
    return headings[next]
  }
  get multiplier() {
    return this.boost > 0 ? 1.3 : 1
  }
  get tracking() {
    const i = this.selected ?? maps[this.g.mapId].order.find((i) => !this.seals.has(i))
    return i === undefined ? undefined : this.points[i]
  }
  get suggestions() {
    const g = this.g,
      route = this.tracking
    // 优先保留手选目的地。低血量时推荐兑，其他情况比较开路与增伤。
    const order = [route?.index, g.p.hp < g.p.maxHp * 0.55 ? 1 : 3, 2, 5, 6, 4, 0, 7, 1, 3]
    const result: Shrine[] = []
    for (const i of order) {
      if (i === undefined) continue
      const s = this.points[i]
      if (result.includes(s) || (s !== route && this.cooldown(s) > 0)) continue
      result.push(s)
      if (result.length === 2) break
    }
    return result
  }
  track(i: number) {
    if (!this.points[i] || this.g.arena) return
    this.hidden = false
    this.selected = i
    this.g.trace?.('track', { index: i, region: this.regionName })
  }
  cooldown(s: Shrine) {
    return Math.max(0, this.region.until[s.index] - this.g.time)
  }
  get inside() {
    const p = this.g.p
    return this.points.find((s) => (p.x - s.x) ** 2 + (p.y - s.y) ** 2 <= s.radius ** 2)
  }
  get hint() {
    if (this.g.mapId === 1)
      return this.charge > 0 ? '守灯 ' + this.charge.toFixed(1) + ' / 1.5 秒' : '入阵停留 1.5 秒'
    if (this.g.mapId === 2)
      return this.g.burstCd > 0 ? '爆发还差 ' + Math.ceil(this.g.burstCd) + ' 秒' : '在阵内按爆发'
    return '踏入阵眼点亮卦位'
  }
  onBurst() {
    if (!this.g.arena) this.checkRegion()
    const s = this.inside
    if (s && this.g.mapId === 2 && !this.g.arena && !this.cooldown(s)) this.light(s)
  }
  update(dt: number) {
    if (this.earth > 0) {
      this.earth = Math.max(0, this.earth - dt)
      this.nextEarth -= dt
      if (this.nextEarth <= 0) {
        this.nextEarth += 1
        const hp = this.g.p.hp
        this.g.heal(2)
        if (hp < this.g.p.hp) this.g.text(this.g.p, '+' + Math.ceil(this.g.p.hp - hp), '#72efae')
      }
    }
    this.boost = Math.max(0, this.boost - dt)
    this.wind = Math.max(0, this.wind - dt)
    this.show = Math.max(0, this.show - dt)
    if (this.g.arena) return
    this.checkRegion()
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
    this.region.until[s.index] = g.time + 45
    this.seals.add(s.index)
    if (this.selected === s.index) this.selected = undefined
    this.charge = 0
    if (first) g.study.see(s.index)
    g.trace?.('shrine', { index: s.index, region: this.regionName, first, hidden: this.hidden })
    this.caption = s.dir + ' · ' + s.name + '为' + s.nature + ' · ' + (first ? s.verse : blessings[s.index])
    this.show = 3
    g.ring(s, s.color, 260)
    g.particles(s, s.color, 26)
    g.sfx.play('chest')
    if (s.index === 0) g.burstCd = 0
    if (s.index === 1) g.heal(g.p.maxHp * 0.3)
    if (s.index === 2) this.boost = 30
    if (s.index === 4) this.wind = 30
    if (s.index === 6) g.guard = true
    if (s.index === 7) {
      this.earth = 10
      this.nextEarth = 0.5
      for (const drop of g.drops) {
        if (drop.kind === 'xp' && (drop.x - s.x) ** 2 + (drop.y - s.y) ** 2 < 620 ** 2) drop.pull = true
      }
    }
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
    if (g.phase === 'fight') g.offerShrine(s.index, first)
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
  '吸附附近灵气，10 秒回 20 生命',
]
