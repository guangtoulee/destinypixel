export type Kind =
  | 'imp'
  | 'head'
  | 'wisp'
  | 'bat'
  | 'yaksha'
  | 'harpy'
  | 'kappa'
  | 'warden'
  | 'gargoyle'
  | 'golem'
  | 'oni'
  | 'wyrm'
  | 'gudiao'
  | 'minotaur'
  | 'siren'
  | 'qiongqi'
  | 'cerberus'
  | 'thunder'
  | 'spider'
  | 'knight'
  | 'manticore'
  | 'medusa'
  | 'taotie'
  | 'hydra'
  | 'baihu'
export type Point = { x: number; y: number }
export interface Actor extends Point {
  r: number
  hp: number
  maxHp: number
  flash: number
  face: number
  moving: boolean
  kx: number
  ky: number
}
export interface Enemy extends Actor {
  id: number
  kind: Kind
  rank: 0 | 1 | 2
  speed: number
  index: number
  shield: number
  maxShield: number
  stun: number
  slow: number
  burn: number
  burnSource?: number
  phantom?: boolean
  quest?: boolean
}
export interface Player extends Actor {
  index: number
  invuln: number
  slow: number
  stone: number
  root: number
}
export interface World {
  trace?(event: string, info?: Record<string, number | string | boolean>): void
  p: Player
  level: number
  mapId: number
  danger: boolean
  main?: { lv: number; ult: boolean }
  enemies: Enemy[]
  time: number
  w: number
  h: number
  arena: null | { x: number; y: number; r: number }
  hurt(damage: number, source: Point, force?: number): void
  message(s: string): void
  shake(power: number): void
  particles(p: Point, color: string, n: number): void
  ring(p: Point, color: string, r: number, duration?: number): void
  cutin(boss: Enemy): void
}
