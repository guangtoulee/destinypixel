import type { Enemy, Kind, Point, World } from '../core/model'
import { bossesByMap, names, tierOf, wavesByMap, type Boss } from './bestiary'

const TAU = Math.PI * 2
const rand = Math.random
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
const toward = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x)
const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y)
const offset = (p: Point, a: number, r: number): Point => ({
  x: p.x + Math.cos(a) * r,
  y: p.y + Math.sin(a) * r,
})
function pull(a: Point, b: Point, amount: number) {
  const factor = Math.min(1, amount / (distance(a, b) || 1))
  a.x += (b.x - a.x) * factor
  a.y += (b.y - a.y) * factor
}
function confine(p: Point, arena: World['arena'], r: number) {
  if (arena) {
    const excess = distance(p, arena) - arena.r + r
    if (excess > 0) pull(p, arena, excess)
  }
}

// 不捡灵气也会遇到后半程的强敌。等级提升额外加压，场上单位数始终有上限。
export function difficulty(level: number, time: number, danger = false) {
  const l = Math.max(0, level - 1),
    t = clamp(time / 600, 0, 1),
    surge = clamp((time - 135) / 465, 0, 1) * (0.45 + 0.55 * clamp((level - 8) / 15, 0, 1)),
    density = danger ? 1.3 : 1
  return {
    surge,
    density,
    rate: (12.5 + 1.13 * l + 25 * t + 24 * surge) * density,
    cap: Math.min(880, Math.round((224 + 16 * l + 305 * t) * density)),
    hp: (1.12 + 0.18 * l + 2.85 * t + 0.11 * l * t + 1.1 * t * t) * (1 + 3.18 * surge) * (danger ? 1.4 : 1),
  }
}

// Rank, collision radius, base health, movement speed, contact damage
const table: Record<Kind, [Enemy['rank'], number, number, number, number]> = {
  imp: [0, 13, 13, 70, 7],
  head: [0, 12, 11, 103, 7],
  wisp: [0, 12, 12, 98, 7],
  bat: [0, 12, 10, 91, 6],
  yaksha: [0, 17, 26, 79, 9],
  harpy: [0, 15, 20, 115, 8],
  kappa: [0, 18, 28, 86, 10],
  warden: [0, 18, 33, 75, 10],
  gargoyle: [0, 24, 46, 66, 11],
  golem: [0, 29, 67, 54, 15],
  oni: [0, 27, 56, 71, 14],
  wyrm: [0, 26, 48, 82, 12],
  gudiao: [1, 32, 1280, 135, 14],
  minotaur: [1, 43, 3400, 112, 16],
  siren: [1, 34, 5000, 128, 14],
  qiongqi: [1, 36, 5300, 154, 15],
  cerberus: [1, 39, 5600, 133, 15],
  thunder: [1, 37, 1730, 124, 14],
  spider: [1, 33, 1620, 131, 13],
  knight: [1, 40, 4200, 121, 17],
  manticore: [1, 40, 5400, 128, 16],
  hydra: [2, 55, 50500, 103, 18],
  baihu: [2, 55, 48000, 126, 18],
  medusa: [2, 55, 48000, 108, 17],
  taotie: [2, 55, 50000, 98, 19],
}
const milestones = [90, 210, 330, 450]
const mobsByMap: Kind[][][] = [
  [
    ['imp', 'head', 'bat', 'wisp'],
    ['yaksha', 'warden', 'harpy'],
    ['gargoyle', 'oni', 'golem'],
  ],
  [
    ['bat', 'wisp', 'head'],
    ['kappa', 'kappa', 'harpy'],
    ['wyrm', 'wyrm', 'gargoyle'],
  ],
  [
    ['wisp', 'imp', 'imp', 'bat'],
    ['warden', 'yaksha', 'warden'],
    ['oni', 'golem', 'golem'],
  ],
]
const choose = <T>(pool: T[]) => pool[Math.floor(rand() * pool.length)]

const patterns = {
  // Duration of tell / duration of attack / recovery / attack reach / activation distance
  // Regular enemies share a budget for telegraphed moves to keep the floor readable.
  dart: [0.8, 0.26, 4.5, 560, 550],
  stomp: [0.92, 0.32, 3.2, 108, 105],
  lunge: [0.8, 0.43, 3.5, 230, 201],
  spout: [0.88, 0.3, 3.8, 320, 310],
  thunder: [1.05, 0.45, 2.0, 68, 465],
  web: [1.02, 2.13, 1.45, 95, 415],
  trample: [0.95, 0.64, 2.0, 516, 418],
  needles: [0.97, 1.1, 1.8, 530, 490],
  breath: [1.18, 1.75, 1.33, 615, 562],
  mire: [1.25, 2.76, 1.12, 80, 590],
  rake: [1.17, 0.38, 1.35, 530, 504],
  hunt: [1.01, 0.61, 1.43, 526, 494],
  dive: [0.82, 0.48, 2.4, 510, 425],
  slam: [1.08, 0.36, 2.1, 244, 192],
  echo: [0.95, 1.65, 3.0, 610, 450],
  pounce: [0.65, 0.42, 1.9, 358, 300],
  embers: [0.86, 0.35, 1.9, 445, 405],
  gaze: [1.1, 2.36, 1.1, 715, 675],
  snakes: [0.72, 1.25, 1.6, 620, 620],
  vortex: [0.9, 3.65, 1.1, 610, 590],
  charge: [1.1, 0.64, 1.7, 626, 565],
} as const
type Attack = keyof typeof patterns
function pattern(kind: Kind, cycle: number): Attack {
  switch (kind) {
    case 'warden':
    case 'kappa':
      return 'dart'
    case 'golem':
      return 'stomp'
    case 'oni':
      return 'lunge'
    case 'wyrm':
      return 'spout'
    case 'thunder':
      return 'thunder'
    case 'spider':
      return 'web'
    case 'knight':
      return 'trample'
    case 'manticore':
      return 'needles'
    case 'hydra':
      return cycle % 2 ? 'mire' : 'breath'
    case 'baihu':
      return cycle % 2 ? 'rake' : 'hunt'
    case 'gudiao':
      return 'dive'
    case 'minotaur':
      return 'slam'
    case 'siren':
      return 'echo'
    case 'qiongqi':
      return 'pounce'
    case 'cerberus':
      return 'embers'
    case 'medusa':
      return cycle % 2 ? 'snakes' : 'gaze'
    default:
      return cycle % 2 ? 'charge' : 'vortex'
  }
}

type Cast = {
  move: Attack
  angle: number
  age: number
  hit: boolean
  fired: number
  marks: Point[]
}
type Mind = { cooldown: number; cycle: number; cast?: Cast }
type Shot = Point & {
  kind: 'snake' | 'crack' | 'ember' | 'tide' | 'needle' | 'shard'
  angle: number
  speed: number
  age: number
  last: Point
}

