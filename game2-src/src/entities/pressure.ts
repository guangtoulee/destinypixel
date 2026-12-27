import type { Point, World } from '../core/model'

/** Each warning keeps its own battle clock. The same clock drives its outline,
 * damage test and prediction, even when the encounter is interrupted. */
export interface Forecast {
  clock: { age: number }
  blocks: (position: Point, age: number, radius: number) => boolean
}

const paths = Array.from({ length: 16 }, (_, i) => ({
  x: Math.cos((i * Math.PI) / 8),
  y: Math.sin((i * Math.PI) / 8),
}))
paths.push({ x: 0, y: 0 }) // 坤阵的留白也允许停住
type Movement = World & { bonus?: { speed: number }; journey?: { wind: number } }
export function pace(g: Movement) {
  const p = g.p
  return (
    235 *
    (g.bonus?.speed ?? 1) *
    ((g.journey?.wind ?? 0) > 0 ? 1.2 : 1) *
    (p.slow > 0 ? 0.48 : 1) *
    (1 - 0.76 * p.stone)
  )
}

/** Only on a proposed cast, never a pathfinder per monster per frame.
 * Conservative 100 ms reaction time and current slowed speed; pauses, boost
 * and burst invulnerability are never counted as an exit. */
export function hasExit(g: Movement, zones: Forecast[], candidate: Forecast) {
  const { p, arena } = g
  const at = { x: p.x, y: p.y }
  const speed = pace(g)
  const start = Math.max(0.1, p.root)
  const limit = arena ? arena.r - p.r : 0
  outer: for (const v of paths) {
    for (let k = 0; k <= 20; k++) {
      const t = k / 10
      const travel = Math.max(0, t - start) * speed
      at.x = p.x + v.x * travel
      at.y = p.y + v.y * travel
      if (arena) {
        const dx = at.x - arena.x,
          dy = at.y - arena.y
        if (dx * dx + dy * dy > limit * limit) {
          const f = limit / Math.hypot(dx, dy)
          at.x = arena.x + dx * f
          at.y = arena.y + dy * f
        }
      }
      if (candidate.blocks(at, candidate.clock.age + t, p.r)) continue outer
      for (const z of zones) if (z.blocks(at, z.clock.age + t, p.r)) continue outer
    }
    return true
  }
  return false
}
