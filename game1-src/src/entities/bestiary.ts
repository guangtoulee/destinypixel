import type { Kind } from '../core/model'

export const names: Record<Kind, string> = {
  imp: '山海小妖',
  head: '飞头蛮',
  wisp: '狐火',
  bat: '血蝠',
  yaksha: '街头夜叉',
  harpy: '鹰身女妖',
  kappa: '河童',
  warden: '夜巡卫',
  gargoyle: '石像鬼',
  golem: '石甲巨像',
  oni: '赤鬼',
  wyrm: '蛟龙',
  gudiao: '山海经 · 蛊雕',
  minotaur: '弥诺陶洛斯牛头怪',
  siren: '塞壬女妖',
  qiongqi: '穷奇幼体',
  cerberus: '地狱双头犬',
  thunder: '雷兽',
  spider: '络新妇',
  knight: '无头骑士',
  manticore: '蝎尾狮',
  medusa: '美杜莎',
  taotie: '饕餮',
  hydra: '九头蛇',
  baihu: '白虎',
}

export const mobsByTier = [
  ['imp', 'head', 'wisp', 'bat'],
  ['yaksha', 'harpy', 'kappa', 'warden'],
  ['gargoyle', 'golem', 'oni', 'wyrm'],
] as const
export const elites = [
  'gudiao',
  'minotaur',
  'siren',
  'qiongqi',
  'cerberus',
  'thunder',
  'spider',
  'knight',
  'manticore',
] as const
export const bosses = ['medusa', 'taotie', 'hydra', 'baihu'] as const
export type Boss = (typeof bosses)[number]
type Elite = (typeof elites)[number]
type Tier = 0 | 1 | 2 | 3 | 4
const tiers = new Map<Kind, Tier>()
;[...mobsByTier, elites, bosses].forEach((group, i) => {
  for (const kind of group) tiers.set(kind, i as Tier)
})
export function tierOf(kind: Kind): Tier {
  return tiers.get(kind)!
}

export const wavesByMap: Elite[][][] = [
  [['gudiao'], ['minotaur'], ['siren'], ['qiongqi', 'cerberus']],
  [['spider'], ['siren'], ['manticore'], ['knight', 'cerberus']],
  [['thunder'], ['knight'], ['qiongqi'], ['minotaur', 'manticore']],
]
export const bossesByMap: Boss[][] = [['medusa', 'taotie'], ['hydra'], ['baihu']]