const rushWidth: Partial<Record<Attack, number>> = {
  dive: 32,
  charge: 55,
  pounce: 36,
  trample: 40,
  lunge: 27,
  hunt: 55,
}
const isRush = (m: Attack) => !!rushWidth[m]
// Heavy units can launch one delayed ground strike. Its destination is fixed at launch,
// so moving away works even when the attacker has already fallen.
const firstStrike = 18,
  impactRadius = 115,
  impactDelay = 1.18

// 阵前盾卫放出锁路斩。落点、角度和宽度均在预警开始时确定，允许从空隙穿过。
type Lane = Point & { angle: number; width: number }
const laneTell = 1.08,
  laneReach = 520
// The boss paintings share the same ground anchor. Keep the pull
// point and overlaid core at the mouth even when the sprite is mirrored.
const maw = (e: Enemy) => ({ x: e.x, y: e.y - 57 })
const size = (m: Attack) => rushWidth[m]!
const halfAngle = (m: Attack) =>
  m === 'gaze'
    ? 0.54
    : m === 'slam'
      ? 1.17
      : m === 'breath'
        ? 0.62
        : m === 'spout'
          ? 0.21
          : m === 'needles'
            ? 0.69
            : 0.77
const tint = (m: Attack) => {
  switch (m) {
    case 'mire':
    case 'breath':
      return '#cbfc40'
    case 'rake':
    case 'hunt':
      return '#fff38c'
    case 'web':
    case 'needles':
      return '#f390ff'
    case 'dart':
    case 'spout':
    case 'thunder':
      return '#78dfff'
    case 'stomp':
    case 'trample':
      return '#ff7456'
    case 'gaze':
    case 'snakes':
      return '#56ff97'
    case 'echo':
      return '#5be8ff'
    case 'vortex':
      return '#ff43bd'
    case 'charge':
    case 'slam':
      return '#ffa543'
    default:
      return '#ff304e'
  }
}

export class Encounters {
  private nextId = 1
  private elapsedEvents = 0
  private final = false
  private fresh = true
  private bank = 0
  private nextWave = 6
  private shots: Shot[] = []
  private minds = new WeakMap<Enemy, Mind>()
  private cells = new Map<number, Enemy[]>()
  private stride = 1
  private previous?: Point
  private velocity = { x: 0, y: 0 }
  private heading?: number
  private gazing = false
  private activeCasts = 0
  private lastLevel = 1
  private nextStrike = firstStrike
  private strike?: { marks: Point[]; age: number }
  private lanes?: { rays: Lane[]; age: number }
  private laneWaves = 0

  constructor(private g: World) {}

  // 根据过去约 0.2 秒的实际位移预判直行路线，传送、击退与停步不产生虚假提前量。
  private track(dt: number) {
    const { p } = this.g
    const v = this.velocity
    if (!this.previous) this.previous = { x: p.x, y: p.y }
    const dx = (p.x - this.previous.x) / dt,
      dy = (p.y - this.previous.y) / dt
    this.previous.x = p.x
    this.previous.y = p.y
    if (!p.moving || dx * dx + dy * dy > 500 * 500) v.x = v.y = 0
    else {
      const k = 1 - Math.exp(-6 * dt)
      v.x += (dx - v.x) * k
      v.y += (dy - v.y) * k
    }
    this.heading = v.x * v.x + v.y * v.y > 100 * 100 ? Math.atan2(v.y, v.x) : undefined
  }

  private entry(near: boolean, a = rand() * TAU, flank = false): Point {
    const { p, w, h, arena } = this.g
    if (arena) return offset(arena, toward(p, arena) + (rand() - 0.5) * 3.3, arena.r - 28)
    // 世界坐标不折返，以玩家当前视野而非初始地图边缘作为进场基准。
    const side = Math.min(w / 2 / Math.abs(Math.cos(a)), h / 2 / Math.abs(Math.sin(a)))
    const distance = near
      ? Math.min(side * 0.79, 210 + rand() * 130)
      : flank
        ? Math.max(250, Math.min(530, side - 35 - rand() * 50))
        : Math.min(side + 36, 790)
    return offset(p, a, distance)
  }

  spawn(kind: Kind, x?: number, y?: number): Enemy {
    const g = this.g
    const [rank, r, base, speed] = table[kind]
    const pos = x === undefined || y === undefined ? this.entry(rank > 0) : { x, y }
    confine(pos, g.arena, r)
    const t = Math.min(g.time / 600, 1)
    // A naked debug character must also be able to complete an isolated boss fight.
    const readiness = g.main?.ult ? 0.42 : g.main?.lv === 5 ? 0.22 : 0.065
    const hp = Math.round(
      rank === 2
        ? (g.danger ? 1.28 : 1) * base * clamp(0.065 + (g.level - 1) * (0.04 + 0.032 * t), readiness, 2.2)
        : rank === 1
          ? (g.danger ? 1.22 : 1) *
            Math.min(base, 350 + 315 * g.level) *
            (1 + 0.055 * (g.level - 1) + 1.8 * t)
          : base * difficulty(g.level, g.time, g.danger).hp,
    )
    const shield = rank ? Math.ceil(hp * (rank === 2 ? 0.17 : 0.24)) : 0
    const opposed = rank === 2 || kind === 'gudiao' || kind === 'qiongqi' || rand() < 0.38
    const e: Enemy = {
      ...pos,
      kind,
      rank,
      r,
      id: this.nextId++,
      hp,
      maxHp: hp,
      speed: speed * (rank ? 1 + t * 0.14 : (0.89 + rand() * 0.23) * (1 + 1.1 * t)),
      index: rank && opposed ? 7 - g.p.index : Math.floor(rand() * 8),
      shield,
      maxShield: shield,
      stun: 0,
      burn: 0,
      slow: 0,
      flash: 0,
      kx: 0,
      ky: 0,
      face: pos.x > g.p.x ? -1 : 1,
      moving: false,
    }
    // 第二批中型敌人起混入远程射手，受全场同时预警数量限制。
    const ranged =
      (kind === 'warden' || kind === 'kappa') &&
      !this.final &&
      (g.level >= 4 || g.time >= 36) &&
      rand() < Math.min(0.58, 0.09 + (g.level - 1) * 0.022 + t * 0.5)
    if (rank || ranged || kind === 'golem' || kind === 'wyrm' || kind === 'oni') {
      this.minds.set(e, {
        cooldown: rank ? 0.82 + rand() * 0.58 : ranged ? 0.22 + rand() * 0.61 : 1.2 + rand() * 2,
        cycle: 0,
      })
    }
    if (rank) {
      g.ring(e, rank === 2 ? '#fe4bd5' : '#ff5638', r * 2.6, 0.64)
    }
    g.enemies.push(e)
    return e
  }

  summon(kind: Boss) {
    const g = this.g,
      p = g.p
    this.final = true
    this.shots.length = 0
    this.strike = undefined
    this.lanes = undefined
    this.bank = 0
    p.root = p.slow = p.stone = p.kx = p.ky = 0
    const r = 400
    const arena = (g.arena = { x: p.x, y: p.y, r })
    // Keep any unfinished elite encounter. Expel only stragglers and a previous debug boss.
    let remaining = 36
    for (let i = g.enemies.length - 1; i >= 0; i--) {
      const e = g.enemies[i]
      if (e.rank === 2 || (!e.rank && (distance(e, arena) > r || --remaining < 0))) g.enemies.splice(i, 1)
      else {
        // 结界收拢后旧的冲刺方向和地面预警已失效，重新读条。
        const mind = this.minds.get(e)
        if (mind) {
          mind.cast = undefined
          mind.cooldown = 1.15
        }
        confine(e, arena, e.r)
      }
    }
    const pos = offset(p, -0.55, 250)
    g.cutin(this.spawn(kind, pos.x, pos.y))
  }

