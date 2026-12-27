import type { Options } from '../core/settings'
import { gua } from '../core/gua'
import { hasExit, pace, type Forecast } from './pressure'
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
  rock: [1.25, 1.25, 3.2, 150, 240],
  fault: [1.25, 0.7, 3.5, 220, 300],
  current: [1.2, 1.1, 4.5, 465, 435],
  gust: [1.1, 0.68, 4, 430, 420],
  spout: [0.88, 0.3, 3.8, 320, 310],
  thunder: [1.2, 1.02, 2.0, 85, 465],
  web: [1.02, 2.13, 1.45, 95, 415],
  trample: [0.95, 0.64, 2.0, 516, 418],
  needles: [0.97, 1.1, 1.8, 530, 490],
  breath: [1.18, 1.75, 1.33, 615, 562],
  mire: [1.25, 2.76, 1.12, 80, 590],
  rake: [1.17, 0.64, 1.35, 530, 504],
  hunt: [1.01, 0.61, 1.43, 526, 494],
  dive: [1.1, 0.48, 2.4, 510, 425],
  slam: [1.08, 0.36, 2.1, 244, 192],
  echo: [1.3, 1.65, 3.0, 610, 450],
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
      return 'dart'
    case 'kappa':
      return 'current'
    case 'harpy':
      return 'gust'
    case 'golem':
      return 'rock'
    case 'oni':
      return 'fault'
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
type Mind = { cooldown: number; cycle: number; cast?: Cast; ready?: number; follow?: number }
type Reservation = Forecast & { owner?: Enemy; heavy: boolean; name: string }
type Burn = Point & { age: number; angle: number; hit: boolean }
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

  hunt: 55,
}
const isRush = (m: Attack) => !!rushWidth[m]
// Heavy units can launch one delayed ground strike. Its destination is fixed at launch,
// so moving away works even when the attacker has already fallen.
const firstStrike = 18,
  impactRadius = 115,
  impactDelay = 1.2,
  sequence = 0.35,
  gap = 0.43,
  trailDelay = 1.1,
  trailLength = 252,
  trailWidth = 43

// 阵前盾卫放出锁路斩。落点、角度和宽度均在预警开始时确定，允许从空隙穿过。
type Lane = Point & { angle: number; width: number; delay: number }
const laneTell = 1.1,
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
const ink = '#a72721'
const marker = '#ffeac9'
// Keep the normal source point for knockback while identifying area hits in local replays.
const traceSource = (at: Point, kind: string) => ({ x: at.x, y: at.y, kind })
const protectedPath = '#0b7062'
const ember = '#d74323'
const impact = (age: number) => Math.abs(age) <= 0.055
const fires = (before: number, after: number, start = 0) => before < start && after >= start
const inside = (p: Point, o: Point, a: number, length: number, width: number) => {
  const dx = p.x - o.x,
    dy = p.y - o.y
  const c = Math.cos(a),
    s = Math.sin(a)
  return Math.abs(dx * c + dy * s) <= length && Math.abs(dy * c - dx * s) <= width
}
const blocksRay = (r: Lane, p: Point, age: number, radius: number) =>
  impact(age - r.delay) && inside(p, r, r.angle, laneReach + radius, r.width + radius)
