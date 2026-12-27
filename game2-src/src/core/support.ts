// 天干只影响本局全局属性。下卦留给武器的招式，不占用此处的格子。
export const supportLimit = 6
export const supportRanks = 3
export const supports = [
  {
    sign: '甲',
    name: '强攻',
    desc: '所有攻击的伤害提高',
    stat: '伤害',
    step: 12,
    unit: '%',
    color: '#246852',
  },
  {
    sign: '乙',
    name: '疾行',
    desc: '移动更快，便于躲开围攻',
    stat: '移动速度',
    step: 10,
    unit: '%',
    color: '#487546',
  },
  {
    sign: '丙',
    name: '扩域',
    desc: '扩大武器的攻击范围',
    stat: '攻击范围',
    step: 12,
    unit: '%',
    color: '#b74523',
  },
  {
    sign: '丁',
    name: '速攻',
    desc: '所有武器更快出招',
    stat: '攻击间隔',
    step: -7,
    unit: '%',
    color: '#a62f39',
  },
  {
    sign: '戊',
    name: '铁衣',
    desc: '每次受击抵消固定伤害',
    stat: '减伤',
    step: 2,
    unit: ' 点',
    color: '#935722',
  },
  {
    sign: '己',
    name: '健体',
    desc: '增加生命上限并等量回血',
    stat: '生命上限',
    step: 24,
    unit: ' 点',
    color: '#90652c',
  },
  {
    sign: '庚',
    name: '暴击',
    desc: '提高打出双倍伤害的概率',
    stat: '暴击率',
    step: 6,
    unit: '%',
    color: '#766340',
  },
  {
    sign: '辛',
    name: '震退',
    desc: '武器把敌人推得更远',
    stat: '击退力度',
    step: 20,
    unit: '%',
    color: '#52596a',
  },
  {
    sign: '壬',
    name: '聚灵',
    desc: '从更远处吸取灵气',
    stat: '拾取半径',
    step: 40,
    unit: '%',
    color: '#244b80',
  },
  {
    sign: '癸',
    name: '回气',
    desc: '缩短手动爆发的冷却',
    stat: '爆发冷却',
    step: -0.7,
    unit: ' 秒',
    color: '#226581',
  },
]
export function valueOfSupport(index: number, rank: number) {
  const a = supports[index],
    v = +(rank * a.step).toFixed(1)
  return (v > 0 ? '+' : '') + v + a.unit
}
export type Support = { index: number; lv: number }
export function bonuses(items: Support[]) {
  const boost = (i: number) => (items.find((s) => s.index === i)?.lv ?? 0) * supports[i].step
  const factor = (i: number) => 1 + boost(i) / 100
  return {
    damage: factor(0),
    speed: factor(1),
    range: factor(2),
    haste: factor(3),
    armor: boost(4),
    health: boost(5),
    crit: boost(6) / 100,
    force: factor(7),
    magnet: factor(8),
    burst: 6 + boost(9),
  }
}