  private wave(dt: number) {
    const g = this.g,
      map = mobsByMap[g.mapId] ? g.mapId : 0
    if (!this.final && g.time >= 600) {
      this.summon(choose(bossesByMap[map]))
      return true
    }
    const { rate, hp, surge, density, cap: swarmCap } = difficulty(g.level, g.time, g.danger)
    if (this.lastLevel !== g.level) {
      // Scale survivors proportionally. Leveling never resets damage dealt to an enemy.
      for (const e of g.enemies) {
        if (e.rank || e.hp <= 0 || e.phantom) continue
        const n = Math.round(table[e.kind][2] * hp) * (e.quest ? 4 : 1)
        e.hp *= n / e.maxHp
        e.maxHp = n
      }
      this.lastLevel = g.level
    }
    const [small, medium, large] = mobsByMap[map]
    if (!this.final) {
      if (this.fresh) {
        this.fresh = false
        const n = Math.min(168, Math.floor(density * (88 + 2 * (g.level - 1))))
        for (let i = 0; i < n; i++) {
          const pos = this.entry(true, (TAU * (i + rand() * 0.5)) / n)
          this.spawn(choose(small), pos.x, pos.y)
        }
      }
      while (this.elapsedEvents < milestones.length && g.time >= milestones[this.elapsedEvents]) {
        const kinds = wavesByMap[map][this.elapsedEvents++]
        const a = rand() * TAU
        kinds.forEach((kind, i) => {
          const pos = this.entry(true, a + i * Math.PI)
          this.spawn(kind, pos.x, pos.y)
        })
        g.message('精英降临 · ' + kinds.map((kind) => names[kind]).join(' × '))
      }
    }
    const t = Math.min(g.time / 600, 1),
      threat = Math.max(t, (g.level - 1) / 29)
    // Keep room to dodge inside the much smaller boss arena.
    const cap = this.final ? 48 + Math.min(45, Math.floor(g.level * 1.2)) : swarmCap
    const mediumChance = threat >= 0.055 || g.time >= 6 ? Math.min(0.36, 0.21 + threat * 0.18) : 0
    const largeChance =
      !this.final && (threat >= 0.15 || g.time >= 16)
        ? Math.min(0.145, 0.043 + threat * 0.1) + 0.07 * surge
        : 0
    const randomMob = () => {
      const roll = rand()
      return choose(roll < largeChance ? large : roll < largeChance + mediumChance ? medium : small)
    }
    this.bank = Math.min(5, this.bank + dt * (this.final ? (2.58 + 0.075 * g.level) * density : rate))
    while (this.bank >= 1 && g.enemies.length < cap) {
      this.spawn(randomMob())
      this.bank--
    }
    if (!this.final && g.time >= this.nextWave) {
      this.nextWave = g.time + Math.max(7, 11 - 0.12 * g.level - 1.4 * t)
      const heading =
          this.heading === undefined || g.time < 32 ? rand() * TAU : this.heading + (rand() - 0.5) * 0.85,
        n = Math.min(
          Math.floor(density * (33 + 36 * t + 1.56 * g.level + Math.max(0, g.level - 12) * 1.62)),
          cap - g.enemies.length,
        )
      // 从两翼、三面到四面合拢，队列间留出斜向闪避通路。
      const groups = g.time >= 300 ? 4 : g.time >= 105 ? 3 : 2
      for (let i = 0; i < n; i++) {
        const flank = ((i % groups) * TAU) / groups
        const pos = this.entry(false, heading + flank + (i / n - 0.5) * 1.37, i < n * 0.55)
        const leader = i < groups && g.time >= 16
        const mob = this.spawn(leader ? choose(large) : randomMob(), pos.x, pos.y)
        // A fast front line breaks through before the rest of each flank arrives.
        if (leader) {
          mob.speed *= 1.65
          if (g.time >= 72) {
            mob.shield = mob.maxShield = Math.ceil(mob.hp * (1.3 + 1.7 * t))
            if (!i) this.lockLanes(mob)
          }
        } else if (i < n * 0.25) mob.speed *= 1.35 + 0.6 * t
      }
    }
    return false
  }

  private lockLanes(leader: Enemy) {
    const g = this.g,
      p = g.p
    // 与橙圈错开，避免预警彼此遮盖。
    if (this.strike) return
    const angle = this.heading ?? toward(leader, p)
    const width = g.time < 240 ? 52 : 62
    const rays: Lane[] = [{ x: p.x, y: p.y, angle, width }]
    if (g.time >= 180 || g.danger) {
      const center = offset(p, angle, this.heading === undefined ? 0 : 204)
      rays.push({ ...center, angle: angle + Math.PI / 2, width })
    }
    this.lanes = { rays, age: -laneTell }
    if (!this.laneWaves++) g.message('盾卫锁路 · 侧身避开红线')
  }

  private cut(dt: number) {
    const lane = this.lanes
    if (!lane) return
    const { p } = this.g
    const warning = lane.age < 0
    lane.age += dt
    if (warning && lane.age >= 0) {
      for (const r of lane.rays) {
        const x = p.x - r.x,
          y = p.y - r.y,
          dx = Math.cos(r.angle),
          dy = Math.sin(r.angle)
        if (Math.abs(x * dy - y * dx) < r.width && Math.abs(x * dx + y * dy) < laneReach) {
          this.g.hurt(28, r, 165)
          break
        }
      }
    }
    if (lane.age > 0.22) this.lanes = undefined
  }

  private groundStrike(dt: number) {
    const g = this.g,
      p = g.p
    if (!this.final && !this.lanes && g.time >= this.nextStrike) {
      const caster = g.enemies.find(
        (e) => tierOf(e.kind) === 2 && e.hp > 0 && e.stun <= 0 && distance(e, p) < 600,
      )
      if (caster) {
        if (this.nextStrike === firstStrike) g.message('重妖落雷 · 离开橙色预警圈')
        this.nextStrike = g.time + Math.max(5.2, 10 - (g.time - firstStrike) / 83)
        const marks: Point[] = [{ x: p.x, y: p.y }]
        const a = this.heading ?? toward(p, caster)
        // 锁定落雷时的直行路线。圆心在 1.18 秒的预警期间不再移动，可侧闪。
        if (g.time >= 90) marks.push(offset(p, a, 205))
        if (g.time >= 270) marks.push(offset(p, a, this.heading === undefined ? -205 : 395))
        this.strike = { marks, age: -impactDelay }
        g.ring(caster, '#ff853e', 64, 0.48)
      }
    }
    if (this.strike) {
      const s = this.strike
      const warning = s.age < 0
      s.age += dt
      if (warning && s.age >= 0) {
        const hit = s.marks.find((m) => distance(m, p) < impactRadius)
        if (hit) g.hurt(19 + (s.marks.length - 1) * 5, hit, 160)
        for (const m of s.marks) {
          g.ring(m, '#ff853e', impactRadius, 0.38)
          g.particles(m, '#ff853e', 16)
        }
      }
      if (s.age >= 0.32) this.strike = undefined
    }
  }

