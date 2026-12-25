import './check-knowledge.mjs'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const vite = await createServer({
  server: { middlewareMode: true, watch: null, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
// Install the repeatable generator before enemy wave modules bind Math.random.
let seed = 614
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const { pillars, dayIndex, featured, counters, trineOf, activeTrines, tools, slots } =
  await vite.ssrLoadModule('/src/core/baziEngine.ts')
const { Game } = await vite.ssrLoadModule('/src/core/game.ts')
const { Progress } = await vite.ssrLoadModule('/src/core/save.ts')
const { maps } = await vite.ssrLoadModule('/src/core/routes.ts')
const { layout, palaces } = await vite.ssrLoadModule('/src/core/bagua.ts')
const { difficulty } = await vite.ssrLoadModule('/src/entities/encounters.ts')
const { bosses, bossesByMap, elites, mobsByTier, tierOf, wavesByMap } =
  await vite.ssrLoadModule('/src/entities/bestiary.ts')
await vite.close()

const data = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k) => data.get(k),
    setItem: (k, v) => data.set(k, v),
  },
})
const save = new Progress(),
  sound = { play() {} },
  stop = { x: 0, y: 0 }
const fresh = (i = 33, map = 0) => new Game(i, save, sound, map)
assert.equal(new Set(pillars.map((p) => p.name)).size, 60)
assert.deepEqual(
  featured.map((i) => pillars[i].name),
  ['丁酉', '甲子', '癸卯', '庚申', '乙未', '丙午', '戊辰', '壬戌'],
)
for (const key of ['art', 'weapon', 'ult']) {
  assert.equal(new Set(featured.map((i) => pillars[i][key])).size, 8)
}
assert.deepEqual(slots, ['年柱', '月柱', '日柱', '时柱', '大运', '流年'])
assert.equal(dayIndex(2000, 1, 7), 0)
assert.equal(dayIndex(1999, 12, 31), 53)
assert.equal(dayIndex(2000, 3, 7), 0)
assert.equal(dayIndex(2000, 2, 29), 53)
assert.throws(() => dayIndex(1900, 2, 29))
assert.throws(() => dayIndex(2026, 4, 31))
assert(!counters(0, 0))
assert(counters(0, 6))
assert(counters(0, 4))
for (const [indices, s] of [
  [[8, 0, 4], '申子辰'],
  [[2, 6, 10], '寅午戌'],
  [[11, 3, 7], '亥卯未'],
  [[5, 9, 1], '巳酉丑'],
]) {
  assert.equal(trineOf(indices).name, s)
  assert(!trineOf(indices.slice(1)))
}
assert.deepEqual(
  new Set(activeTrines([0, 4, 8, 1, 5, 9]).map((t) => t.name)),
  new Set(['申子辰', '巳酉丑']),
)
for (const p of pillars) {
  const g = fresh(p.index),
    target = g.ai.spawn('imp', g.p.x + 100, g.p.y)
  assert.equal(g.loadout.length, 6)
  assert.equal(g.weapons.length, 1)
  assert.equal(g.main, g.loadout[2])
  assert.equal(g.main.index, p.index)
  assert.equal(g.main.slot, 2)
  g.arsenal.update(1 / 60)
  assert(g.arsenal.missiles.length || target.hp < target.maxHp)
  for (const act of ['max', 'tool', 'chest']) g.debug(act)
  for (let step = 0; step < 6 && g.phase === 'fight'; step++) g.update(1 / 60, stop)
  assert.equal(g.phase, 'chest')
  assert.equal(g.reward.title, p.ult)
  g.choose()
  assert(g.main.ult)
  for (let frame = 0; frame < 120; frame++) g.update(1 / 60, stop)
  assert(g.p.hp > 0 && Number.isFinite(g.p.x))
}
console.log('通过 · 日历边界、8 名精选角色、60 日柱开火与进化、四组三合、克制和六冲')
{
  const g = fresh()
  g.debug('mini')
  const e = g.enemies[0]
  const hp = e.hp
  g.burst()
  assert.equal(g.freeze, 0.04)
  assert.equal(e.shield, 0)
  assert(e.stun >= 3)
  assert.equal(hp - e.hp, 204)
  g.burst()
  assert.equal(hp - e.hp, 204)
  g.hit(e, 9999, 33)
  assert.equal(save.data.yuan, 3)
  assert.deepEqual(
    new Set(g.drops.map((d) => d.kind)),
    new Set(['xp', 'soup', 'rod', 'magnet', 'spirit_chest']),
  )
  assert(save.buy(33, 0))
  assert(!save.buy(33, 1))
  assert.equal(new Progress().get(33)[0], 1)
  assert.equal(save.get(0)[0], 0)
  assert.equal(new Progress().data.yuan, 0)
  g.p.hp = 12
  g.drop('soup', g.p)
  g.drop('magnet', g.p)
  g.freeze = 0
  g.update(1 / 60, stop)
  assert.equal(g.p.hp, 72)
  assert(g.drops.find((d) => d.kind === 'xp').pull)
}
{
  const g = fresh(),
    main = g.main
  const order = []
  for (let i = 0; i < 64; i++) {
    const next = g.nextSlot
    g.debug('level')
    assert.equal(g.choices.length, 3)
    g.choose(0)
    if (next !== g.nextSlot) order.push(next)
    assert.equal(g.main, main)
    assert(g.weapons.length <= 6 && Object.keys(g.gear).length <= 4)
    assert(g.weapons.every((w) => w.lv <= 5))
    assert(tools.every((id) => (g.gear[id] ?? 0) <= 5))
  }
  assert.deepEqual(order, [0, 1, 3, 4, 5])
  assert.equal(g.nextSlot, -1)
  assert.equal(g.weapons.length, 6)
  assert(g.weapons.every((w) => w.lv === 5))
  assert.deepEqual(Object.values(g.gear), [5, 5, 5, 5])
}
for (const i of featured) {
  const g = fresh(i),
    main = g.main
  g.debug('fill')
  assert.equal(g.main, main)
  assert.deepEqual(
    g.weapons.map((w) => w.slot),
    [0, 1, 2, 3, 4, 5],
  )
  assert.equal(new Set(g.weapons.map((w) => w.index)).size, 6)
  g.ai.spawn('golem', g.p.x + 100, g.p.y)
  g.arsenal.update(1 / 60)
  assert(g.weapons.every((w) => w.cd > 0))
}
{
  // Use two non-piercing fireballs of the same level so the two time-based bonuses can be measured.
  const g = fresh(0)
  g.loadout[4] = { ...g.main, slot: 4, index: 2 }
  g.loadout[5] = { ...g.main, slot: 5, index: 12 }
  g.ai.spawn('golem', g.p.x + 300, g.p.y)
  function atTime(time) {
    g.time = time
    g.arsenal.missiles.length = 0
    for (const w of g.weapons) w.cd = 0
    g.arsenal.update(1 / 60)
    return g.arsenal.missiles.map((m) => m.damage)
  }
  const peak = atTime(0),
    normal = atTime(9)
  assert.equal(normal.length, 2)
  assert.equal(peak.length, 3)
  assert(peak[0] > normal[0])
  assert.equal(atTime(13).length, 3)
  assert.deepEqual(atTime(30), peak)
}

