// 本地回归。所有浏览器数据只写入这个内存对象。
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({
  server: { middlewareMode: true, watch: null, hmr: false },
  logLevel: 'error',
})
const original = Math.random
let seed = 817
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const [{ Game }, { gua, baseLabel, hex }, { options, updateOptions }, { clearStudy }] = await Promise.all(
  ['core/game', 'core/gua', 'core/settings', 'core/study'].map((k) =>
    server.ssrLoadModule('/src/' + k + '.ts'),
  ),
).finally(() => server.close())
const memory = new Map()
globalThis.window = {
  localStorage: {
    getItem: (k) => memory.get(k),
    setItem: (k, v) => memory.set(k, v),
    removeItem: (k) => memory.delete(k),
  },
}
globalThis.location = new URL('http://localhost/?trace=1')
const game = (i = 5) => new Game(i, { get: () => [0, 0, 0, 0], earn() {}, record: () => true }, { play() {} })
const stop = { x: 0, y: 0 }
try {
  assert.equal(
    gua.map((a) => baseLabel(a.index)).join(' '),
    '乾为天 兑为泽 离为火 震为雷 巽为风 坎为水 艮为山 坤为地',
  )
  for (const a of gua) assert.equal(hex(a.index, a.index).lines, a.lines.repeat(2))
  const nav = game(),
    q = nav.journey
  assert.equal(nav.headingFade, 0)
  assert.equal(q.tracking.index, 2)
  assert.deepEqual(
    q.suggestions.map((s) => s.index),
    [2, 3],
  )
  const east = q.points[3]
  for (const [at, dir] of [
    [q.center, '正东'],
    [q.points[6], '正南'],
    [q.points[4], '正北'],
    [east, '阵内'],
  ]) {
    nav.p.x = at.x
    nav.p.y = at.y
    assert.equal(q.direction(east), dir)
    assert.equal(east.dir, '正东')
  }
  q.hidden = true
  q.track(3)
  assert.equal(q.hidden, false)
  nav.plan(5, 5)
  assert.equal(q.tracking, east)
  nav.ai.update = () => {}
  nav.update(0.016, { x: 1, y: 0 })
  assert.equal(nav.headingFade, 1)
  for (let i = 0; i < 16; i++) nav.update(1 / 60, stop)
  assert.equal(nav.headingFade, 0)
  const soil = game(),
    spot = soil.journey.points[7]
  soil.p.x = spot.x
  soil.p.y = spot.y
  soil.p.hp = 50
  soil.drop('xp', { x: spot.x + 400, y: spot.y })
  soil.journey.update(0.01)
  assert.equal(soil.drops[0].pull, true)
  assert.equal(soil.guard, false)
  for (let i = 0; i < 601; i++) soil.journey.update(1 / 60)
  assert.equal(soil.p.hp, 70)
  clearStudy()
  const g = game()
  g.time = 60
  assert.equal(g.study.start(), undefined)
  g.setPhase('level')
  const first = g.study.start()
  assert.equal(first.choices[first.answer], '☵')
  const snapshot = JSON.stringify([g.level, g.weapons, g.p, g.xp, g.targets])
  g.study.respond(1 - first.answer)
  g.study.respond(first.answer)
  assert.equal(g.study.stamps, 0)
  assert.equal(snapshot, JSON.stringify([g.level, g.weapons, g.p, g.xp, g.targets]))
  g.time = 149
  assert.equal(g.study.available, false)
  g.time = 150
  const repeat = g.study.start()
  assert.notEqual(repeat.prompt, first.prompt)
  assert.equal(repeat.target, first.target)
  g.study.respond(repeat.answer)
  assert.equal(g.study.stamps, 1)
  g.time = 350
  assert.equal(g.study.available, false)
  g.setPhase('won')
  assert(g.study.start(true))
  g.study.respond('hint')
  const next = game()
  assert.equal(next.study.stamps, 1)
  next.study.clear()
  assert.equal(next.study.stamps, 0)
  next.study.forge(5, 2)
  next.time = 30
  next.setPhase('level')
  const q1 = next.study.start()
  next.study.respond(q1.answer)
  next.time += 90
  const q2 = next.study.start()
  assert.equal(q2.choices[q2.answer], '水火既济')
  next.study.respond('skip')
  const skipped = game()
  skipped.time = 50
  skipped.setPhase('atlas')
  assert(skipped.study.start())
  skipped.study.respond('skip')
  const quiet = game()
  quiet.time = 65
  quiet.setPhase('atlas')
  assert.equal(quiet.study.available, false)
  const awake = game()
  awake.time = 65
  awake.setPhase('atlas')
  assert.equal(awake.study.available, true)
  updateOptions({ recall: false })
  assert.equal(awake.study.available, false)
  assert.equal(JSON.parse(memory.get('bagua.preferences.v1')).recall, false)
  updateOptions({ recall: true, assist: true })
  const shield = game(1)
  const e = shield.ai.spawn('gudiao', shield.p.x + 321 + 60, shield.p.y)
  e.index = 6
  assert.match(shield.shieldHint(e), /靠近/)
  e.x = shield.p.x + 320 + e.r
  shield.burstCd = 1.5
  assert.match(shield.shieldHint(e), /2 秒/)
  shield.burstCd = 0
  assert.match(shield.shieldHint(e), /兑破艮/)
  shield.burst()
  assert.equal(e.shield, 0)
  assert.equal(e.stun, 3.2)
  assert.equal(shield.burstElapsed, 0)
  shield.guard = true
  shield.p.invuln = 0
  shield.hurt(20, e)
  assert.equal(shield.blockElapsed, 0)
  const clock = game()
  clock.clock.cycle()
  clock.clock.cycle()
  clock.clock.cycle()
  clock.ai.assistSeconds = 0.5
  clock.clock.advance(clock, 0.05, stop)
  assert(clock.clock.assisting)
  assert(Math.abs(clock.time - 0.05) < 1e-5)
  clock.ai.assistSeconds = 0
  clock.clock.advance(clock, 0.05, stop)
  assert(!clock.clock.assisting)
  assert(Math.abs(clock.time - 0.2) < 1e-5)
  const floats = game()
  floats.w = 390
  floats.h = 840
  floats.text(floats.p, '+2', 'green')
  floats.text(floats.p, '+4', 'green')
  assert.equal(floats.floats[0].value, '+6')
  for (let i = 0; i < 20; i++) floats.text({ x: 0, y: 0, rank: 1, id: i }, '42', '#fff', 23)
  assert.equal(floats.floats.length, 6)
  function run(fx, numbers) {
    seed = 2099
    updateOptions({ fx, numbers, assist: false, shake: fx === 'full', reduced: fx === 'minimal' })
    const g = game()
    const choices = []
    for (let i = 0; i < 60 * 47; i++) {
      if (g.phase === 'lost') break
      if (g.phase !== 'fight') {
        choices.push(g.choices.map((c) => c.title))
        g.choose(0)
      }
      if (i % 360 === 0) g.burst()
      g.update(1 / 60, { x: Math.cos(i / 115), y: Math.sin(i / 115) })
      if (numbers === 'off') assert.equal(g.floats.length, 0)
      if (fx === 'minimal') assert(g.motes.length <= 70)
    }
    assert(g.time > 39 && choices.length >= 2)
    return {
      p: g.p,
      kills: g.kills,
      xp: g.xp,
      choices,
      gear: g.weapons,
      drops: g.drops,
      enemies: g.enemies.map((e) => [e.kind, e.hp, e.x, e.y]),
      rng: seed,
    }
  }
  const originalRun = run('full', 'all')
  assert.deepEqual(run('minimal', 'off'), originalRun)
  assert.deepEqual(run('clear', 'key'), originalRun)
  assert(window.baguaEvents.some((e) => e.event === 'tell'))
  console.log('通过 · 卦位与导航、坤阵聚灵、可选回忆与错后复现、护盾时机、预警减速、三档画面对战斗结果无影响')
} finally {
  Math.random = original
  delete globalThis.window
  delete globalThis.location
}