  update(dt: number) {
    if (dt <= 0) return
    this.track(dt)
    if (this.wave(dt)) return
    const g = this.g,
      p = g.p
    // 视野外的怪物循环利用，回收半径覆盖横竖屏四角。局部网格宽度随半径改变。
    const recycle = Math.max(920, Math.hypot(g.w, g.h) * 0.5 + 108)
    this.stride = 2 * Math.ceil(recycle / 55) + 8
    this.cut(dt)
    this.groundStrike(dt)
    this.cells.clear()
    this.gazing = false
    this.activeCasts = 0
    for (const e of g.enemies) if (!e.rank && this.minds.get(e)?.cast) this.activeCasts++
    const contactScale = 1 + clamp(g.level - 8, 0, 24) * 0.016 + Math.min(1, g.time / 600) * 0.18
    const damping = Math.exp(-9 * dt)
    const n = g.enemies.length
    for (let i = 0; i < n; i++) {
      const e = g.enemies[i]
      if (e.hp <= 0) continue
      if (!e.rank && e.shield > 0) {
        // 盾破前可顶着控制推进，破盾后沿用常规的硬直和击退。
        e.stun = e.slow = e.kx = e.ky = 0
      }
      if (e.kind === 'minotaur') e.kx = e.ky = 0
      if (e.kind === 'golem') {
        const friction = Math.exp(-28 * dt)
        e.kx *= friction
        e.ky *= friction
      }
      e.x += dt * e.kx
      e.y += dt * e.ky
      e.kx *= damping
      e.ky *= damping
      e.slow = Math.max(0, e.slow - dt)
      e.stun = Math.max(0, e.stun - dt)
      const mind = this.minds.get(e)
      e.moving = false
      const d = distance(e, p)
      if (!g.arena && d > recycle) {
        // 精英保留残血、护盾与异常状态，绕到玩家前方。普通群怪只让少量前压，避免整群堵路。
        const ahead = this.heading !== undefined && (e.rank || rand() < 0.23)
        const a = ahead ? this.heading! + (rand() - 0.5) * (e.rank ? 0.56 : 1.88) : rand() * TAU
        const next = this.entry(false, a)
        e.x = next.x
        e.y = next.y
        e.kx = e.ky = 0
        e.face = e.x > p.x ? -1 : 1
        if (mind) {
          mind.cast = undefined
          mind.cooldown = e.rank ? 0.56 : 0.85
        }
        if (e.rank) g.ring(e, '#ff5638', e.r * 2.6, 0.64)
        continue
      }
      if (e.stun > 0) {
        // Chip stuns pause a cast. A broken shield cancels the cast entirely.
        if (mind?.cast && e.stun > 0.35) {
          mind.cast = undefined
          mind.cooldown = 0.68
        }
      } else {
        const a = toward(e, p)
        if (Math.abs(p.x - e.x) > 4 && !mind?.cast) e.face = p.x > e.x ? 1 : -1
        if (!(mind && this.attack(e, mind, d, a, dt)) && d > e.r + p.r - 4) {
          const wing = e.kind === 'harpy' || e.kind === 'head'
          let weave = wing ? 0.62 * Math.sin(g.time * 2.8 + e.id * 7) * Math.min(1, d / 170) : 0
          let factor = 1
          // The light flanks drift or swoop, the foot soldiers try to surround.
          if (e.kind === 'wisp') weave = (e.id % 2 ? 1 : -1) * 0.81 * Math.min(1, d / 115)
          if (e.kind === 'bat') factor = Math.sin(5 * g.time + e.id) > 0.55 ? 1.78 : 0.83
          if (e.kind === 'kappa') weave = Math.sin(g.time * 1.6 + e.id) * 0.99 * Math.min(1, d / 88)
          if (e.kind === 'warden' && d > 85) {
            weave = (e.id % 2 ? 1 : -1) * 0.48
            factor = 1.15
          }
          if (e.rank === 1 && !g.arena) factor += clamp((d - 380) / 450, 0, 1) * 0.55
          const strafe =
            !!mind &&
            (e.kind === 'siren' ||
              e.kind === 'medusa' ||
              e.kind === 'cerberus' ||
              e.kind === 'spider' ||
              e.kind === 'hydra' ||
              e.kind === 'manticore') &&
            d < 210
          const heading = a + weave + (strafe ? 1.83 * (e.id % 2 ? 1 : -1) : 0)
          const step = factor * e.speed * (e.slow > 0 ? 0.45 : 1) * dt
          e.x += Math.cos(heading) * step
          e.y += Math.sin(heading) * step
          e.moving = true
        }
        if (distance(e, p) < e.r + p.r) {
          const cast = mind?.cast
          if (!cast || (cast.age >= 0 && !isRush(cast.move)))
            g.hurt(table[e.kind][4] * (e.rank ? 1 : contactScale), e, 130)
        }
      }
      if (!e.rank) this.separate(e, dt)
    }
    // 后加入网格的怪物也会挤动前面的怪物，等所有推挤和吞噬牵引结算后再检查结界。
    if (g.arena) for (const e of g.enemies) confine(e, g.arena, e.r)
    if (!this.gazing) p.stone = Math.max(0, p.stone - dt * 0.54)
    this.fly(dt)
  }

  // Only nearby trash mobs exert pressure on one another. A flat key avoids an O(n²) crowd pass.
  private separate(e: Enemy, dt: number) {
    const p = this.g.p,
      key = Math.floor((e.x - p.x) / 55) + this.stride * Math.floor((e.y - p.y) / 55)
    for (let i = -this.stride; i <= this.stride; i += this.stride)
      for (let j = -1; j <= 1; j++) {
        const neighbors = this.cells.get(key + i + j)
        if (!neighbors) continue
        for (const other of neighbors) {
          const dx = e.x - other.x,
            dy = e.y - other.y,
            desired = (e.r + other.r) * 0.92
          const d2 = dx * dx + dy * dy
          if (d2 >= desired * desired) continue
          const d = Math.sqrt(d2) || 1
          const k = (Math.min(0.48, dt * 21) * (desired - d)) / d
          const fx = (dx || (dy ? 0 : 1)) * k,
            fy = dy * k
          e.x += fx
          e.y += fy
          other.x -= fx
          other.y -= fy
        }
      }
    const cell = this.cells.get(key)
    if (cell) cell.push(e)
    else this.cells.set(key, [e])
  }