const place = (g, { x, y }) => Object.assign(g.p, { x, y, kx: 0, ky: 0 })
const tickJourney = (g, count = 1) => {
  for (let i = 0; i < count; i++) {
    g.time += 0.05
    g.journey.update(0.05)
  }
}
const chests = (g) => g.drops.filter((d) => d.kind === 'spirit_chest').length
assert.deepEqual(bosses, ['medusa', 'taotie', 'hydra', 'baihu'])
for (const id of bosses) {
  const g = fresh()
  place(g, g.journey.target)
  g.debug(id)
  assert(g.arena)
  assert.equal(g.phase, 'cutin')
  assert.equal(g.boss.kind, id)
  assert.equal(g.enemies.filter((e) => e.rank === 2).length, 1)
  for (let frame = 0; frame < 180 && g.phase === 'cutin'; frame++) g.update(1 / 60, stop)
  assert.equal(g.phase, 'fight')
  // A shrine inside the final barrier must neither grant a buff nor advance the route.
  tickJourney(g)
  assert.equal(g.journey.done, 0)
  assert.equal(g.journey.seals.size, 0)
  place(g, { x: g.arena.x + g.arena.r + 100, y: g.arena.y })
  g.update(1 / 60, stop)
  assert(Math.hypot(g.p.x - g.arena.x, g.p.y - g.arena.y) <= g.arena.r - g.p.r + 0.001)
  g.hit(g.boss, 1000000, 33)
  assert.equal(g.phase, 'won')
  assert.equal(g.earned, 15)
}
{
  // After the first shrine, the normally valid burst on a rival shrine is blocked by a final encounter.
  const g = fresh(39)
  g.debug('route')
  tickJourney(g)
  assert.equal(g.journey.target.kind, 'rival')
  g.debug('route')
  g.debug('hydra')
  for (let frame = 0; frame < 180; frame++) g.update(1 / 60, stop)
  g.burst()
  assert.equal(g.journey.done, 1)
}
{
  const f = fresh()
  f.hurt(500, stop)
  assert.equal(f.phase, 'lost')
}
console.log('通过 · 四倍破防、冷却、掉落、存档隔离、6+4 满级、日柱第三、四场决战与胜负结算')

