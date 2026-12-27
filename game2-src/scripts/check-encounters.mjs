// 只隔离刷怪器，保留实际追击、攻击判定和预警时钟。无 DOM、网络与玩家存档依赖。
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
const vite = await createServer({
  root: fileURLToPath(new URL('../', import.meta.url)),
  server: { middlewareMode: true, watch: null, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
const [{ Encounters }, { hasExit }] = await Promise.all([
  vite.ssrLoadModule('/src/entities/encounters.ts'),
  vite.ssrLoadModule('/src/entities/pressure.ts'),
]).finally(() => vite.close())

const step = 1 / 60
const noop = () => {}
function scene(time = 125, danger = false) {
  const hits = [],
    track = []
  const p = { x: 0, y: 0, r: 15, root: 0, slow: 0, stone: 0, kx: 0, ky: 0, moving: false, invuln: 0 }
  const g = {
    p,
    time,
    danger,
    w: 1280,
    h: 720,
    arena: null,
    level: 8,
    mapId: 0,
    enemies: [],
    message: noop,
    particles: noop,
    ring: noop,
    shake: noop,
    cutin: noop,
    hurt(n, source) {
      hits.push({ time: g.time, n, kind: source.kind })
    },
    trace(event, fields) {
      track.push({ ...fields, event, t: g.time })
    },
  }
  const ai = new Encounters(g)
  ai.wave = () => false
  ai.nextStrike = ai.nextTrail = ai.retryLane = Infinity
  const tick = (frames = 1, move = noop) => {
    for (let i = 0; i < frames; i++) {
      move(i)
      g.time += step
      ai.update(step)
    }
  }
  function cast(kind, x = -205, y = 0, cycle = 0) {
    const e = ai.spawn(kind, x, y)
    // 排除远程角色的入池概率与初始冷却，检查实际招式。
    const m = { cooldown: 0, cycle }
    ai.minds.set(e, m)
    tick()
    assert(m.cast, '未开始预警 ' + kind)
    return { m, e }
  }
  return { g, p, ai, hits, tick, track, cast }
}

// 震，保持直线会吃到预判点，先侧移再穿回旧位置可以无伤。
for (const side of [false, true]) {
  const { p, ai, hits, tick } = scene(18)
  ai.spawn('gargoyle', 400, 0)
  p.moving = true
  tick(18, () => (p.x += 235 * step))
  ai.nextStrike = 18
  tick(1, () => (p.x += 235 * step))
  assert.equal(ai.strike.marks.length, 3)
  assert(ai.assistSeconds > 1)
  const start = p.x
  tick(136, (i) => {
    if (!side) p.x += 235 * step
    else if (i < 50) p.y += 235 * step
    else if (i >= 76) p.y -= 235 * step
  })
  assert.equal(ai.strike, undefined)
  assert.equal(ai.assistSeconds, 0)
  assert.equal(hits.filter((h) => h.n === 19).length, side ? 0 : 1)
  if (side) assert.equal(p.x, start)
}

// 离，横切火痕可避，反复折返每次施法至多结算一次。
for (const cross of [false, true]) {
  const { p, ai, hits, tick } = scene(36)
  ai.nextTrail = 36
  ai.spawn('wisp', -400, 0)
  tick()
  assert(ai.trail)
  if (cross) p.y = 140
  tick(125)
  assert.equal(hits.filter((h) => h.n === 15).length, cross ? 0 : 1)
}

// 坎、坤留下安全中缝。坎的侧流施加短减速，坤的两侧错时震裂。
for (const [kind, dmg] of [
  ['kappa', 11],
  ['oni', 17],
]) {
  for (const y of [0, -96, 96]) {
    const { cast, p, hits, tick } = scene()
    cast(kind)
    p.y = y
    tick(104)
    const damage = hits.filter((h) => h.n === dmg)
    assert.equal(damage.length, y === 0 ? 0 : 1)
    assert.equal(p.slow > 0, kind === 'kappa' && y !== 0)
    if (y < 0 && kind === 'oni') assert(damage[0].time >= 126.58)
  }
}

// 巽的风道只横推。艮的岩壁挡正面攻击，穿过后侧使其失衡。
{
  const { cast, p, tick, hits } = scene()
  cast('harpy')
  tick(105)
  assert(Math.abs(p.y) > 82)
  assert.equal(hits.length, 0)
}
{
  const { cast, p, tick, ai } = scene()
  const { e } = cast('golem', -85)
  assert(ai.rockGuard(e))
  p.x = -170
  tick()
  assert(!ai.rockGuard(e))
  assert(e.stun > 1)
}

// 乾先读条，锁定后横移可躲，破盾可中断。
for (const action of ['stay', 'dodge', 'break']) {
  const { cast, p, tick, hits, track } = scene()
  const { e, m } = cast('gudiao')
  assert.equal(m.cast.move, 'dive')
  tick(44)
  assert.equal(hits.length, 0)
  if (action === 'dodge') p.y = 160
  if (action === 'break') e.stun = 3.2
  tick(64)
  assert.equal(
    hits.some((h) => h.n === 18),
    action === 'stay',
  )
  assert.equal(
    track.some((f) => f.event === 'interrupt'),
    action === 'break',
  )
}

// 兑的音环有真实缺口，穿过不附加减速。
for (const safe of [false, true]) {
  const { cast, p, tick, hits } = scene()
  const { e, m } = cast('siren', -240)
  if (safe) {
    p.x = e.x + Math.cos(m.cast.angle) * 240
    p.y = e.y + Math.sin(m.cast.angle) * 240
  }
  tick(124)
  assert.equal(
    hits.some((h) => h.n === 10),
    !safe,
  )
  assert.equal(p.slow > 0, !safe)
}

// 红带的第二条必须晚于第一条，开局无并发，冻结状态不能假定有位移。
{
  const { ai, p, g, hits, tick } = scene(60, true)
  const leader = ai.spawn('gargoyle', 400, 0)
  ai.lockLanes(leader)
  assert.equal(ai.lanes.rays[1].delay, 0.45)
  assert.equal(ai.openSlot(true), false)
  tick(105)
  assert.equal(hits.length, 2)
  assert(hits[1].time - hits[0].time >= 0.44)
  p.root = 3
  const centered = { clock: { age: -1.1 }, blocks: (pt, t, r) => t >= 0 && Math.hypot(pt.x, pt.y) < 76 + r }
  assert(!hasExit(g, [], centered))
  p.root = 0
  assert(hasExit(g, [], centered))
  g.arena = { x: 0, y: 0, r: 70 }
  assert(!hasExit(g, [], centered))
}
// 双精英启动时序，两档验证。召唤首领会清理旧地面招式并让首轮独占。
for (const danger of [false, true]) {
  const { ai, tick, track } = scene(450, danger)
  ai.spawn('qiongqi', -205, 0)
  ai.spawn('cerberus', 205, 0)
  tick(180)
  const attacks = track.filter((f) => f.event === 'cast')
  assert(attacks.length >= 2)
  assert(attacks[1].t - attacks[0].t >= (danger ? 0.55 : 0.75))
}
for (const kind of ['medusa', 'taotie', 'hydra', 'baihu']) {
  const { ai, tick, track } = scene(600)
  const other = ai.spawn('qiongqi', -205, 0)
  ai.summon(kind)
  tick(78)
  assert.equal(track.find((f) => f.event === 'cast')?.kind, kind)
  assert(!ai.minds.get(other).cast)
  tick(240)
  assert(!ai.firstBoss)
}
console.log('PASS 八卦敌招、三点雷与交错红带、破盾打断、可达出口、双精英与四首领开场')