  private attack(e: Enemy, m: Mind, d: number, a: number, dt: number) {
    const g = this.g,
      p = g.p
    if (!m.cast) {
      m.cooldown -= dt
      const move = pattern(e.kind, m.cycle)
      if (m.cooldown > 0 || d > patterns[move][4]) return false
      if (!e.rank) {
        if (this.activeCasts >= (g.time >= 180 && !this.final ? 5 : 3)) return false
        this.activeCasts++
      }
      // 射手和突进精英开招时预判一小段位移，随后锁死方向，实弹沿预警线飞行。
      if (!this.final && this.heading !== undefined && (move === 'dart' || isRush(move))) {
        const lead = Math.min(d / 300, 1) * (move === 'dart' ? 0.87 : 0.64)
        a = Math.atan2(p.y + this.velocity.y * lead - e.y, p.x + this.velocity.x * lead - e.x)
      }
      // Lock the marks at the start of the tell. The warning area's center must
      // not follow the player, even if the caster gets knocked sideways.
      const marks: Point[] = []
      if (move === 'stomp') marks.push({ x: e.x, y: e.y })
      if (move === 'rake' || move === 'web' || move === 'mire' || move === 'thunder')
        marks.push({ x: p.x, y: p.y })
      if (move === 'thunder' || move === 'web') {
        for (const sign of [-1, 1])
          marks.push(offset(p, a + (sign * Math.PI) / 2, move === 'web' ? 179 : 142))
      }
      if (move === 'mire') {
        for (let i = 0; i < 5; i++) marks.push(offset(p, a + (i * TAU) / 5, 185))
      }
      m.cast = { move, angle: a, age: -patterns[move][0], hit: false, fired: 0, marks }
      e.kx = e.ky = 0
    }
    const c = m.cast,
      move = c.move
    const [, duration, recovery, reach] = patterns[move]
    const before = c.age
    c.age += dt
    if (c.age < 0) return true
    const step = Math.min(duration, c.age) - Math.max(0, before)
    const inCone = d < reach + p.r && Math.cos(a - c.angle) > Math.cos(halfAngle(move))

    if (isRush(move)) {
      const dash = (reach * step) / duration
      e.moving = true
      e.x += Math.cos(c.angle) * dash
      e.y += Math.sin(c.angle) * dash
      confine(e, g.arena, e.r)
      if (!c.hit && distance(e, p) < size(move) + p.r) {
        c.hit = true
        g.hurt(move === 'charge' || move === 'hunt' ? 26 : move === 'lunge' ? 13 : 18, e, 355)
        g.shake(6)
      }
      if (c.age * 24 >= c.fired) {
        c.fired++
        g.particles(e, tint(move), move === 'charge' ? 6 : 3)
      }
      // Twin side trails for the knight. White Tiger opens its landing with a fan of shards.
      if (move === 'trample' && c.fired % 4 === 1 && before * 24 < c.fired - 1) {
        for (const sign of [-1, 1]) this.shoot(e, 'ember', c.angle + (sign * Math.PI) / 2, 138)
      }
      if (move === 'hunt' && c.age >= duration) {
        for (let i = -2; i <= 2; i++) this.shoot(e, 'shard', c.angle + Math.PI + i * 0.62, 184)
        g.shake(6)
      }
      if (move === 'charge' && c.age >= duration) {
        g.shake(10)
        g.ring(e, '#ffb758', 148, 0.42)
        for (let i = 0; i < 14; i++) this.shoot(e, 'crack', c.angle + (i * TAU) / 14, 198)
      }
    } else if (move === 'stomp' || move === 'thunder') {
      if (before < 0) {
        if (c.marks.some((mark) => distance(mark, p) < reach + p.r * 0.4))
          g.hurt(move === 'stomp' ? 17 : 21, e, 180)
        for (const mark of c.marks) {
          g.ring(mark, tint(move), reach, 0.35)
          g.particles(mark, tint(move), 12)
        }
        g.shake(move === 'stomp' ? 3 : 6)
      }
    } else if (move === 'web' || move === 'mire') {
      // Crossing the edge is survivable; remaining inside the venom causes periodic damage.
      if (c.marks.some((mark) => distance(mark, p) < reach)) {
        if (move === 'web') {
          p.slow = Math.max(p.slow, 0.48)
          if (!c.hit) {
            g.hurt(14, e, 0)
            c.hit = true
          }
        } else if (c.age >= c.fired * 0.8) {
          c.fired = Math.floor(c.age / 0.8) + 1
          g.hurt(16, e, 0)
        }
      }
    } else if (move === 'rake' && before < 0) {
      const { x, y } = c.marks[0],
        alpha = toward(c.marks[0], p) - c.angle,
        d0 = Math.hypot(p.x - x, p.y - y)
      if (Math.min(Math.abs(Math.cos(alpha) * d0), Math.abs(Math.sin(alpha) * d0)) < 48 && d0 < reach)
        g.hurt(28, e, 310)
      g.shake(6)
      g.particles(c.marks[0], tint(move), 28)
    } else if (move === 'dart' && before < 0) {
      this.shoot(e, e.kind === 'kappa' ? 'tide' : 'shard', c.angle, 252 + Math.min(110, g.time * 0.3))
    } else if (move === 'spout' && before < 0) {
      for (let i = -1; i <= 1; i++) this.shoot(e, 'tide', c.angle + i * 0.19, 197)
    } else if (move === 'needles') {
      while (c.fired < 3 && c.age >= c.fired * 0.38) {
        const odd = c.fired % 2
        for (let i = -3 + odd * 0.5; i <= 3; i++)
          this.shoot(e, 'needle', c.angle + i * 0.22, 208 + 12 * c.fired)
        c.fired++
      }
    } else if (move === 'breath') {
      if (inCone && c.age >= c.fired * 0.7) {
        c.fired = Math.floor(c.age / 0.7) + 1
        g.hurt(16, e, 42)
      }
    } else if (move === 'gaze') {
      if (inCone) {
        this.gazing = true
        p.slow = Math.max(p.slow, 0.22)
        if (p.root <= 0 && !c.hit) {
          p.stone = Math.min(1, p.stone + step / 1.32)
          if (p.stone >= 1) {
            c.hit = true
            p.root = 1.17
            g.hurt(18, e, 0)
            g.particles(p, '#bcffd4', 25)
            g.message('石化 · 离开绿色凝视')
          }
        }
      }
    } else if (move === 'vortex') {
      const gravity = maw(e)
      const suction = 1 - 0.58 * Math.min(1, distance(p, gravity) / reach)
      if (d < reach) pull(p, gravity, 212 * suction * step)
      for (const mob of g.enemies) {
        if (mob.rank === 0 && mob.hp > 0 && distance(mob, gravity) < reach) pull(mob, gravity, 322 * step)
      }
      if (distance(p, gravity) < 48) g.hurt(21, gravity, 145)
    } else if (move === 'echo') {
      if (before < 0) {
        const count = Math.min(5, 10 - g.enemies.filter((other) => other.phantom && other.hp > 0).length)
        for (let i = 0; i < count; i++) {
          const pos = offset(e, (i * TAU) / 5 + c.angle, 89)
          const copy = this.spawn('harpy', pos.x, pos.y)
          copy.kind = 'siren'
          copy.phantom = true
          copy.speed = 166
          copy.r = 21
        }
      }
      if (!c.hit && Math.abs(d - (reach * c.age) / duration) < p.r + 13) {
        c.hit = true
        p.slow = Math.max(p.slow, 2.25)
        g.hurt(10, e, 65)
      }
    } else if (move === 'slam' && before < 0) {
      if (inCone) g.hurt(27, e, 365)
      g.shake(9)
      for (let i = -3; i <= 3; i++) g.particles(offset(e, c.angle + i * 0.33, reach * 0.74), tint(move), 5)
    } else if (move === 'snakes') {
      while (c.fired < 3 && c.age >= c.fired * 0.48) {
        for (let i = 0; i < 16; i++) this.shoot(e, 'snake', c.angle + (i * TAU) / 16 + 0.143 * c.fired, 148)
        c.fired++
      }
    } else if (move === 'embers' && before < 0) {
      for (let i = -3; i <= 3; i++) this.shoot(e, 'ember', c.angle + i * 0.25, 223 - Math.abs(i * 9))
    }
    if (c.age >= duration) {
      m.cycle++
      m.cooldown = recovery * (1 - Math.min(0.24, g.time / 2500))
      m.cast = undefined
    }
    return true
  }

