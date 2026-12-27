import { gua, hex } from '../core/gua'
import type { Game } from '../core/game'
import type { Point, Enemy } from '../core/model'
import type { Effect } from './arsenal'

type Brush = 'sigil' | 'frost' | 'blast' | 'ring' | 'lotus'
type Mark = (enemy: Enemy) => void
type Echo = (cast: Invocation) => void
type Technique = readonly [name: string, hint: string, invoke?: Echo]
const pi = Math.PI
const pos = (p: Point) => ({ x: p.x, y: p.y })
const freeze: Mark = (e) => {
  e.slow = Math.max(1.5, e.slow)
  e.stun = Math.max(e.rank ? 0.1 : 0.62, e.stun)
}
const halt: Mark = (e) => {
  e.stun = Math.max(e.rank ? 0.08 : 0.45, e.stun)
}
const chill: Mark = (e) => {
  e.slow = Math.max(1.9, e.slow)
}
const broken: Mark = (e) => {
  e.stun = Math.max(e.stun, e.rank ? 0.15 : 0.9)
}
const offset = (p: Point, a: number, length: number) => ({
  x: p.x + Math.cos(a) * length,
  y: p.y + Math.sin(a) * length,
})
const toward = (p: Point, q: Point) => Math.atan2(q.y - p.y, q.x - p.x)

// 一次显卦仅截取少量锚点，延时招式不保留整批敌人。招式伤害不递归触发普通弹道效果。
class Invocation {
  readonly origin: Point
  readonly front: number
  readonly mark: Enemy
  readonly far: Enemy
  readonly nearest: Enemy
  readonly tint: string
  readonly live: Point
  readonly fire: Mark
  readonly range: number
  constructor(
    readonly g: Game,
    private upper: number,
    lower: number,
    private power: number,
    targets: Enemy[],
    readonly after: (delay: number, run: () => void) => void,
    readonly heal: (n: number) => void,
  ) {
    this.live = g.p
    this.origin = pos(g.p)
    this.nearest = targets[0]
    this.far = targets[targets.length - 1]
    this.mark = targets.find((e) => e.rank === 2) ?? targets.find((e) => e.rank > 0) ?? this.nearest
    this.front = toward(g.p, this.mark)
    this.tint = gua[lower].color
    this.range = g.bonus.range
    this.fire = (e) => {
      e.burn = Math.max(2.6, e.burn)
      e.burnSource = upper
    }
  }
  point(p: Point, angle: number, length: number) {
    return offset(p, angle, length * this.range)
  }
  private paint(p: Point, kind: Effect['kind'], r: number, end?: Point) {
    const effects = this.g.effects
    if (effects.length >= 120) return
    effects.push({
      x: p.x,
      y: p.y,
      kind,
      r,
      color: this.tint,
      life: 0.36,
      ttl: 0.36,
      end: end ? pos(end) : undefined,
    })
  }
  hit(e: Enemy, factor: number, mark?: Mark, pierce = 1) {
    if (e.hp <= 0 || this.g.phase !== 'fight') return
    mark?.(e)
    if (factor > 0) this.g.hit(e, this.power * factor, this.upper, 0, pierce)
  }
  area(center: Point, size: number, kind: Brush, damage: number, mark?: Mark, pierce = 1) {
    const r = size * this.range
    this.paint(center, kind, r)
    let n = 0
    for (const e of this.g.enemies) {
      if (e.hp > 0 && (e.x - center.x) ** 2 + (e.y - center.y) ** 2 <= (r + e.r) ** 2) {
        this.hit(e, damage, mark, pierce)
        n++
      }
    }
    return n
  }
  // 按线段到圆心的最短距离结算。渲染和命中沿同一条路径。
  beam(a: Point, b: Point, damage: number, mark?: Mark, lightning = false) {
    this.paint(a, lightning ? 'bolt' : 'vine', 0, b)
    const dx = b.x - a.x,
      dy = b.y - a.y,
      length = dx * dx + dy * dy || 1
    let n = 0
    for (const e of this.g.enemies) {
      if (e.hp <= 0) continue
      const x = e.x - a.x,
        y = e.y - a.y,
        t = Math.max(0, Math.min(1, (x * dx + y * dy) / length))
      if ((x - t * dx) ** 2 + (y - t * dy) ** 2 <= (22 * this.range + e.r) ** 2) {
        this.hit(e, damage, mark)
        n++
      }
    }
    return n
  }
  bolt(p: Point, radius: number, damage: number, mark?: Mark) {
    this.paint({ x: p.x + 12, y: p.y - 320 }, 'bolt', 0, p)
    this.area(p, radius, 'blast', damage, mark)
  }
  repel(center: Point, force: number): Mark {
    return (e) => {
      if (e.rank === 0) this.g.knock(e, center, force)
    }
  }
}