assert.deepEqual(
  maps.map((m) => m.name),
  ['雨夜十字路口', '雾港栈桥', '赤霞古城'],
)
assert.deepEqual(
  layout.map((i) => palaces[i].num),
  [6, 1, 8, 7, 5, 3, 2, 9, 4],
)
const start = { x: 0, y: 184 }
// Each palace applies a distinct effect, including the extra centre point that is not a trigram.
for (const s of fresh(39).journey.points) {
  const g = fresh(39)
  const e = g.ai.spawn('gudiao', s.x + 50, s.y)
  const shield = e.shield
  g.burstCd = 5
  place(g, s)
  tickJourney(g)
  switch (s.palace.name) {
    case '震':
      assert(g.effects.some((f) => f.kind === 'bolt'))
      break
    case '离':
      assert(e.burn > 0)
      break
    case '中':
      assert(g.p.invuln > 0 && !g.journey.seals.size)
      break
    case '兑':
      assert(e.shield < shield)
      break
    case '坎':
      assert(e.slow > 0)
      break
    case '艮':
      assert(e.stun > 0)
      break
    case '巽':
      assert(e.kx > 0)
      break
    case '坤':
      assert(g.guard)
      break
    case '乾':
      assert.equal(g.burstCd, 0)
      break
    default:
      assert.fail(s.palace.name)
  }
}
for (const map of maps.keys()) {
  const g = fresh(39, map),
    j = g.journey
  assert.equal(j.points.length, 9)
  assert.equal(j.target.law, '金生水')
  assert.equal(j.target.dir, '西方')
  assert.equal(j.points.find((s) => s.kind === 'rival').law, '土克水')
  const trigrams = j.points.filter((s) => s.palace.lines)
  assert.equal(new Set(trigrams.map((s) => s.palace.lines)).size, 8)
  const hp = g.p.maxHp
  for (const [i, s] of trigrams.entries()) {
    j.beacon = s
    g.debug('route')
    assert.equal(g.p.x, s.x)
    assert.equal(g.p.y, s.y)
    tickJourney(g)
    assert.equal(j.beacon, undefined)
    assert.equal(j.seals.size, i + 1)
    assert(j.cooldown(s) > 0)
    assert.equal(chests(g), i === 7 ? 1 : 0)
  }
  assert.equal(g.p.maxHp, hp + 15)
  // A second visit after the recharge grants the shrine effect without duplicating the collection reward.
  place(g, start)
  tickJourney(g)
  g.time += 71
  place(g, trigrams[0])
  tickJourney(g)
  assert.equal(g.p.maxHp, hp + 15)
  assert.equal(chests(g), 1)
}
const routes = [
  ['parent', 'rival', 'clash', 'harm', 'punish', 'union'],
  ['parent', 'child', 'harm', 'union', 'punish', 'clash'],
  ['parent', 'target', 'punish', 'clash', 'harm', 'union'],
]
// Simulate all 180 itineraries independently of combat time, level screens and chest pickups.
for (const map of maps.keys())
  for (const { index, name } of pillars) {
    const g = fresh(index, map),
      j = g.journey,
      hp = g.p.maxHp
    g.p.hp = hp * 0.5
    assert.deepEqual(
      j.steps.map((s) => s.kind),
      routes[map],
    )
    for (const [n, s] of j.steps.entries()) {
      const label = maps[map].name + ' · ' + name + ' · ' + s.law
      assert.equal(j.tracking, s, label)
      assert(Math.abs(s.x) <= 1450 && Math.abs(s.y) <= 1050, label)
      place(g, start)
      tickJourney(g, 8)
      place(g, s)
      tickJourney(g)
      switch (s.kind) {
        case 'parent':
          assert.equal(j.multiplier, 1.25)
          assert.equal(g.p.hp, hp * 0.5 + hp * 0.2)
          break
        case 'rival':
          assert(j.drain > 0 && j.multiplier < 1)
          g.burst()
          assert.equal(j.drain, 0)
          break
        case 'clash':
          assert(j.armed && j.inside)
          g.burstCd = 0
          g.burst()
          break
        case 'child':
        case 'union': {
          if (s.kind === 'child') assert(j.wind > 0)
          else g.guard = false
          tickJourney(g, 15)
          assert(j.charge > 0)
          place(g, start)
          tickJourney(g)
          assert.equal(j.charge, 0)
          place(g, s)
          tickJourney(g, s.kind === 'child' ? 99 : 39)
          assert.equal(j.done, n)
          tickJourney(g, 2)
          if (s.kind === 'union') assert(g.guard)
          break
        }
        case 'target': {
          const sentry = g.enemies.find((e) => e.quest)
          assert.equal(sentry.kind, 'oni')
          g.hit(sentry, 1e6, index)
          tickJourney(g)
          break
        }
        case 'harm':
          place(g, start)
          tickJourney(g)
          assert(!j.hindered)
          g.hit(g.ai.spawn('imp', 0, 194), 1e6, index)
          place(g, s)
          tickJourney(g)
          for (let k = 0; k < 4; k++) {
            assert(j.hindered)
            assert.equal(j.done, n)
            const mob = g.ai.spawn('imp', s.x + 10, s.y)
            g.hit(mob, 1e6, index)
            tickJourney(g)
          }
          assert(!j.hindered)
          break
        case 'punish':
          assert(j.armed)
          if (index === 39) {
            const before = g.p.hp
            g.guard = false
            g.p.invuln = 0
            tickJourney(g, 41)
            assert(g.p.hp < before)
            assert.equal(j.done, n)
          }
          place(g, start)
          tickJourney(g)
          break
        default:
          assert.fail(label)
      }
      assert.equal(j.done, n + 1, label)
      assert(j.caption.includes(s.law) && j.show > 0, label)
      assert.equal(chests(g), Math.floor((n + 1) / 3), label)
    }
    assert.equal(j.tracking, undefined)
    assert.equal(g.p.maxHp, hp + 20)
    assert(g.guard)
  }