  private shoot(e: Enemy, kind: Shot['kind'], angle: number, speed: number) {
    const pos = offset(e, angle, e.r * 0.65)
    this.shots.push({ ...pos, kind, angle, speed, age: 0, last: pos })
  }

  private fly(dt: number) {
    const g = this.g
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i]
      s.age += dt
      const swing = s.kind === 'snake' ? Math.sin(13 * s.age) * 0.58 : 0
      s.last.x = s.x
      s.last.y = s.y
      s.x += Math.cos(s.angle + swing) * s.speed * dt
      s.y += Math.sin(s.angle + swing) * s.speed * dt
      const hit = distance(s, g.p) < g.p.r + (s.kind === 'crack' ? 11 : 6)
      if (hit) {
        if (s.kind === 'tide' && g.p.invuln <= 0 && !g.arena) g.p.slow = Math.max(g.p.slow, 0.5)
        g.hurt(s.kind === 'crack' ? 18 : s.kind === 'tide' ? 11 : 14, s.last, 96)
        g.particles(s, shotColors[s.kind], 5)
      }
      if (
        hit ||
        s.age > (s.kind === 'crack' ? 2.15 : 4.7) ||
        (g.arena && distance(s, g.arena) > g.arena.r)
      ) {
        this.shots.splice(i, 1)
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, over: boolean) {
    ctx.save()
    if (over) {
      for (const e of this.g.enemies) {
        if (!e.rank && e.shield > 0 && e.hp > 0) drawGuard(ctx, e)
        if (e.rank !== 2 || e.hp <= 0 || e.stun > 0.35) continue
        const cast = this.minds.get(e)?.cast
        if (cast?.move === 'vortex') drawMaw(ctx, e, cast.age)
        if (cast?.move === 'gaze') drawEyes(ctx, e, cast)
      }
      if (this.lanes) for (const r of this.lanes.rays) drawLane(ctx, r, this.lanes.age)
      for (const s of this.shots) drawShot(ctx, s)
      if (this.strike) {
        const s = this.strike
        for (const mark of s.marks) {
          ctx.save()
          ctx.translate(mark.x, mark.y)
          ctx.strokeStyle = ctx.fillStyle = '#ff853e'
          drawMark(
            ctx,
            'thunder',
            impactRadius,
            s.age >= 0,
            s.age < 0 ? 1 + s.age / impactDelay : s.age / 0.32,
            1,
            s.age,
          )
          ctx.restore()
        }
      }
    } else {
      for (const e of this.g.enemies) {
        if (e.hp <= 0 || e.stun > 0.35) continue
        const cast = this.minds.get(e)?.cast
        if (cast) drawCast(ctx, e, cast)
      }
    }
    ctx.restore()
  }
}

type Canvas = CanvasRenderingContext2D
function drawGuard(c: Canvas, e: Enemy) {
  c.save()
  c.translate(e.x, e.y - e.r)
  c.strokeStyle = '#183944'
  c.lineWidth = 5
  circle(c, e.r * 1.21)
  c.stroke()
  c.strokeStyle = '#85ecff'
  c.lineWidth = 3
  c.beginPath()
  c.arc(0, 0, e.r * 1.21, -Math.PI / 2, (TAU * e.shield) / e.maxShield - Math.PI / 2)
  c.stroke()
  c.restore()
}
function drawLane(c: Canvas, r: Lane, age: number) {
  const active = age >= 0
  const progress = active ? 1 - age / 0.22 : 1 + age / laneTell
  c.save()
  c.translate(r.x, r.y)
  c.rotate(r.angle)
  c.globalAlpha = active ? progress : 0.14 + 0.17 * progress
  c.fillStyle = active ? '#ff8c55' : '#c21d29'
  c.fillRect(-laneReach, -r.width, 2 * laneReach, 2 * r.width)
  c.globalAlpha = active ? progress : 0.78
  c.strokeStyle = active ? '#fff2b6' : '#ae172a'
  c.lineWidth = active ? 5 : 2
  c.strokeRect(-laneReach, -r.width, 2 * laneReach, 2 * r.width)
  c.fillStyle = active ? '#fff6e7' : '#ff3a2a'
  const start = active ? 0 : (1 - progress) * laneReach
  for (const sign of [-1, 1]) c.fillRect(sign * start, -2, sign * (laneReach - start), 4)
  c.restore()
}
function circle(ctx: Canvas, r: number) {
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, TAU)
}

const shotColors: Record<Shot['kind'], string> = {
  snake: '#57ff80',
  crack: '#ffae45',
  ember: '#ff493e',
  tide: '#61e5ff',
  needle: '#f278ff',
  shard: '#ffef9e',
}
function drawShot(ctx: Canvas, s: Shot) {
  ctx.save()
  ctx.translate(s.x, s.y)
  ctx.rotate(s.angle)
  ctx.lineJoin = 'round'
  const snake = s.kind === 'snake',
    crack = s.kind === 'crack'
  const color = shotColors[s.kind]
  ctx.beginPath()
  ctx.moveTo(0, 0)
  if (crack) {
    ctx.lineTo(-12, 4)
    ctx.lineTo(-22, -6)
    ctx.lineTo(-36, 3)
    ctx.lineTo(-51, -3)
  } else if (snake) {
    const wave = Math.cos(s.age * 13) * 10
    ctx.bezierCurveTo(-10, wave, -20, -wave, -31, 0)
  } else ctx.lineTo(-19, 0)
  ctx.strokeStyle = color + '42'
  ctx.lineWidth = 12
  ctx.stroke()
  ctx.strokeStyle = color
  ctx.lineWidth = crack ? 5 : 3
  ctx.stroke()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = '#fffac4'
  ctx.stroke()
  ctx.rotate(Math.PI / 4)
  ctx.fillStyle = '#130c21'
  ctx.fillRect(-7, -7, 14, 14)
  ctx.fillStyle = color
  ctx.fillRect(-6, -6, 12, 12)
  ctx.fillStyle = '#fffdd9'
  ctx.fillRect(-3, -3, 6, 6)
  ctx.restore()
}

