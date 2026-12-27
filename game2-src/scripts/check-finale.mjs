// 封场回归。相同角色和走位，隔离首领、难度、残留精英以及装备差异。
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({
  server: { middlewareMode: true, watch: null, hmr: false },
  logLevel: 'error',
})
const original = Math.random
let seed = 817
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const [{ Game }, { bosses }, { bonuses }] = await Promise.all(
  ['core/game', 'entities/bestiary', 'core/support'].map((k) => server.ssrLoadModule('/src/' + k + '.ts')),
).finally(() => server.close())
let checks = 0
try {
  for (const boss of bosses)
    for (const danger of [false, true])
      for (const veteran of [false, true])
        for (const residual of [false, true]) {
          seed = 817
          const g = new Game(
            5,
            { get: () => [0, 0, 0, 0], earn() {}, record: () => true },
            { play() {} },
            0,
            danger,
          )
          const p = g.p
          g.level = 23
          g.time = 600
          p.maxHp = p.hp = 210
          g.weapons = [5, 0, 2, 4, 1, 3, 6, 7]
            .slice(0, veteran ? 8 : 6)
            .map((index, slot) => ({
              slot,
              index,
              lower: g.targets[index],
              lv: veteran ? 5 : 3,
              ult: true,
              cd: 0,
            }))
          // 同一组辅助，保留两档武器数量与等级差异。
          g.supports = [0, 1, 2, 3, 4].map((index) => ({ index, lv: 2 }))
          g.bonus = bonuses(g.supports)
          if (residual) g.ai.spawn('cerberus', p.x - 205, p.y + 75)
          const events = []
          g.trace = (type, info) => events.push({ type, t: +(g.time - 600).toFixed(2), ...info })
          g.ai.summon(boss)
          assert.equal(
            g.enemies.some((e) => e.kind === 'cerberus'),
            residual,
          )
          assert.equal(g.phase, 'cutin')
          for (let i = 0; i < 60 * 250 && g.phase !== 'lost' && g.phase !== 'won'; i++) {
            if (['level', 'chest', 'evolve', 'altar'].includes(g.phase)) {
              g.choose()
              continue
            }
            if (
              g.phase === 'fight' &&
              g.burstCd <= 0 &&
              g.enemies.some((e) => e.rank && e.shield > 0 && g.inBurst(e))
            )
              g.burst()
            const a = g.time * 1.24
            g.update(1 / 60, {
              x: g.arena.x + Math.cos(a) * 195 - p.x,
              y: g.arena.y + Math.sin(a) * 195 - p.y,
            })
            assert(Number.isFinite(p.hp) && Number.isFinite(p.x) && Number.isFinite(p.y))
          }
          assert(['won', 'lost'].includes(g.phase), boss + ' 战斗未结束')
          assert(
            events.some((e) => e.type === 'tell' && e.kind === boss),
            boss + ' 无预警',
          )
          console.log(
            JSON.stringify({
              boss,
              danger,
              veteran,
              residual,
              phase: g.phase,
              elapsed: +(g.time - 600).toFixed(2),
              firstDamage: events.find((e) => e.type === 'hurt')?.t ?? null,
              firstBreak: events.find((e) => e.type === 'break' && e.enemy === boss)?.t ?? null,
              overload: g.time >= 660,
            }),
          )
          checks++
        }
  assert.equal(checks, 32)
} finally {
  Math.random = original
}