const tell: Partial<Record<Attack | 'fire', [number, string]>> = {
  dive: [0, '线定后横移 · 落地反击'],
  echo: [1, '迎着双边缺口穿环'],
  fire: [2, '横切火痕 · 暂勿折返'],
  thunder: [3, '侧移避雷 · 等第一印熄灭'],
  gust: [4, '横风侧推 · 可借力移位'],
  current: [5, '穿过水流中缝'],
  rock: [6, '绕背击碎岩心'],
  fault: [7, '停在两道裂缝之间'],
}
const bossHint: Partial<Record<Attack, string>> = {
  gaze: '凝视 · 走出扇面以消退石化',
  vortex: '吞噬 · 先远离，再横移躲冲撞',
  mire: '毒池 · 数字小的先散',
  rake: '爪痕 · 两道错时结算',
  needles: '针雨 · 从扇面留白穿过',
}
const poolLife = (i: number) => 1.55 + i * 0.24
const banks = (move: 'fault' | 'current', p: Point, origin: Point, angle: number, age: number, r: number) => {
  const dx = p.x - origin.x,
    dy = p.y - origin.y
  const localX = dx * Math.cos(angle) + dy * Math.sin(angle)
  const side = dy * Math.cos(angle) - dx * Math.sin(angle)
  if (move === 'current')
    return (
      Math.abs(localX) < patterns.current[3] / 2 + r && Math.abs(side) < 155 + r && Math.abs(side) > 64 - r
    )
  return (
    Math.abs(localX) < patterns.fault[3] + r &&
    ((impact(age) && side > 64 - r && side < 224 + r) ||
      (impact(age - sequence) && side < r - 64 && side > -224 - r))
  )
}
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
    case 'rock':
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
  private trail?: Burn
  private nextTrail = 36
  private sentThunder = false
  private sentFire = false
  private retryLane = 60
  private lastElite = -10
  private firstBoss = false
  private reservations: Reservation[] = []
  private seen = new Set<string>()
  assistSeconds = 0
  lastTell = ''
  get threatCount() {
    return this.reservations.length
  }

  rockGuard(e: Enemy) {
    const c = this.minds.get(e)?.cast
    return c?.move === 'rock' && e.stun <= 0 && Math.cos(toward(e, this.g.p) - c.angle) >= 0
  }

  private announce(name: string, seconds: number, description?: string) {
    if (this.seen.has(name)) return
    this.seen.add(name)
    this.assistSeconds = Math.max(this.assistSeconds, seconds)
    const lesson = tell[name as Attack]
    if (lesson) {
      const a = gua[lesson[0]]
      this.lastTell = a.name + '为' + a.nature + ' · ' + lesson[1]
      this.g.message(this.lastTell)
    } else if (description) this.g.message(description)
  }

  private openSlot(heavy: boolean, owner?: Enemy) {
    const t = this.g.time
    if (this.firstBoss && owner?.rank !== 2) return false
    if (owner?.kind === 'harpy' && this.shots.some((s) => distance(s, this.g.p) < 255)) return false
    // Give a newly arrived elite first refusal, including the first 90 s wave.
    if (!owner?.rank && !this.final && milestones.some((mark) => t > mark - 2.6 && t < mark + 1.6))
      return false
    if (t < 90 && !this.final && this.reservations.length) return false
    let slots = 2
    for (const z of this.reservations) {
      if (heavy && z.heavy && --slots === 0) return false
      if ((!heavy && z.name === 'fire') || z.name === 'gust') return false
      if (
        owner?.kind === 'harpy' ||
        (owner?.rank &&
          z.owner?.rank &&
          Math.abs(patterns[pattern(owner.kind, this.minds.get(owner)!.cycle)][0] + z.clock.age) <
            (this.g.danger ? 0.58 : 0.78))
      )
        return false
    }
    return true
  }

  private reserve(zone: Reservation, advice?: string) {
    const g = this.g,
      windup = -zone.clock.age
    if (zone.owner?.rank && g.time + windup - this.lastElite < (g.danger ? 0.58 : 0.78)) return false
    if (zone.heavy && !hasExit(g, this.reservations, zone)) return false
    this.reservations.push(zone)
    g.trace?.('tell', {
      move: zone.name,
      kind: zone.owner?.kind ?? 'floor',
      windup,
      groups: this.threatCount,
    })
    if (zone.owner?.rank || !zone.owner)
      g.trace?.('lock', { move: zone.name, due: g.time + windup, x: g.p.x, y: g.p.y })
    this.announce(zone.name, windup, advice)
    return true
  }

  private refreshThreats() {
    for (let i = this.reservations.length - 1; i >= 0; i--) {
      const { owner, clock, name } = this.reservations[i]
      if (
        owner
          ? owner.hp > 0 && this.minds.get(owner)?.cast === clock
          : clock === this.trail || clock === this.lanes || clock === this.strike
      )
        continue
      if (owner && clock.age < 0) this.g.trace?.('interrupt', { move: name, kind: owner.kind })
      this.reservations.splice(i, 1)
    }
  }

  constructor(private g: World & { options?: Options }) {}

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
    const airborne = kind === 'harpy' && !this.final && g.time > 46 && e.id % 4 === 0
    if (rank || ranged || airborne || kind === 'golem' || kind === 'wyrm' || kind === 'oni') {
      this.minds.set(e, {
        cooldown: rank ? 0 : ranged || airborne ? 0.22 + rand() * 0.61 : 0.35 + rand() * 1.1,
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
    this.final = this.firstBoss = true
    this.reservations.length = 0
    this.assistSeconds = 0
    this.trail = undefined
    this.lastElite = -10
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
      // 按原有刷怪配额保留第一次示范的施法者，不额外加怪。
      const firstThunder = !this.sentThunder && g.time >= firstStrike
      const firstFire = !this.sentFire && g.time >= this.nextTrail
      if (!this.final && (firstThunder || firstFire)) {
        const pos = this.entry(true, this.heading ?? rand() * TAU)
        this.spawn(firstThunder ? choose(large) : 'wisp', pos.x, pos.y)
        if (firstThunder) this.sentThunder = true
        else this.sentFire = true
      } else this.spawn(randomMob())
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
          if (g.time >= 60) {
            mob.shield = mob.maxShield = Math.ceil(mob.hp * (1.3 + 1.7 * t))
            if (!i && g.time >= this.retryLane) this.lockLanes(mob)
          }
        } else if (i < n * 0.25) mob.speed *= 1.35 + 0.6 * t
      }
    }
    return false
  }

  private lockLanes(leader: Enemy) {
    const g = this.g,
      p = g.p
    if (
      this.strike ||
      this.lanes ||
      this.trail ||
      !this.openSlot(true) ||
      this.reservations.some((z) => z.owner?.rank)
    )
      return
    const angle = this.heading ?? toward(leader, p)
    const width = g.time < 240 ? 52 : 62
    const rays: Lane[] = [{ x: p.x, y: p.y, angle, width, delay: 0 }]
    if (g.time >= 180 || g.danger) {
      const center = offset(p, angle, this.heading === undefined ? 0 : 204)
      rays.push({ ...center, angle: angle + Math.PI / 2, width, delay: g.danger ? 0.45 : 0.6 })
    }
    const lane = { rays, age: -laneTell }
    if (
      !this.reserve(
        {
          clock: lane,
          heavy: true,
          name: rays.length > 1 ? 'cross' : 'lane',
          blocks: (at, t, r) => rays.some((ray) => blocksRay(ray, at, t, r)),
        },
        rays.length > 1 ? '交错锁路 · 先闪横线再回切' : '盾卫锁路 · 侧身避开红线',
      )
    )
      return
    this.lanes = lane
    this.laneWaves++
    this.retryLane = g.time + (g.time < 90 ? 14 : 6.5)
  }

  private cut(dt: number) {
    const lane = this.lanes
    if (!lane) return
    const { p } = this.g
    const before = lane.age
    lane.age += dt
    for (const r of lane.rays) {
      if (!fires(before, lane.age, r.delay)) continue
      this.g.trace?.('cast', { kind: 'floor', move: 'lane', delay: r.delay })
      if (blocksRay(r, p, r.delay, p.r)) {
        this.g.hurt(28, traceSource(r, 'lane'), 165)
      }
    }
    if (lane.age > lane.rays[lane.rays.length - 1].delay + 0.22) this.lanes = undefined
  }

  private marks(angle: number) {
    const g = this.g,
      p = g.p
    const lead = this.heading === undefined ? 172 : clamp(pace(g) * (impactDelay + sequence), 180, 315)
    const front = offset(p, angle, lead)
    const turn = (this.laneWaves + Math.floor(g.time / 10)) % 2 ? -1 : 1
    return [
      { x: p.x, y: p.y },
      front,
      g.danger ? offset(front, angle + (turn * Math.PI) / 2, 170) : offset(p, angle, lead * 0.5),
    ]
  }

  private thunderHits(before: number, age: number, marks: Point[], reach: number, damage: number) {
    const g = this.g
    for (let i = 0; i < marks.length; i++) {
      if (!fires(before, age, i * sequence)) continue
      g.trace?.('strike', { move: 'thunder', order: i + 1 })
      const mark = marks[i]
      if (distance(mark, g.p) < reach + g.p.r) g.hurt(damage, traceSource(mark, 'thunder'), 160)
      g.ring(mark, ember, reach, 0.23)
      g.particles(mark, ember, 10)
    }
  }

  private groundStrike(dt: number) {
    const g = this.g,
      p = g.p
    if (!this.final && !this.lanes && !this.strike && !this.trail && this.openSlot(true)) {
      if (!this.laneWaves && g.time >= this.retryLane) {
        const guard = g.enemies.find(
          (e) => e.hp > 0 && !e.rank && tierOf(e.kind) === 2 && distance(e, p) < 600,
        )
        if (guard) {
          guard.shield = guard.maxShield = guard.hp
          this.lockLanes(guard)
        }
      } else if (g.time >= this.nextTrail && g.time < 590) {
        const wisp = g.enemies.find(
          (e) => e.kind === 'wisp' && e.hp > 0 && e.stun <= 0 && distance(e, p) < 550,
        )
        if (wisp) {
          const angle = this.heading ?? toward(wisp, p)
          const fire = { ...offset(p, angle, -60), angle, age: -trailDelay, hit: false }
          if (
            this.reserve({
              name: 'fire',
              heavy: true,
              clock: fire,
              blocks: (at, age, r) =>
                age >= 0 && inside(at, fire, angle, trailLength / 2 + r, trailWidth + r),
            })
          ) {
            this.trail = fire
            this.nextTrail = g.time + 34
            g.ring(wisp, ember, 46, 0.45)
          }
        }
      } else if (g.time >= this.nextStrike) {
        const caster = g.enemies.find(
          (e) => tierOf(e.kind) === 2 && e.hp > 0 && e.stun <= 0 && distance(e, p) < 600,
        )
        if (caster) {
          const marks = this.marks(this.heading ?? toward(p, caster))
          const strike = { marks, age: -impactDelay }
          if (
            this.reserve({
              name: 'thunder',
              heavy: true,
              clock: strike,
              blocks: (at, age, r) =>
                marks.some((m, i) => impact(age - i * sequence) && distance(m, at) < impactRadius + r),
            })
          ) {
            this.strike = strike
            this.nextStrike = g.time + Math.max(5.2, 10 - (g.time - firstStrike) / 83)
            g.ring(caster, ember, 64, 0.48)
          }
        }
      }
    }
    if (this.strike) {
      const s = this.strike
      const before = s.age
      s.age += dt
      this.thunderHits(before, s.age, s.marks, impactRadius, g.time < 90 ? 19 : 27)
      if (s.age >= 2 * sequence + 0.32) this.strike = undefined
    }
    if (this.trail) {
      const fire = this.trail
      if (fires(fire.age, fire.age + dt)) g.trace?.('cast', { kind: 'wisp', move: 'fire' })
      fire.age += dt
      if (
        fire.age >= 0 &&
        !fire.hit &&
        inside(p, fire, fire.angle, trailLength / 2 + p.r, trailWidth + p.r)
      ) {
        fire.hit = true
        g.hurt(15, traceSource(fire, 'fire'), 100)
      }
      if (fire.age > 1.7) this.trail = undefined
    }
  }

  update(dt: number) {
    if (dt <= 0) return
    this.assistSeconds = Math.max(0, this.assistSeconds - dt)
    this.refreshThreats()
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
      // A locked attack cannot drift away from its warning because of knockback.
      if (this.minds.get(e)?.cast) e.kx = e.ky = 0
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
      if (this.firstBoss && e.rank === 1) continue
      if (e.stun > 0 && (!mind?.cast || e.stun > 0.35)) {
        // Cosmetic flinches never change the locked impact time. A long stun interrupts the cast.
        if (mind?.cast && e.stun > 0.35) {
          mind.cast = undefined
          if (e.rank === 2) this.firstBoss = false
          mind.cooldown = 0.68
        }
      } else if (!mind?.ready || g.time >= mind.ready) {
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
      if (!e.rank && !mind?.cast) this.separate(e, dt)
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

  private predict(e: Enemy, c: Cast, at: Point, age: number, r: number) {
    const { move, angle, marks } = c
    const [, duration, , reach] = patterns[move]
    if (age < -0.055 || age > duration + 0.05) return false
    if (move === 'thunder')
      return marks.some((m, i) => impact(age - i * sequence) && distance(m, at) < reach + r)
    if (move === 'rake')
      return [0, 1].some(
        (i) =>
          impact(age - i * sequence) && inside(at, marks[0], angle + (i * Math.PI) / 2, reach + r, 48 + r),
      )
    if (move === 'web' || move === 'mire')
      return marks.some((m, i) => (move !== 'mire' || age < poolLife(i)) && distance(m, at) < reach + r)
    if (move === 'current' || move === 'fault') return banks(move, at, marks[0], angle, age, r)
    if (move === 'vortex') return distance(at, maw(e)) < 48 + r
    const d = distance(at, e),
      angleDiff = toward(e, at) - angle
    if (move === 'echo')
      return Math.abs(d - (reach * age) / duration) < r + 22 && Math.cos(angleDiff) < Math.cos(gap)
    if (move === 'rock') return impact(age) && d < reach + r && Math.cos(angleDiff) >= 0
    if (isRush(move)) {
      const step = (reach * (Math.max(age, 0) - Math.max(0, c.age))) / duration
      return distance(at, offset(e, angle, step)) < size(move) + r + 22
    }
    if (move === 'slam' || move === 'gaze' || move === 'breath')
      return d < reach + r && Math.cos(angleDiff) > Math.cos(halfAngle(move))
    return false
  }

  private attack(e: Enemy, m: Mind, d: number, a: number, dt: number) {
    const g = this.g,
      p = g.p
    if (!m.cast) {
      m.cooldown -= dt
      const move = pattern(e.kind, m.cycle)
      if (m.cooldown > 0 || d > patterns[move][4]) return false
      const heavy = e.rank > 0 || (move !== 'dart' && move !== 'spout')
      if (!e.rank && (g.time < 32 || this.activeCasts >= (g.time >= 180 && !this.final ? 5 : 3))) return false
      if (!this.openSlot(heavy, e)) return false
      if (!this.final && this.heading !== undefined && (move === 'dart' || isRush(move))) {
        const lead = Math.min(d / 300, 1) * (move === 'dart' ? 0.87 : 0.64)
        a = Math.atan2(p.y + this.velocity.y * lead - e.y, p.x + this.velocity.x * lead - e.x)
      }
      const marks: Point[] = []
      if (move === 'rake' || move === 'web' || move === 'mire' || move === 'fault')
        marks.push({ x: p.x, y: p.y })
      if (move === 'thunder') marks.push(...this.marks(this.heading ?? a))
      if (move === 'web') for (const sign of [-1, 1]) marks.push(offset(p, a + (sign * Math.PI) / 2, 179))
      if (move === 'mire') for (let i = 0; i < 5; i++) marks.push(offset(p, a + (i * TAU) / 5, 185))
      if (move === 'current' || move === 'gust') marks.push(offset(e, a, patterns[move][3] / 2))
      if (move === 'fault') a = this.heading ?? a
      if (move === 'echo') a += (m.cycle % 2 ? -1 : 1) * 0.56
      if (move === 'charge' && m.follow !== undefined) a = m.follow
      const cast = { move, angle: a, age: -patterns[move][0], hit: false, fired: 0, marks }
      if (
        !this.reserve(
          {
            clock: cast,
            owner: e,
            heavy,
            name: move,
            blocks: (at, age, r) => this.predict(e, cast, at, age, r),
          },
          bossHint[move],
        )
      ) {
        m.cooldown = 0.16
        return false
      }
      if (!e.rank) this.activeCasts++
      m.cast = cast
      e.kx = e.ky = 0
    }
    const c = m.cast,
      move = c.move
    const [, duration, recovery, reach] = patterns[move]
    const before = c.age
    c.age += dt
    if (move === 'dive' && g.danger && m.cycle > 0 && fires(before, c.age, -0.8)) {
      c.angle = a
      g.trace?.('lock', { move, angle: c.angle, due: g.time - c.age })
    }
    if (move === 'rock' && !this.rockGuard(e) && d < reach + 30) {
      m.cast = undefined
      e.shield = 0
      e.stun = 1.6
      m.cooldown = 1.0
      g.ring(e, protectedPath, 135, 0.42)
      g.message('绕背破岩 · 巨像失衡')
      return true
    }
    if (c.age < 0) return true
    if (before < 0) {
      if (e.rank) this.lastElite = g.time
      g.trace?.('cast', { kind: e.kind, move, cycle: m.cycle })
    }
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
        g.hurt(move === 'charge' || move === 'hunt' ? 26 : 18, e, 355)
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
    } else if (move === 'thunder') {
      this.thunderHits(before, c.age, c.marks, reach, 21)
    } else if (move === 'rock' && before < 0 && d < reach + p.r && Math.cos(a - c.angle) >= 0) {
      g.hurt(17, e, 220)
    } else if (move === 'current' || move === 'fault') {
      // The ±55ms tolerance is only for route sampling. Damage is edge-triggered.
      if (
        !c.hit &&
        (move === 'current' || fires(before, c.age) || fires(before, c.age, sequence)) &&
        banks(move, p, c.marks[0], c.angle, c.age, p.r)
      ) {
        c.hit = true
        if (move === 'current') p.slow = Math.max(p.slow, 0.65)
        g.hurt(move === 'current' ? 11 : 17, e, 88)
      }
    } else if (move === 'gust' && inside(p, c.marks[0], c.angle, reach / 2 + p.r, 68 + p.r)) {
      const dir = c.angle + ((e.id % 2 ? 1 : -1) * Math.PI) / 2
      p.x += step * 168 * Math.cos(dir)
      p.y += step * 168 * Math.sin(dir)
    } else if (move === 'web' || move === 'mire') {
      // Crossing the edge is survivable; remaining inside the venom causes periodic damage.
      if (
        c.marks.some((mark, i) => distance(mark, p) < reach + p.r && (move !== 'mire' || c.age < poolLife(i)))
      ) {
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
    } else if (move === 'rake') {
      for (let i = 0; i < 2; i++)
        if (fires(before, c.age, i * sequence)) {
          if (inside(p, c.marks[0], c.angle + (i * Math.PI) / 2, reach + p.r, 48 + p.r)) g.hurt(28, e, 310)
          g.shake(5)
          g.particles(c.marks[0], tint(move), 12)
        }
    } else if (move === 'dart' && before < 0) {
      this.shoot(e, 'shard', c.angle, 252 + Math.min(110, g.time * 0.3))
    } else if (move === 'spout' && before < 0) {
      for (let i = -1; i <= 1; i++) this.shoot(e, 'tide', c.angle + i * 0.19, 197)
    } else if (move === 'needles') {
      while (c.fired < 3 && c.age >= c.fired * 0.38) {
        const odd = c.fired % 2
        for (let i = -3 + odd * 0.5; i <= 3; i++) {
          if (Math.abs(i - (m.cycle % 2 ? 1 : -1)) <= 0.5) continue
          this.shoot(e, 'needle', c.angle + i * 0.22, 208 + 12 * c.fired)
        }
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
      if (fires(before, c.age, duration - 0.72)) {
        m.follow = c.angle = a
        g.trace?.('lock', { move: 'charge', angle: a })
      }
      const gravity = maw(e)
      const suction = 1 - 0.58 * Math.min(1, distance(p, gravity) / reach)
      if (d < reach) pull(p, gravity, 212 * suction * step)
      for (const mob of g.enemies) {
        if (mob.rank === 0 && mob.hp > 0 && distance(mob, gravity) < reach) pull(mob, gravity, 322 * step)
      }
      if (distance(p, gravity) < 48) g.hurt(21, traceSource(gravity, 'vortex'), 145)
    } else if (move === 'echo') {
      if (before < 0) {
        const count = Math.min(5, 10 - g.enemies.filter((other) => other.phantom && other.hp > 0).length)
        for (let i = 0; i < count; i++) {
          const pos = offset(e, (i * TAU) / 5 + c.angle, 89)
          const copy = this.spawn('harpy', pos.x, pos.y)
          this.minds.delete(copy)
          copy.kind = 'siren'
          copy.phantom = true
          copy.speed = 166
          copy.r = 21
        }
      }
      if (
        !c.hit &&
        Math.abs(d - (reach * c.age) / duration) < p.r + 13 &&
        Math.cos(a - c.angle) < Math.cos(gap)
      ) {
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
      if (e.rank === 2) this.firstBoss = false
      if (move === 'dive') m.ready = g.time + (g.danger ? 0.78 : 1.0)
      m.cooldown =
        move === 'vortex' ? 0 : recovery * (1 - Math.min(0.24, g.time / 2500)) * (g.danger ? 0.9 : 1)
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
        g.hurt(s.kind === 'crack' ? 18 : s.kind === 'tide' ? 11 : 14, traceSource(s.last, s.kind), 96)
        g.particles(s, shotColors[s.kind], 5)
      }
      if (hit || s.age > (s.kind === 'crack' ? 2.15 : 4.7) || (g.arena && distance(s, g.arena) > g.arena.r)) {
        this.shots.splice(i, 1)
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, over: boolean) {
    ctx.save()
    const simple = this.g.options?.fx === 'minimal' || this.g.options?.reduced === true
    if (over) {
      for (const e of this.g.enemies) {
        if (!e.rank && e.shield > 0 && e.hp > 0) drawGuard(ctx, e)
        if (e.rank !== 2 || e.hp <= 0 || e.stun > 0.35) continue
        const cast = this.minds.get(e)?.cast
        if (!simple && cast?.move === 'vortex') drawMaw(ctx, e, cast.age)
        if (cast?.move === 'gaze') drawEyes(ctx, e, cast)
      }
      if (this.lanes) for (const r of this.lanes.rays) drawLane(ctx, r, this.lanes.age - r.delay)
      if (this.strike) drawThunder(ctx, this.strike.marks, this.strike.age, impactRadius, simple)
      if (this.trail) drawTrail(ctx, this.trail)
      for (const s of this.shots) drawShot(ctx, s)
    } else {
      for (const e of this.g.enemies) {
        if (e.hp <= 0 || e.stun > 0.35) continue
        const m = this.minds.get(e)
        if (m?.cast) drawCast(ctx, e, m.cast, m.cycle, this.g.danger, simple)
      }
    }
    ctx.restore()
  }
}

type Canvas = CanvasRenderingContext2D
function stamp(c: Canvas, at: Point, id: number) {
  const lines = gua[id].lines
  c.save()
  c.translate(at.x, at.y)
  c.fillStyle = ink
  c.fillRect(-21, -17, 42, 34)
  c.strokeStyle = c.fillStyle = marker
  c.lineWidth = 1.5
  c.strokeRect(-20, -16, 40, 32)
  for (let i = 0; i < 3; i++) {
    const y = i * 8 - 10
    if (lines[i] === '1') c.fillRect(-15, y, 30, 5)
    else for (const x of [-15, 4]) c.fillRect(x, y, 11, 5)
  }
  c.restore()
}

function numberTag(c: Canvas, x: number, y: number, n: number) {
  c.save()
  c.translate(x, y)
  c.globalAlpha = 1
  c.fillStyle = ink
  c.fillRect(-10, -12, 20, 24)
  c.fillStyle = marker
  c.font = 'bold 19px sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(String(n), 0, 0)
  c.restore()
}

function drawThunder(c: Canvas, marks: Point[], age: number, r: number, simple: boolean) {
  marks.forEach((mark, i) => {
    const t = age - i * sequence
    if (t > 0.32) return
    c.save()
    c.translate(mark.x, mark.y)
    c.fillStyle = c.strokeStyle = t < 0 ? ink : ember
    c.lineWidth = 3
    if (simple && t >= 0) {
      c.lineWidth = 5
      circle(c, r)
      c.stroke()
    } else drawMark(c, 'thunder', r, t >= 0, t < 0 ? 1 + t / (impactDelay + i * sequence) : t / 0.32, 1, t)
    if (t < 0) numberTag(c, 0, -r * 0.62, i + 1)
    c.restore()
  })
  if (age < 0) stamp(c, offset(marks[0], -Math.PI / 2, r + 18), 3)
}

/** Select the same collision rectangle for the ink hatching, locking stroke
 * and lingering mark. Insets show which phase of a multi-hit attack is live. */
function band(c: Canvas, x: number, y: number, w: number, h: number, t: number, delay: number) {
  c.save()
  c.translate(x, y)
  c.fillStyle = c.strokeStyle = t < 0 ? ink : ember
  c.globalAlpha = t < 0 ? 0.16 : 0.36
  c.fillRect(-w, -h, w * 2, h * 2)
  c.globalAlpha = 0.9
  c.lineWidth = 3
  c.strokeRect(-w, -h, w * 2, h * 2)
  c.beginPath()
  c.rect(-w, -h, w * 2, h * 2)
  c.clip()
  c.globalAlpha = 0.48
  c.lineWidth = 1.5
  c.beginPath()
  for (let dx = -w - h; dx < w + h; dx += 23) {
    c.moveTo(dx - h, -h)
    c.lineTo(dx + h, h)
  }
  c.stroke()
  c.globalAlpha = 0.96
  const lead = w * clamp(1 + t / delay, 0, 1)
  c.fillRect(-lead, -2, lead * 2, 4)
  c.restore()
}

function drawTrail(c: Canvas, fire: Burn) {
  c.save()
  c.translate(fire.x, fire.y)
  c.rotate(fire.angle)
  band(c, 0, 0, trailLength / 2, trailWidth, fire.age, trailDelay)
  if (fire.age >= 0) {
    c.strokeStyle = marker
    c.lineWidth = 4
    c.beginPath()
    for (let i = 0; i <= 32; i++)
      c.lineTo((i / 32 - 0.5) * trailLength, Math.sin(i * 2.13 + fire.age * 9) * 16)
    c.stroke()
  }
  c.restore()
  if (fire.age < 0) stamp(c, offset(fire, fire.angle + Math.PI, trailLength / 2), 2)
}

function drawBanks(c: Canvas, e: Enemy, cast: Cast) {
  const { move, age, angle, marks } = cast
  const [delay, , , length] = patterns[move]
  c.save()
  c.translate(marks[0].x, marks[0].y)
  c.rotate(angle)
  if (move === 'gust') {
    const sign = e.id % 2 ? 1 : -1
    band(c, 0, 0, length / 2, 68, age, delay)
    c.lineWidth = 4
    c.strokeStyle = ink
    for (let x = -180; x <= 180; x += 54) {
      const y = sign * (((age * 100 + 200) % 80) - 40)
      c.beginPath()
      c.moveTo(x - 13, y - 8 * sign)
      c.lineTo(x, y + 8 * sign)
      c.lineTo(x + 13, y - 8 * sign)
      c.stroke()
    }
  } else {
    const river = move === 'current'
    const half = river ? length / 2 : length
    for (const sign of [-1, 1]) {
      const lag = river || sign === 1 ? 0 : sequence
      if (river || age - lag < 0.25) {
        band(c, 0, sign * (river ? 109.5 : 144), half, river ? 45.5 : 80, age - lag, delay + lag)
        if (river) {
          c.strokeStyle = age < 0 ? ink : marker
          c.lineWidth = 3
          c.beginPath()
          for (let x = -half; x <= half; x += 4) c.lineTo(x, sign * 112 + Math.sin(x * 0.036 - age * 5) * 15)
          c.stroke()
        }
      }
      c.save()
      c.lineWidth = 4
      c.strokeStyle = protectedPath
      c.setLineDash([9, 8])
      c.lineDashOffset = -age * 34
      c.beginPath()
      c.moveTo(-half, sign * 55)
      c.lineTo(half, sign * 55)
      c.stroke()
      c.restore()
    }
  }
  c.restore()
}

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
  if (age > 0.22) return
  const active = age >= 0
  const progress = active ? 1 - age / 0.22 : 1 + age / (laneTell + r.delay)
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
  ctx.strokeStyle = '#6f171cba'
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

function drawCast(ctx: Canvas, e: Enemy, cast: Cast, cycle: number, danger: boolean, simple: boolean) {
  const { move, age, angle } = cast
  const [wind, duration, , r] = patterns[move]
  const active = age >= 0,
    progress = active ? Math.min(age / duration, 1) : 1 + age / wind
  const color = active ? tint(move) : ink
  const lesson = tell[move]
  if (lesson && !e.rank && !active) stamp(ctx, { x: e.x, y: e.y - e.r * 3.2 }, lesson[0])
  if (move === 'thunder') return drawThunder(ctx, cast.marks, age, r, simple)
  if (move === 'gust' || move === 'current' || move === 'fault') return drawBanks(ctx, e, cast)
  ctx.save()
  ctx.translate(e.x, e.y)
  ctx.rotate(angle)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 3
  const pulse = simple ? 0.5 : 0.5 + 0.5 * Math.sin(age * 21)
  const opacity = active ? 1 : 0.34 + progress * 0.43 + pulse * 0.19

  if (cast.marks.length) {
    // Draw from immutable world points. These same coordinates drive collision.
    ctx.rotate(-angle)
    cast.marks.forEach((mark, i) => {
      if (move === 'mire' && age >= poolLife(i)) return
      ctx.save()
      ctx.translate(mark.x - e.x, mark.y - e.y)
      if (move === 'rake') drawRake(ctx, angle, r, age, opacity)
      else {
        drawMark(ctx, move, r, active, move === 'mire' && active ? age / poolLife(i) : progress, opacity, age)
        if (move === 'mire') numberTag(ctx, 0, -r * 0.55, i + 1)
      }
      ctx.restore()
    })
  } else if (move === 'rock') {
    ctx.lineWidth = 4
    ctx.strokeStyle = ink
    ctx.globalAlpha = active ? 0.4 : 0.2
    ctx.beginPath()
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.stroke()
    ctx.strokeStyle = '#6b4835'
    ctx.lineWidth = 13
    ctx.setLineDash([18, 4])
    ctx.beginPath()
    ctx.arc(0, 0, 55, -1.45, 1.45)
    ctx.stroke()
    ctx.fillStyle = protectedPath
    ctx.translate(-48, 0)
    ctx.rotate(Math.PI / 4)
    ctx.fillRect(-12, -12, 24, 24)
    ctx.fillStyle = marker
    ctx.fillRect(-6, -6, 12, 12)
  } else if (move === 'dart') {
    ctx.globalAlpha = active ? 1 - progress : opacity
    ctx.strokeStyle = ink
    ctx.lineWidth = active ? 3 : 3.5
    ctx.setLineDash([8, 6])
    ctx.lineDashOffset = simple ? 0 : -age * 175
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
    const locked = !danger || !cycle || move !== 'dive' || age >= -0.8
    ctx.lineWidth = locked ? 4 : 2
    if (!locked) ctx.setLineDash([14, 7])
    ctx.lineDashOffset = -age * 180
    ctx.strokeRect(0, -width, len, width * 2)
    ctx.setLineDash([])
    ctx.lineWidth = 4
    for (let x = 0; x < len; x += 64) {
      const x1 = x + (simple ? 7 : ((age + 4) * 182) % 64)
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
    if (move === 'gaze' || move === 'breath' || move === 'needles') {
      ctx.save()
      ctx.lineWidth = 5
      ctx.strokeStyle = protectedPath
      const safe = move === 'needles' ? [(cycle % 2 ? 1 : -1) * 0.22] : [span + 0.06, -span - 0.06]
      for (const a of safe) {
        ctx.beginPath()
        ctx.moveTo(38 * Math.cos(a), 38 * Math.sin(a))
        ctx.lineTo(r * Math.cos(a), r * Math.sin(a))
        ctx.stroke()
      }
      ctx.restore()
    }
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
    if (!simple && active && move === 'breath') {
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
    if (!simple && active && move === 'gaze') {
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
  } else if (move === 'echo') {
    const radius = active ? r * progress : 105 + progress * 75
    ctx.strokeStyle = ink
    ctx.globalAlpha = active ? 1 : 0.78
    ctx.lineWidth = 4
    if (!active) ctx.setLineDash([9, 7])
    for (let i = 0; i < (active ? 3 : 1); i++) {
      ctx.beginPath()
      ctx.arc(0, 0, Math.max(1, radius - 10 * i), gap, TAU - gap)
      ctx.stroke()
    }
    ctx.setLineDash([])
    for (const sign of [-1, 1]) {
      ctx.save()
      ctx.rotate(gap * sign)
      ctx.lineWidth = 6
      ctx.strokeStyle = protectedPath
      ctx.beginPath()
      ctx.moveTo(active ? Math.max(0, radius - 41) : 48, 0)
      ctx.lineTo(active ? radius + 19 : 335, 0)
      ctx.stroke()
      ctx.lineWidth = 2
      ctx.strokeStyle = marker
      ctx.stroke()
      ctx.restore()
    }
  } else {
    ctx.rotate(-angle)
    if (move === 'vortex') ctx.translate(0, -57)
    const radius = move === 'vortex' ? 215 : 118
    ctx.globalAlpha = opacity
    if (!simple) ctx.rotate(age * 1.44)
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
    if (move === 'vortex') {
      if (!simple) drawVortex(ctx, age, active)
      else {
        ctx.fillStyle = ink
        circle(ctx, 48)
        ctx.fill()
        for (let i = 0; i < 8; i++) {
          ctx.rotate(Math.PI / 4)
          ctx.beginPath()
          ctx.moveTo(95, -10)
          ctx.lineTo(78, 0)
          ctx.lineTo(95, 10)
          ctx.stroke()
        }
      }
    }
  }
  ctx.restore()
  if (move === 'vortex' && age >= duration - 0.72) {
    ctx.save()
    ctx.translate(e.x, e.y)
    ctx.rotate(angle)
    band(ctx, patterns.charge[3] / 2, 0, patterns.charge[3] / 2, size('charge'), age - duration, 0.72)
    ctx.restore()
  }
}

// The claws cover two perpendicular lanes. Players can escape through any quadrant.
function drawRake(ctx: Canvas, angle: number, r: number, age: number, opacity: number) {
  ctx.rotate(angle)
  for (let arm = 0; arm < 2; arm++) {
    const t = age - arm * sequence
    const active = t >= 0,
      progress = active ? t / 0.25 : 1 + t / (patterns.rake[0] + arm * sequence)
    if (t > 0.25) {
      ctx.rotate(Math.PI / 2)
      continue
    }
    ctx.strokeStyle = ctx.fillStyle = active ? ember : ink
    ctx.lineWidth = arm === 0 || age >= 0 ? 4 : 2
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
    if (!active) numberTag(ctx, 172, 0, arm + 1)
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
    if (active) {
      ctx.save()
      ctx.strokeStyle = ink
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.arc(0, 0, r - 2, -Math.PI / 2, TAU * remain - Math.PI / 2)
      ctx.stroke()
      ctx.restore()
    }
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