function drawCast(ctx: Canvas, e: Enemy, cast: Cast) {
  const { move, age, angle } = cast
  const [wind, duration, , r] = patterns[move]
  const active = age >= 0,
    progress = active ? Math.min(age / duration, 1) : 1 + age / wind
  const color = tint(move)
  ctx.save()
  ctx.translate(e.x, e.y)
  ctx.rotate(angle)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 2
  const pulse = 0.5 + 0.5 * Math.sin(age * 21)
  const opacity = active ? 1 : 0.34 + progress * 0.43 + pulse * 0.19

  if (cast.marks.length) {
    // Draw from immutable world points. These same coordinates drive collision.
    ctx.rotate(-angle)
    for (const mark of cast.marks) {
      ctx.save()
      ctx.translate(mark.x - e.x, mark.y - e.y)
      if (move === 'rake') drawRake(ctx, angle, r, active, progress, opacity)
      else drawMark(ctx, move, r, active, progress, opacity, age)
      ctx.restore()
    }
  } else if (move === 'dart') {
    ctx.globalAlpha = active ? 1 - progress : opacity
    ctx.strokeStyle = e.kind === 'kappa' ? '#64eaff' : '#ffef9c'
    ctx.lineWidth = active ? 3 : 2
    ctx.setLineDash([8, 6])
    ctx.lineDashOffset = -age * 175
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(r, 0)
    ctx.stroke()
    if (!active) {
      ctx.setLineDash([])
      ctx.translate(progress * r, 0)
      ctx.beginPath()
      ctx.moveTo(-10, -7)
      ctx.lineTo(0, 0)
      ctx.lineTo(-10, 7)
      ctx.stroke()
    }
  } else if (isRush(move)) {
    const width = size(move),
      len = active ? -100 : r
    ctx.globalAlpha = 0.09 + opacity * 0.13
    ctx.fillRect(0, -width, len, width * 2)
    ctx.globalAlpha = opacity
    ctx.fillRect(0, -1, len, 2)
    ctx.setLineDash([14, 7])
    ctx.lineDashOffset = -age * 180
    ctx.strokeRect(0, -width, len, width * 2)
    ctx.setLineDash([])
    ctx.lineWidth = 4
    for (let x = 0; x < len; x += 64) {
      const x1 = x + (((age + 4) * 182) % 64)
      if (x1 > len - 18) break
      ctx.beginPath()
      ctx.moveTo(x1, -11)
      ctx.lineTo(x1 + 15, 0)
      ctx.lineTo(x1, 11)
      ctx.stroke()
    }
  } else if (
    move === 'gaze' ||
    move === 'slam' ||
    move === 'embers' ||
    move === 'breath' ||
    move === 'spout' ||
    move === 'needles'
  ) {
    const span = halfAngle(move)
    ctx.globalAlpha = active
      ? move === 'gaze' || move === 'breath'
        ? 0.31 + pulse * 0.12
        : 0.56 * (1 - progress)
      : 0.15
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, r, -span, span)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = opacity
    ctx.stroke()
    ctx.clip()
    ctx.globalAlpha = active ? 0.62 : 0.15
    ctx.lineWidth = 1
    const pitch = active ? 31 : 18
    for (let x = (((age + 4) * 178) % pitch) - r; x < r; x += pitch) {
      ctx.beginPath()
      ctx.moveTo(x, r)
      ctx.lineTo(x + r, -r)
      ctx.stroke()
    }
    ctx.lineWidth = 4
    ctx.globalAlpha = 0.89
    circle(ctx, r * progress)
    ctx.stroke()
    if (active && move === 'breath') {
      ctx.globalAlpha = 0.67
      for (let j = -4; j <= 4; j++) {
        const a = j * 0.141 + 0.037 * Math.sin(4 * age + j)
        ctx.save()
        ctx.rotate(a)
        const x = (age * 351 + (j + 4) * 107) % r
        const plume = ctx.createLinearGradient(x - 135, 0, x, 0)
        plume.addColorStop(0, '#d5ff5700')
        plume.addColorStop(1, '#dcff9b')
        ctx.fillStyle = plume
        ctx.fillRect(x - 135, -3, 135, 6)
        ctx.fillRect(x - 29, -12, 8, 5)
        ctx.fillRect(x - 85, 11, 12, 4)
        ctx.restore()
      }
    }
    if (active && move === 'gaze') {
      ctx.globalAlpha = 0.36
      ctx.strokeStyle = '#d1ffcc'
      ctx.lineWidth = 2
      for (let i = -4; i <= 4; i++) {
        const a = i * 0.121 + 0.04 * Math.sin(age * 5 + i)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(r * Math.cos(a), r * Math.sin(a))
        ctx.stroke()
      }
    }
  } else if (move === 'echo' && active) {
    const radius = r * progress
    for (let i = 0; i < 3; i++) {
      circle(ctx, Math.max(1, radius - 14 * i))
      ctx.globalAlpha = 1 - i * 0.31
      ctx.lineWidth = 4 - i
      ctx.stroke()
    }
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let i = 0; i <= 256; i++) {
      const a = (i / 256) * TAU,
        wave = radius + Math.sin(a * 36 + age * 13) * 10
      ctx.lineTo(Math.cos(a) * wave, Math.sin(a) * wave)
    }
    ctx.stroke()
  } else {
    ctx.rotate(-angle)
    if (move === 'vortex') ctx.translate(0, -57)
    const radius = move === 'vortex' ? 215 : 118
    ctx.globalAlpha = opacity
    ctx.rotate(age * 1.44)
    ctx.setLineDash([7, 10])
    circle(ctx, radius)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, radius - 9, -Math.PI / 2, progress * TAU - Math.PI / 2)
    ctx.stroke()
    for (let i = 0; i < 12; i++) {
      ctx.rotate(TAU / 12)
      ctx.fillRect(radius - 2, -2, 12, 4)
    }
    if (move === 'vortex') drawVortex(ctx, age, active)
  }
  ctx.restore()
}