console.log('通过 · 三张地图八卦点、寻卦与集齐奖励、60 日柱 × 3 条路线 × 6 处阵眼')

for (const [tier, kinds] of [...mobsByTier, elites, bosses].entries()) {
  assert.equal(kinds.length, [4, 4, 4, 9, 4][tier])
  for (const kind of kinds) assert.equal(tierOf(kind), tier)
}
for (const key of ['rate', 'cap', 'hp']) {
  assert(difficulty(1, 0)[key] < difficulty(12, 0)[key])
  assert(difficulty(12, 0)[key] < difficulty(12, 300)[key])
}
function mobCount(level, offset = 0) {
  const g = fresh()
  g.level = level
  for (let frame = 1; frame <= 150; frame++) {
    g.time = offset + frame / 30
    g.ai.update(1 / 30)
  }
  return g.enemies.filter((e) => e.rank === 0).length
}
assert(mobCount(12) > mobCount(1))
assert(mobCount(12, 300) > mobCount(12))
// Clear every wave to measure the spawn budget without hitting the simultaneous enemy limit.
for (const danger of [false, true]) {
  const g = new Game(39, save, sound, 0, danger)
  let count = 0,
    firstPack = 0
  for (let frame = 1; frame <= 1800; frame++) {
    g.time = frame / 30
    g.level = 1 + Math.floor(g.time / 20)
    g.ai.update(1 / 30)
    if (frame === 1) assert.equal(g.enemies.length, danger ? 114 : 88)
    else if (!firstPack && g.enemies.length > 4) firstPack = g.time
    assert(g.enemies.every((e) => Math.hypot(e.x - g.p.x, e.y - g.p.y) > 190))
    count += g.enemies.length
    g.enemies.length = 0
  }
  assert.equal(firstPack, 6)
  // Compare against the previous release with the same level script and no cap pressure.
  assert(count >= 3.5 * (danger ? 405 : 311))
  console.log(danger ? '险境' : '标准', '首分钟刷新', count, '首波集群', firstPack, '秒')
}
// The first strike locks its target during the warning. Compare standing still and sidestepping
// with all other damage sources removed, including the casting monster.
for (const sidestep of [false, true]) {
  const g = fresh()
  g.time = 17.99
  g.ai.spawn('golem', g.p.x + 300, g.p.y)
  const hp = g.p.hp
  for (let frame = 0; frame < 48; frame++) {
    g.time += 1 / 30
    g.ai.update(1 / 30)
    g.enemies.length = 0
    if (frame < 30) assert.equal(g.p.hp, hp)
    if (sidestep && frame === 12) g.p.y += 150
  }
  assert.equal(g.p.hp === hp, sidestep)
}
{
  // Use the city map without Siren's extra combat illusions.
  const g = fresh(33, 2)
  g.level = 50
  g.time = 590
  g.p.invuln = 60
  for (let frame = 0; frame < 240; frame++) {
    g.time += 1 / 30
    g.ai.update(1 / 30)
    assert(g.enemies.length <= difficulty(g.level, g.time).cap)
  }
  assert.equal(g.enemies.length, 960)
  g.ai.summon('medusa')
  assert(g.enemies.filter((e) => !e.rank).length <= 36)
  assert.equal(g.enemies.filter((e) => e.rank === 1).length, 5)
}
{
  const g = fresh()
  const e = g.ai.spawn('imp', 100, 184),
    hp = e.maxHp
  e.hp = hp / 2
  g.level = 12
  g.ai.update(1 / 30)
  assert(e.maxHp > hp)
  assert.equal(e.hp / e.maxHp, 0.5)
  g.time = 300
  assert(g.ai.spawn('imp', 100, 184).maxHp > e.maxHp)
}
// Exercise each map's actual spawner at 30 Hz through 10:00. Retire each wave after recording it
// so that earlier deaths, pauses and the on-screen enemy cap can't skip later test coverage.
const seenElites = new Set(),
  seenMobs = new Set()