// 按通行卦序列出招式。连续攻击、回旋轨道、破盾、格挡等随武器结算的招式
// 在 Arsenal 对应命中位置实现，不重复施放。其余招式每次显卦触发一次。
const scroll: Record<number, Technique> = {
  1: ['万剑归宗', '飞剑从四面围攻强敌，穿透后排。'],
  2: ['重峦叠震', '地震先聚怪，再次重压眩晕。'],
  3: [
    '春雷破土',
    '水环内埋下三枚雷种，依次炸开。',
    (c) => {
      for (let i = 0; i < 3; i++) {
        const point = c.point(c.origin, c.front + (2 * pi * i) / 3, 143)
        c.area(point, 45, 'frost', 0, chill)
        c.after(0.3 + 0.19 * i, () => c.bolt(point, 108, 1.35, halt))
      }
    },
  ],
  4: [
    '破岩涌泉',
    '拳下涌出冰泉，冻住敌人后碎冰破盾。',
    (c) => {
      const spring = pos(c.mark)
      c.area(spring, 145, 'frost', 0.65, freeze)
      c.after(0.36, () => c.area(spring, 158, 'sigil', 1.7, broken, 6))
    },
  ],
  5: [
    '待雨成霜',
    '雨云追踪强敌，三次落雨后冻住一片。',
    (c) => {
      for (let i = 0; i < 3; i++)
        c.after(i * 0.35, () => c.area(c.mark, 132, 'frost', 0.6, i === 2 ? freeze : chill))
    },
  ],
  6: [
    '对剑裁决',
    '双剑从强敌两侧对穿，交锋处冰封。',
    (c) => {
      const a = c.point(c.mark, c.front + pi / 2, 254),
        b = c.point(c.mark, c.front - pi / 2, 254)
      c.beam(a, c.mark, 1.25, chill)
      c.beam(b, c.mark, 1.25, chill)
      c.area(c.mark, 122, 'frost', 0.9, freeze)
    },
  ],
  7: [
    '列阵进军',
    '三列冰阵向前碾过，沿途冻结敌人。',
    (c) => {
      for (let i = 0; i < 3; i++) {
        const point = c.point(c.origin, c.front + pi / 2, (i - 1) * 100)
        c.after(i * 0.13, () => c.beam(point, c.point(point, c.front, 388), 1.58, freeze))
      }
    },
  ],
  8: [
    '百川归海',
    '远近两个水眼相连，把沿途小怪吸向中点。',
    (c) => {
      const a = pos(c.nearest),
        b = pos(c.far),
        mid = { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 }
      c.beam(a, b, 0.96, c.repel(mid, -670))
      c.after(0.25, () => c.area(mid, 144, 'frost', 1.15, halt))
    },
  ],
  9: [
    '蓄风成刃',
    '三道风刃围住强敌，蓄力后合击。',
    (c) => {
      for (let j = 0; j < 3; j++) {
        const from = c.point(c.mark, c.front + (j * 2 * pi) / 3, 177)
        c.area(from, 50, 'ring', 0.4)
        c.after(0.36, () => c.beam(from, c.mark, 1.12))
      }
    },
  ],
  10: [
    '踏剑留痕',
    '脚下留下剑印，延时绞杀并按命中数回血。',
    (c) => {
      c.area(c.origin, 128, 'ring', 0, chill)
      c.after(0.55, () => c.heal(Math.min(4, c.area(c.origin, 150, 'lotus', 1.55))))
    },
  ],
  11: ['天地合流', '引力牵引全屏小怪，地震聚歼并定期补盾。'],
  12: ['天地隔绝', '飞剑把远敌聚在落点，剑阵推开近敌。'],
  13: [
    '同袍合击',
    '强敌与远敌之间燃起一道火墙，二次追斩。',
    (c) => {
      c.beam(c.mark, c.far, 1, c.fire)
      c.after(0.33, () => c.beam(c.far, c.mark, 1.3, c.fire))
    },
  ],
  14: [
    '日轮灼心',
    '烈日锁定强敌，敌人生命越高，灼击越重。',
    (c) => {
      c.area(c.mark, 145, 'blast', 1, c.fire)
      c.hit(c.mark, 1 + (3 * Math.max(0, c.mark.hp)) / c.mark.maxHp)
    },
  ],
  15: [
    '藏锋护身',
    '生命越低，护身地震波越广，推开近敌。',
    (c) => {
      c.area(c.origin, 155 + 205 * (1 - c.g.p.hp / c.g.p.maxHp), 'sigil', 1, c.repel(c.origin, 780))
    },
  ],
  16: [
    '鼓震四方',
    '随脚步敲响三次雷鼓，末击震晕敌人。',
    (c) => {
      for (let i = 0; i < 3; i++)
        c.after(0.29 * i, () => c.area(c.live, 145 + 38 * i, 'ring', 0.54, i === 2 ? halt : undefined))
    },
  ],
  17: [
    '如影随声',
    '落雷连续追击最近的敌人，击杀后转移。',
    (c) => {
      for (let i = 0; i < 4; i++)
        c.after(i * 0.21, () => {
          let best = 420 * c.range,
            prey: Enemy | undefined
          for (const e of c.g.enemies)
            if (e.hp > 0) {
              const d = Math.hypot(e.x - c.live.x, e.y - c.live.y)
              if (d < best) {
                best = d
                prey = e
              }
            }
          if (prey) c.bolt(prey, 77, 0.9)
        })
    },
  ],
  18: [
    '蛊风传伤',
    '拳风寄生在近敌身上，延时扩散到周围。',
    (c) => {
      c.hit(c.nearest, 1, chill)
      c.after(0.52, () => c.area(c.nearest, 135, 'lotus', 1.15, c.fire))
    },
  ],
  19: [
    '涌泉济身',
    '地震吸取近敌气血，命中越多回血越多。',
    (c) => {
      const count = c.area(c.live, 207, 'lotus', 0.88)
      c.heal(Math.min(5, Math.ceil(count / 3)))
    },
  ],
  20: [
    '高台远望',
    '锁定最远敌人，长风一路把敌人卷向远处。',
    (c) => {
      c.beam(c.origin, c.far, 1.8, c.repel(c.far, -640))
      c.after(0.27, () => c.area(c.far, 123, 'sigil', 1))
    },
  ],
  21: [
    '雷火碎甲',
    '雷击优先劈盾，打碎护盾后再爆一次。',
    (c) => {
      const target =
        c.g.enemies.find(
          (e) => e.hp > 0 && e.shield > 0 && Math.hypot(e.x - c.live.x, e.y - c.live.y) < 560 * c.range,
        ) ?? c.mark
      const had = target.shield > 0
      c.hit(target, 2.5, c.fire, 7)
      c.bolt(target, 103, 0.85)
      if (had && target.shield <= 0) c.area(target, 224, 'blast', 2.5, c.fire)
    },
  ],
  22: [
    '火纹绕山',
    '拳风在外圈烙下六朵火纹，拦截后排。',
    (c) => {
      for (let i = 0; i < 6; i++)
        c.area(c.point(c.origin, c.front + (i * pi) / 3, 227), 108, 'blast', 1, c.fire)
    },
  ],
  23: [
    '层层剥甲',
    '连打三拳削盾，最后一拳震退周围小怪。',
    (c) => {
      for (let i = 0; i < 3; i++)
        c.after(0.16 * i, () => {
          c.hit(c.mark, 1, undefined, 4)
          c.area(c.mark, 96, 'sigil', 0.4, i === 2 ? c.repel(c.mark, 650) : undefined)
        })
    },
  ],
  24: [
    '一阳来复',
    '地雷原处炸开，再向你当前位置折返。',
    (c) => {
      c.bolt(c.origin, 154, 0.85)
      c.after(0.71, () => {
        c.beam(c.origin, c.live, 1.45, halt, true)
        c.bolt(c.live, 145, 0.89)
      })
    },
  ],
  25: [
    '惊雷无妄',
    '剑阵同时召雷，打击近敌、远敌和强敌。',
    (c) => {
      for (const e of new Set([c.nearest, c.far, c.mark])) c.bolt(e, 107, 1.4, halt)
    },
  ],
  26: [
    '蓄势崩山',
    '站定蓄力，下一记崩山拳重击强敌并破盾。',
    (c) => {
      const stored = !c.g.p.moving
      c.after(0.24, () =>
        c.area(c.mark, stored ? 144 : 98, 'sigil', stored ? 2.5 : 1.15, halt, stored ? 5 : 2),
      )
    },
  ],
  27: [
    '雷鸣养气',
    '雷拳击中强敌就回血，目标带盾时翻倍。',
    (c) => {
      c.heal(c.mark.shield > 0 ? 4 : 2)
      c.beam(c.live, c.mark, 1.5, halt, true)
    },
  ],
  28: [
    '大泡压顶',
    '巨型音泡吸入小怪，破裂时向外震飞。',
    (c) => {
      const p = pos(c.mark)
      c.area(p, 210, 'ring', 0.52, c.repel(p, -670))
      c.after(0.39, () => c.area(p, 162, 'lotus', 1.8, c.repel(p, 580)))
    },
  ],
  29: ['双潮凝冰', '内外两道寒潮，连续命中冻结敌人。'],
  30: ['双翼焚天', '火羽前后齐射，落点再次爆燃。'],
  31: [
    '双印感应',
    '音泡在远近两处结印，同时定住两群敌人。',
    (c) => {
      for (const e of [c.nearest, c.far]) c.area(e, 117, 'lotus', 1.35, broken)
    },
  ],
  32: ['长风鸣雷', '感电风暴覆盖全屏，连击越久越强。'],
  33: [
    '退步藏剑',
    '留下一道横向剑壁，定住追兵。',
    (c) => {
      const a = c.g.heading + pi / 2,
        p = c.point(c.origin, c.g.heading, -108)
      for (let i = 0; i < 3; i++)
        c.after(i * 0.4, () => c.beam(c.point(p, a, -175), c.point(p, a, 175), 0.75, halt))
    },
  ],
  34: [
    '壮雷开道',
    '一道粗雷贯穿强敌，将沿途小怪推向两边。',
    (c) => {
      const n = c.point(c.origin, c.front, 590)
      c.beam(
        c.origin,
        n,
        2.5,
        (e) => {
          const d = Math.cos(toward(c.origin, e) - c.front) * Math.hypot(e.x - c.origin.x, e.y - c.origin.y)
          c.g.knock(e, offset(c.origin, c.front, d), 760)
        },
        true,
      )
    },
  ],
  35: [
    '旭日东升',
    '火焰一路向前连爆，越远范围越大。',
    (c) => {
      for (let i = 1; i <= 4; i++)
        c.after(0.13 * i, () =>
          c.area(c.point(c.origin, c.front, 104 * i), 55 + 17 * i, 'blast', 0.94, c.fire),
        )
    },
  ],
  36: [
    '暗火伏地',
    '脚下埋火，稍后在原地爆炸并灼烧敌人。',
    (c) => {
      c.area(c.origin, 120, 'ring', 0)
      c.after(0.75, () => c.area(c.origin, 216, 'blast', 1.55, c.fire))
    },
  ],
  37: [
    '灯火护院',
    '身边四团灯火随行，灼烧闯入的敌人。',
    (c) => {
      for (let i = 0; i < 4; i++)
        c.after(i * 0.15, () =>
          c.area(c.point(c.live, c.front + (i * pi) / 2, 95), 109, 'lotus', 0.87, c.fire),
        )
    },
  ],
  38: [
    '双焰背行',
    '两团火焰背向飞出，沿途灼烧并回血。',
    (c) => {
      let hits = 0
      for (const sign of [-1, 1])
        hits += c.beam(c.live, c.point(c.origin, c.front, sign * 385), 1.5, c.fire)
      if (hits >= 2) c.heal(3)
    },
  ],
  39: [
    '冰封险路',
    '沿行进方向铺设冰路，持续减速拦路敌人。',
    (c) => {
      const edge = c.point(c.origin, c.g.heading, 365)
      for (let i = 0; i < 3; i++) c.after(i * 0.47, () => c.beam(c.origin, edge, 0.7, chill))
    },
  ],
  40: [
    '雷雨解缚',
    '雷雨冻结近敌，解除自身减速和定身。',
    (c) => {
      c.g.p.slow = 0
      c.g.p.root = 0
      c.g.p.stone = 0
      c.bolt(c.origin, 198, 1.2, freeze)
    },
  ],
  41: [
    '舍力回元',
    '血量过半时拳力增强，半血以下改为吸血。',
    (c) => {
      const weak = c.g.p.hp <= c.g.p.maxHp / 2
      const hits = c.area(c.nearest, 129, 'lotus', weak ? 0.82 : 1.7)
      if (weak && hits) c.heal(6)
    },
  ],
  42: ['卷雷生息', '风刃卷起雷球，击杀时额外掉落灵气。'],
  43: [
    '决口斩首',
    '优先击破残血目标，击杀后爆开大片音浪。',
    (c) => {
      let prey = c.nearest
      for (const e of c.g.enemies) {
        if (
          e.hp > 0 &&
          Math.hypot(e.x - c.live.x, e.y - c.live.y) < 470 * c.range &&
          e.hp / e.maxHp < prey.hp / prey.maxHp
        )
          prey = e
      }
      c.hit(prey, prey.hp < prey.maxHp * 0.3 ? 5 : 2.3)
      c.area(prey, prey.hp <= 0 ? 186 : 78, 'ring', prey.hp <= 0 ? 1.9 : 0.75)
    },
  ],
  44: [
    '相逢一斩',
    '两道斜向剑气交叉穿过强敌。',
    (c) => {
      for (const a of [c.front + pi / 4, c.front - pi / 4])
        c.beam(c.point(c.mark, a, -217), c.point(c.mark, a, 217), 1.75)
    },
  ],
  45: [
    '百声汇聚',
    '三处音泡将小怪聚到身前，合为一声巨响。',
    (c) => {
      const p = c.point(c.origin, c.front, 215)
      for (let i = 0; i < 3; i++)
        c.area(c.point(p, (2 * pi * i) / 3, 120), 118, 'ring', 0.51, c.repel(p, -660))
      c.after(0.31, () => c.area(p, 146, 'lotus', 1.67, broken))
    },
  ],
  46: [
    '地风拔起',
    '震波之后升起旋风，连续两次击晕小怪。',
    (c) => {
      c.area(c.origin, 200, 'sigil', 0.76, halt)
      c.after(0.4, () => c.area(c.origin, 236, 'lotus', 0.9, halt))
    },
  ],
  47: [
    '水牢困兽',
    '音泡在强敌脚下结成水牢，反复冻结。',
    (c) => {
      const p = pos(c.mark)
      for (let i = 0; i < 3; i++) c.after(i * 0.54, () => c.area(p, 118, 'frost', 0.73, freeze))
    },
  ],
  48: [
    '古井回甘',
    '脚下留下水井，守在井内可持续回血。',
    (c) => {
      for (let i = 1; i <= 3; i++)
        c.after(i * 0.46, () => {
          c.area(c.origin, 124, 'frost', 0.5, chill)
          if (Math.hypot(c.live.x - c.origin.x, c.live.y - c.origin.y) <= 124 * c.range) c.heal(1)
        })
    },
  ],
  49: ['破甲燎原', '音泡点燃敌群，击破护盾爆出大火环。'],
  50: [
    '三足炼火',
    '三角火阵围住强敌，阵心爆燃。',
    (c) => {
      const p = pos(c.mark),
        vertices = [0, 1, 2].map((i) => c.point(p, c.front + (2 * pi * i) / 3, 155))
      for (let i = 0; i < 3; i++) c.beam(vertices[i], vertices[(i + 1) % 3], 0.87, c.fire)
      c.after(0.3, () => c.area(p, 121, 'blast', 1.61, c.fire))
    },
  ],
  51: ['双龙惊雷', '两道雷鞭分头连击，首个目标再遭落雷。'],
  52: ['不动如山', '站定时升起护盾，格挡后自动重拳反击。'],
  53: [
    '步步成峰',
    '三圈风刃由近及远，末轮定身。',
    (c) => {
      for (let i = 1; i <= 3; i++)
        c.after(i * 0.23, () => c.area(c.origin, 106 * i, 'ring', 0.27 * i, i === 3 ? halt : undefined))
    },
  ],
  54: [
    '双雷回音',
    '落雷在远近两端往返，连线命中就回血。',
    (c) => {
      c.beam(c.nearest, c.far, 1, undefined, true)
      c.after(0.34, () => {
        if (c.beam(c.far, c.nearest, 1, undefined, true)) c.heal(3)
      })
    },
  ],
  55: [
    '雷火丰年',
    '落雷点燃强敌，周围着火的敌人再受重击。',
    (c) => {
      c.bolt(c.mark, 139, 0.92, c.fire)
      c.after(0.3, () =>
        c.area(c.mark, 218, 'blast', 0, (e) => {
          if (e.burn > 0) c.hit(e, 1.65)
        }),
      )
    },
  ],
  56: [
    '行旅流火',
    '沿路落下三处火印，烧伤并定住追兵。',
    (c) => {
      for (let i = 0; i < 3; i++)
        c.after(i * 0.39, () => {
          const p = pos(c.live)
          c.area(p, 105, 'ring', 0.35, c.fire)
          c.after(0.33, () => c.area(p, 100, 'blast', 0.61, halt))
        })
    },
  ],
  57: ['往返双刃', '双向风刃穿透敌群，回程再割一轮。'],
  58: ['双音叠浪', '双重音泡反复弹射，暴击恢复生命。'],
  59: [
    '涣冰开道',
    '寒风从身边吹散小怪，再冻住外圈。',
    (c) => {
      c.area(c.origin, 202, 'frost', 0.73, c.repel(c.origin, 830))
      c.after(0.31, () =>
        c.area(c.origin, 327, 'frost', 0.71, (e) => {
          if (Math.hypot(e.x - c.origin.x, e.y - c.origin.y) > 165 * c.range) freeze(e)
        }),
      )
    },
  ],
  60: [
    '水泽节律',
    '水环冻住近敌，命中五个就缩短爆发冷却。',
    (c) => {
      if (c.area(c.live, 177, 'frost', 1, freeze) >= 5) c.g.burstCd = Math.max(0, c.g.burstCd - 1.5)
    },
  ],
  61: [
    '归心回风',
    '先击穿远敌，再沿返程吸取敌人的生命。',
    (c) => {
      const p = pos(c.far)
      c.beam(c.live, p, 1.15)
      c.after(0.46, () => c.heal(Math.min(4, c.beam(p, c.live, 1.38))))
    },
  ],
  62: [
    '低空掠雷',
    '近身落雷打断围攻，优先击退贴身小怪。',
    (c) => {
      c.bolt(c.origin, 148, 1.7, (e) => {
        halt(e)
        c.g.knock(e, c.origin, Math.hypot(e.x - c.origin.x, e.y - c.origin.y) < 80 * c.range ? 960 : 310)
      })
    },
  ],
  63: ['水火相济', '蒸汽环推开近敌，水流回旋时恢复生命。'],
  64: ['沸羽逆燃', '寒雾引爆火羽，生命越低，暴击越强。'],
}
export const specialty = (upper: number, lower: number) => scroll[hex(upper, lower).no][0]
export const describe = (upper: number, lower: number) => scroll[hex(upper, lower).no][1]
export function resonate(
  no: number,
  g: Game,
  upper: number,
  lower: number,
  power: number,
  targets: Enemy[],
  after: (delay: number, fn: () => void) => void,
  heal: (n: number) => void,
) {
  const invoke = scroll[no][2]
  if (invoke) invoke(new Invocation(g, upper, lower, power, targets, after, heal))
}
