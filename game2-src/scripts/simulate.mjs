// node scripts/simulate.mjs [种子] [场景号...]。场景号为 地图×16 + 险境×8 + 本命编号。
// 每个场景各跑一次跟随、主动走位；所有模拟使用空白成长，不读写真实存档。
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({
  server: { middlewareMode: true, watch: null, hmr: false },
  logLevel: 'error',
})
const saved = Math.random
let seed = 817
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const { Game } = await server.ssrLoadModule('/src/core/game.ts').finally(() => server.close())
const fps = 60
const runs = process.argv.slice(3).length ? process.argv.slice(3).map(Number) : [0, 5, 8, 13]
const initial = Number(process.argv[2] || 817)
assert(Number.isSafeInteger(initial) && initial > 0 && initial < 2147483647)
function simulate(run, active) {
  assert(Number.isInteger(run) && run >= 0 && run < 48)
  const id = run % 8,
    danger = !!(run & 8),
    map = Math.floor(run / 16)
  seed = initial
  const g = new Game(
    id,
    {
      get: () => [0, 0, 0, 0],
      earn() {},
      record() {
        return true
      },
    },
    { play() {} },
    map,
    danger,
  )
  g.w = 1280
  g.h = 720
  const p = g.p,
    dist = (d) => Math.hypot(d.x - p.x, d.y - p.y)

  let damage = 0,
    firstForge = null,
    shrineCount = 0,
    options = 0,
    firstTell = null
  const wounds = {},
    snapshots = [],
    marks = [9, 39, 60, 90, 210, 330, 450, 600]
  g.trace = (event, info) => {
    if (event === 'hurt') {
      damage += info.amount
      wounds[info.source] = (wounds[info.source] || 0) + info.amount
    }
    if (event === 'pick') options++
    if (event === 'shrine') shrineCount++
    if (event === 'forge' && firstForge === null) firstForge = g.time
    if (event === 'tell' && info.kind === ['gudiao', 'spider', 'thunder'][map] && firstTell === null)
      firstTell = g.time
  }
  const held = (c) => g.weapons.find((w) => w.index === c.upper)
  // Prioritize first four weapon evolutions, then favor rare supports and more weapons.
  function reward(c) {
    const item = held(c)
    if (c.upper !== undefined && item && !item.ult) return 90
    if (c.upper !== undefined && !item) return g.weapons.length < 4 ? 85 : 54
    if (c.upper !== undefined) return 24
    if (c.support !== undefined) {
      return [67, 20, 65, 66, 58, 51, 56, 14, 59, 13][c.support] + (g.supports.length < 2 ? 5 : 0)
    }
    return 1
  }

  function choose() {
    if (g.phase === 'evolve') {
      g.choose()
      return
    }

    const idx = g.choices.map((c, i) => [reward(c), i]).sort((a, b) => b[0] - a[0])[0][1]

    g.choose(idx)
  }
  let dir = { x: 1, y: 0 }
  for (let frame = 0; frame < fps * 825; frame++) {
    if (g.phase === 'won' || g.phase === 'lost') break
    if (!['fight', 'cutin'].includes(g.phase)) {
      choose()
      continue
    }
    if (g.phase === 'fight' && frame % Math.max(1, Math.round(fps / 10)) === 0) {
      let target,
        score = Infinity,
        immediate = 0,
        elite = false
      const sec = g.time,
        marksNear = g.ai.strike?.marks || []
      // Dodge the telegraphed lightning sidelong. Other casts are handled by normal circling.
      if (!active) {
        if (g.burstCd <= 0 && (map !== 2 || g.journey.inside || g.arena)) g.burst()
        // Simple: chase indicated shrines, no dodging. If no arrow, continue circling.
        const t = g.arena ? null : g.journey.tracking
        dir = t ? { x: t.x - p.x, y: t.y - p.y } : { x: Math.cos(sec * 1.63), y: Math.sin(sec * 1.63) }
      } else {
        let dash = marksNear.length && g.ai.strike.age < 0 ? marksNear.find((m) => dist(m) < 145) : null
        if (!g.arena) {
          for (const d of g.drops) {
            if (d.pull) continue
            const ds =
              dist(d) -
              (d.kind === 'spirit_chest'
                ? 1300
                : d.kind === 'magnet'
                  ? 800
                  : d.kind === 'soup' && p.hp < p.maxHp * 0.62
                    ? 1100
                    : d.kind === 'rod'
                      ? 450
                      : Math.min(d.value * 3, 75))
            if (ds < score) {
              score = ds
              target = d
            }
          }
          if (sec > 15 && sec < 300 && score >= 0 && g.journey.tracking) {
            target = g.journey.tracking
            if (g.journey.inside === target && map !== 0) {
              if (map === 2 && g.burstCd <= 0) g.burst()
              target = p
            }
          }
        }
        let vx = 0,
          vy = 0
        for (const e of g.enemies) {
          const dx = p.x - e.x,
            dy = p.y - e.y,
            ds = dx * dx + dy * dy
          if (e.rank && e.shield > 0 && ds < 300 ** 2) elite = true
          if (ds > 120 ** 2) continue
          const d = Math.sqrt(ds) || 1
          if (d < e.r + 43) immediate++
          const w = Math.max(0, 1 - d / (e.r + 90))
          vx += (dx * w) / d
          vy += (dy * w) / d
        }
        if (g.burstCd <= 0 && (elite || immediate >= 2 || (immediate && !g.arena && sec < 60))) g.burst()
        if (g.phase !== 'fight') continue
        if (dash) {
          const m = marksNear[0],
            m2 = marksNear[1]
          dir = m2 ? { x: m.y - m2.y, y: m2.x - m.x } : { x: p.x - m.x || 1, y: p.y - m.y }
        } else if (g.arena) {
          const a = sec * 1.24
          dir = { x: g.arena.x + Math.cos(a) * 195 - p.x, y: g.arena.y + Math.sin(a) * 195 - p.y }
        } else if (target) {
          const n = Math.max(1, dist(target))
          const scale = Math.min(1.55, Math.hypot(vx, vy) * 1.4) / Math.max(0.001, Math.hypot(vx, vy))
          dir = { x: (target.x - p.x) / n + scale * vx, y: (target.y - p.y) / n + scale * vy }
        } else dir = { x: Math.cos(sec * 1.63), y: Math.sin(sec * 1.63) }
      }
    }
    g.update(1 / fps, dir)

    if (g.time >= marks[0])
      snapshots.push({ time: marks.shift(), level: g.level, kills: g.kills, hp: p.hp, damage, shrineCount })
    assert(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.hp))
  }
  assert(g.phase === 'won' || g.phase === 'lost')
  return {
    initial,
    run,
    id,
    map,
    danger,
    active,
    time: g.time,
    phase: g.phase,
    level: g.level,
    kills: g.kills,
    damage,
    wounds,
    firstTell,
    firstForge,
    options,
    shrineCount,
    snapshots,
    boss: g.boss?.kind,
  }
}
try {
  for (const run of runs)
    for (const active of [false, true]) console.log(JSON.stringify(simulate(run, active)))
} finally {
  Math.random = saved
}
