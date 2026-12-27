import assert from 'node:assert/strict'
import { createServer } from 'vite'
const vite = await createServer({
  server: { middlewareMode: true, watch: null, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
const { Game } = await vite.ssrLoadModule('/src/core/game.ts').finally(() => vite.close())
const blank = () => new Game(5, { get: () => [0, 0, 0, 0] }, { play() {} })
const right = { x: 1, y: 0 },
  still = { x: 0, y: 0 }
const check = (n, expected) => assert(Math.abs(n - expected) < 1e-6, n + ' / ' + expected)
for (const fps of [20, 60, 120]) {
  const g = blank()
  // Isolate time, player movement, quest buffs and cooldowns from random spawns.
  g.ai.update = () => {}
  g.burstCd = 6
  g.journey.boost = 20
  let simulated = 0
  for (const rate of [1, 1.5, 2, 3]) {
    assert.equal(g.clock.rate, rate)
    for (let i = 0; i < fps / 2; i++) g.clock.advance(g, 1 / fps, right)
    simulated += rate / 2
    check(g.time, simulated)
    check(g.p.x, 235 * simulated)
    check(g.burstCd, 6 - simulated)
    check(g.journey.boost, 20 - simulated)
    for (const phase of ['pause', 'altar', 'evolve', 'level', 'chest', 'atlas', 'won', 'lost']) {
      g.setPhase(phase)
      g.clock.advance(g, 0.05, right)
      check(g.time, simulated)
    }
    g.setPhase('fight')
    g.clock.cycle()
  }
  assert.equal(g.clock.rate, 1)
}
const g = blank()
for (let i = 0; i < 3; i++) g.clock.cycle()
g.time = 8
g.xp = g.need
g.clock.advance(g, 0.06, still)
assert.equal(g.phase, 'level')
assert(g.time <= 8 + 1 / 60)
g.choose(0)
g.time = 599.99
g.clock.advance(g, 0.06, still)
assert.equal(g.phase, 'cutin')
const start = g.time
for (let i = 0; i < 55; i++) g.clock.advance(g, 0.05, still)
assert.equal(g.phase, 'cutin')
check(g.time, start)
for (let i = 0; i < 3; i++) g.clock.advance(g, 0.05, still)
assert.equal(g.phase, 'fight')
assert.equal(g.clock.rate, 3)
console.log('通过 · 四档倍速，20/60/120 帧下的移动、技能、增益、暂停、升级及首领切入')