for (const map of maps.keys()) {
  const g = fresh(33, map),
    events = []
  for (let frame = 1; frame <= 600 * 30; frame++) {
    g.time = frame / 30
    g.level = 1 + Math.floor(g.time / 20)
    g.ai.update(1 / 30)
    for (const e of g.enemies) {
      if (e.rank === 0) seenMobs.add(e.kind)
      if (e.rank === 1) {
        seenElites.add(e.kind)
        events.push([g.time, e.kind])
      }
      if (e.rank === 2) assert.equal(g.time, 600)
    }
    if (g.time < 600) g.enemies.length = 0
  }
  const expected = wavesByMap[map].flatMap((wave, i) => wave.map((kind) => [[90, 210, 330, 450][i], kind]))
  assert.deepEqual(
    events.map(([t]) => t),
    [90, 210, 330, 450, 450],
  )
  assert.deepEqual(events, expected)
  assert.equal(g.phase, 'cutin')
  assert(g.arena && bossesByMap[map].includes(g.boss.kind))
}
assert.deepEqual(seenMobs, new Set(mobsByTier.flat()))
assert.deepEqual(seenElites, new Set(elites))
console.log('通过 · 等级和时间提升怪量与血量、12 种常规怪、9 种精英、三图完整 600 秒波次与封锁')
// Simulate the actual clock with ordinary movement and upgrades. No invulnerability, time jumps or debug gear.
for (const lv of [1, 10, 25, 40]) {
  const a = difficulty(lv, lv * 10),
    b = difficulty(lv, lv * 10, true)
  assert(Math.abs(b.rate / a.rate - 1.3) < 1e-6 && Math.abs(b.hp / a.hp - 1.4) < 1e-6)
  for (const kind of ['golem', 'gudiao', 'baihu']) {
    const values = [false, true].map((danger) => {
      const g = new Game(39, save, sound, 0, danger)
      g.level = lv
      return g.ai.spawn(kind).maxHp
    })
    assert(values[1] > values[0])
  }
}
for (const danger of [false, true])
  for (const [run, i] of featured.entries()) {
    seed = i + 817
    const g = new Game(i, { get: () => [0, 0, 0, 0], earn() {} }, sound, run % maps.length, danger)
    const near = (a) => Math.hypot(a.x - g.p.x, a.y - g.p.y)
    for (let f = 0; f < 30 * 810; f++) {
      if (g.phase === 'level') {
        const k = g.choices.findIndex(
          (c) =>
            c.tag.startsWith('本命') ||
            c.tag.startsWith('新副武器') ||
            (c.tag.includes('进化所需') && !g.gear[c.icon]),
        )
        g.choose(k < 0 ? 0 : k)
      }
      if (g.phase === 'chest') g.choose()
      if (g.phase === 'won' || g.phase === 'lost') break
      if (g.enemies.some((e) => (e.rank && near(e) < 310 && e.shield) || near(e) < 85)) g.burst()
      let target,
        score = Infinity
      for (const d of g.drops) {
        const ds =
          near(d) -
          (d.kind === 'spirit_chest'
            ? 1100
            : d.kind === 'magnet'
              ? 400
              : d.kind === 'soup' && g.p.hp < 90
                ? 850
                : 0)
        if (ds < score && !d.pull) {
          score = ds
          target = d
        }
      }
      const dir =
        target && g.time < 600
          ? { x: target.x - g.p.x, y: target.y - g.p.y }
          : { x: Math.cos(g.time * 1.65), y: Math.sin(g.time * 1.65) }
      g.update(1 / 30, dir)
      assert(Number.isFinite(g.p.x) && Number.isFinite(g.p.hp))
    }
    console.log(
      danger ? '险境' : '标准',
      g.hero.name,
      maps[g.mapId].name,
      g.phase,
      Math.round(g.time) + ' 秒',
      g.level + ' 级',
      g.kills + ' 击杀',
    )
    if (g.phase === 'won') assert(g.arena && g.time >= 600)
    assert(['won', 'lost'].includes(g.phase))
  }
console.log('通过 · 八名精选角色从选人到结算的固定种子模拟')