// The claws cover two perpendicular lanes. Players can escape through any quadrant.
function drawRake(
  ctx: Canvas,
  angle: number,
  r: number,
  active: boolean,
  progress: number,
  opacity: number,
) {
  ctx.rotate(angle)
  for (let arm = 0; arm < 2; arm++) {
    ctx.globalAlpha = active ? 0.42 * (1 - progress) : 0.13
    ctx.fillRect(-r, -48, r * 2, 96)
    ctx.globalAlpha = opacity
    ctx.setLineDash([12, 7])
    ctx.lineDashOffset = -progress * 80
    ctx.strokeRect(-r, -48, r * 2, 96)
    ctx.setLineDash([])
    for (let i = -1; i <= 1; i++) {
      const y = 24 * i,
        span = active ? r : r * progress
      ctx.globalAlpha = active ? 1 - progress : 0.7
      ctx.beginPath()
      ctx.moveTo(-span, y - 7)
      ctx.lineTo(span * 0.11, y - 1)
      ctx.lineTo(span, y + 6)
      ctx.lineTo(-span * 0.11, y + (active ? 13 : 3))
      ctx.closePath()
      ctx.fill()
      if (active) {
        ctx.strokeStyle = '#ffffef'
        ctx.lineWidth = 3
        ctx.stroke()
      }
    }
    ctx.rotate(Math.PI / 2)
  }
}
function drawMark(
  ctx: Canvas,
  move: Attack,
  r: number,
  active: boolean,
  progress: number,
  opacity: number,
  age: number,
) {
  const remain = 1 - progress
  circle(ctx, r)
  ctx.globalAlpha = active ? 0.31 + 0.07 * Math.cos(age * 18) : 0.16
  ctx.fill()
  ctx.globalAlpha = opacity
  ctx.setLineDash([11, 6])
  ctx.lineDashOffset = -age * 57
  ctx.stroke()
  ctx.setLineDash([])
  ctx.lineWidth = 3
  circle(ctx, r * (active ? 0.92 : remain * 0.91))
  ctx.stroke()
  if (move === 'web') {
    ctx.lineWidth = 1.25
    for (let i = 0; i < 9; i++) {
      ctx.rotate(TAU / 9)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(r, 0)
      ctx.stroke()
    }
    for (let j = 1; j < 5; j++) {
      const length = (r * j) / 5
      ctx.beginPath()
      ctx.moveTo(length, 0)
      for (let i = 1; i <= 9; i++) {
        const a = (TAU * i) / 9,
          b = a - Math.PI / 9
        ctx.quadraticCurveTo(
          0.7 * length * Math.cos(b),
          0.7 * length * Math.sin(b),
          length * Math.cos(a),
          length * Math.sin(a),
        )
      }
      ctx.stroke()
    }
  } else if (move === 'mire') {
    ctx.globalAlpha = active ? 0.78 : 0.37
    ctx.lineWidth = 2
    for (let i = 0; i < 10; i++) {
      const life = (3 + age * 0.79 + i * 0.63) % 1
      const a = i * 2.4
      ctx.beginPath()
      ctx.arc(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56 + 20 - life * 48, 1 + 7 * life, 0, TAU)
      ctx.stroke()
    }
  } else if (move === 'thunder') {
    if (!active) {
      ctx.beginPath()
      ctx.moveTo(5, -27)
      ctx.lineTo(-15, 3)
      ctx.lineTo(-3, 3)
      ctx.lineTo(-5, 27)
      ctx.lineTo(16, -5)
      ctx.lineTo(5, -5)
      ctx.closePath()
      ctx.fill()
    } else {
      const path = new Path2D()
      path.moveTo(0, 0)
      for (let j = 1; j <= 10; j++) {
        const x = 25 * Math.sin(j * 8 + Math.floor(age * 20))
        path.lineTo(x, -j * 35)
        if (j % 3 !== 0) continue
        path.lineTo(x - 24, -j * 35 + 32)
        path.lineTo(x - 16, -j * 35 + 31)
        path.lineTo(x - 48, -j * 35 + 78)
        path.moveTo(x, -j * 35)
      }
      ctx.lineJoin = 'bevel'
      ctx.globalAlpha = remain * 0.36
      ctx.lineWidth = 22
      ctx.stroke(path)
      ctx.globalAlpha = remain
      ctx.lineWidth = 7
      ctx.stroke(path)
      ctx.lineWidth = 3
      ctx.strokeStyle = '#fbffff'
      ctx.stroke(path)
    }
  } else if (move === 'stomp') {
    for (let i = 0; i < 8; i++) {
      ctx.rotate(TAU / 8)
      ctx.fillRect(r * 0.72, -3, r * 0.23, 6)
    }
  }
}

function drawVortex(ctx: Canvas, age: number, active: boolean) {
  const intensity = active ? 1 : 0.53
  const glow = ctx.createRadialGradient(0, 0, 50, 0, 0, 370)
  glow.addColorStop(0, '#fa24b0a6')
  glow.addColorStop(0.28, '#bb088156')
  glow.addColorStop(1, '#18032000')
  ctx.globalAlpha = intensity
  ctx.fillStyle = glow
  ctx.fillRect(-370, -370, 740, 740)
  ctx.rotate(age * 2.9)
  for (let i = 0; i < 9; i++) {
    ctx.rotate(TAU / 9)
    ctx.strokeStyle = i % 2 ? '#ff56c5' : '#ad57ff'
    ctx.lineWidth = i % 2 ? 1.5 : 4
    ctx.beginPath()
    ctx.moveTo(46, 0)
    ctx.bezierCurveTo(98, -86, -18, -219, -283, -147)
    ctx.stroke()
    ctx.fillStyle = '#ffc7ea'
    const radius = 61 + ((i * 93 + 5500 - age * 271) % 270)
    ctx.fillRect(radius, 2, 4, 6)
  }
  circle(ctx, 73 + Math.sin(age * 10) * 5)
  ctx.fillStyle = '#140119'
  ctx.fill()
  ctx.lineWidth = 5
  ctx.strokeStyle = '#ff7bc0'
  ctx.stroke()
}

function drawMaw(ctx: Canvas, e: Enemy, age: number) {
  ctx.save()
  const center = maw(e)
  ctx.translate(center.x, center.y)
  const radius = 31 + 4 * Math.sin(age * 10) + Math.min(0, age) * 20
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.52)
  core.addColorStop(0, '#020008')
  core.addColorStop(0.54, '#200425')
  core.addColorStop(0.65, '#ff78ce')
  core.addColorStop(0.74, '#bb18e4be')
  core.addColorStop(1, '#cb236c00')
  ctx.fillStyle = core
  ctx.fillRect(-60, -60, 120, 120)
  ctx.rotate(-age * 6.8)
  ctx.strokeStyle = '#ffc5e4'
  ctx.lineWidth = 1.6
  for (let i = 0; i < 3; i++) {
    ctx.rotate(TAU / 3)
    ctx.beginPath()
    ctx.moveTo(radius + 14, 0)
    ctx.quadraticCurveTo(radius, -radius, -4, -radius * 0.76)
    ctx.stroke()
  }
  ctx.restore()
}

function drawEyes(ctx: Canvas, e: Enemy, cast: Cast) {
  ctx.save()
  ctx.translate(e.x, e.y)
  const x = 0,
    y = -112
  const glow = ctx.createRadialGradient(x, y, 1, x, y, 26)
  glow.addColorStop(0, '#dbffcc')
  glow.addColorStop(0.18, '#64ff9f')
  glow.addColorStop(1, '#00ff5d00')
  ctx.fillStyle = glow
  ctx.globalAlpha = cast.age < 0 ? 0.48 : 0.98
  ctx.fillRect(x - 26, y - 26, 52, 52)
  if (cast.age >= 0) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (const side of [-1, 1]) {
      const a = cast.angle + 0.34 * side
      ctx.lineTo(131 * Math.cos(a), 131 * Math.sin(a))
    }
    ctx.closePath()
    ctx.strokeStyle = '#caffaf96'
    ctx.fillStyle = '#83ff9357'
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
}
