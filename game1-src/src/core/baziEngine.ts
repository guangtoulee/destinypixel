/** 日柱按公历自然日、当地零时换日。只对日期字段做 UTC 日差，排除夏令时。 */
export function dayIndex(year: number, month: number, day: number) {
  const d = new Date(0)
  d.setUTCFullYear(year, month - 1, day)
  if (
    ![year, month, day].every(Number.isInteger) ||
    year < 1 ||
    year > 9999 ||
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  )
    throw new RangeError('请输入有效的公历日期')
  // 2000-01-07 为甲子日，负偏移也要落在 [0,59]。
  return ((((d.getTime() - Date.UTC(2000, 0, 7)) / 86400000) % 60) + 60) % 60
}

export const elements = ['木', '火', '土', '金', '水'] as const
export const colors = ['#63ffb2', '#ff794c', '#ffbd59', '#ffe9a6', '#59dfff']
export const stems = [...'甲乙丙丁戊己庚辛壬癸'].map((name, i) => ({
  name,
  el: i >> 1,
  polarity: i % 2 ? '阴' : '阳',
  form: ['棘阵', '藤鞭', '炎星', '飞刃', '山印', '流砂', '空斩', '针雨', '怒潮', '灵符'][i],
  desc: [
    '寒水减速，荆棘命中汲取生命',
    '青藤逐个缠绕，减速并连锁伤害',
    '爆裂火球，灼烧成群的敌人',
    '火刃环身，自动追击并穿刺敌人',
    '山印落地，震晕范围内的敌人',
    '流砂绕身，持续减速近处敌人',
    '挥出大范围刀芒，击退并削弱护盾',
    '高速金针齐射，贯穿多个敌人',
    '扇形浪潮穿透并推开敌人',
    '水墨符箓弹射，命中绽放灵莲',
  ][i],
  cd: [0.72, 0.63, 0.87, 0.58, 1.15, 0.5, 0.94, 0.53, 0.78, 0.74][i],
  art: [
    'jiazi',
    'jiazi',
    'dingyou',
    'dingyou',
    'gengshen',
    'guimao',
    'gengshen',
    'dingyou',
    'jiazi',
    'guimao',
  ][i],
  tool: [
    'compass_phone',
    'headphones',
    'coffee',
    'sunglasses',
    'coins',
    'coins',
    'taser',
    'sunglasses',
    'compass_phone',
    'headphones',
  ][i] as Tool,
}))
export const trines = [
  { name: '申子辰', el: 4 },
  { name: '巳酉丑', el: 3 },
  { name: '寅午戌', el: 1 },
  { name: '亥卯未', el: 0 },
]
export const branches = [...'子丑寅卯辰巳午未申酉戌亥'].map((name, i) => ({
  name,
  el: [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4][i],
  clash: (i + 6) % 12,
  trine: trines[i % 4],
  prefix: ['寒水', '玄岩', '苍林', '月华', '天枢', '赤焰', '烈阳', '坤元', '白虎', '霜金', '镇岳', '沧海'][
    i
  ],
  aura: [
    '冷却 −6%',
    '护甲 +3',
    '威力 +10%',
    '范围 +15%',
    '生命 +20',
    '暴击 +10%',
    '威力 +12%',
    '护甲 +4',
    '击退 +40%',
    '暴击 +15%',
    '生命 +30',
    '冷却 −8%',
  ][i],
}))
export const items = {
  headphones: ['改装降噪耳机', '木 · 风', '每级降低全武器冷却 8%'],
  sunglasses: ['四维分光墨镜', '金 · 光', '弹道数增加 1 / 1 / 2 / 2 / 3'],
  compass_phone: ['裂屏罗盘手机', '水 · 磁', '拾取半径翻倍，每级扩大范围 12%'],
  coffee: ['双倍冰美式', '火 · 雷', '移速 +25%，每级增加暴伤 20%'],
  taser: ['高压防狼电击器', '阳金 · 雷', '击退翻倍，每级增加威力 10%'],
  coins: ['祖传五帝铜钱串', '土 · 印', '每级护甲 +2，周期抵消一次伤害'],
}
export type Tool = keyof typeof items
export const tools = Object.keys(items) as Tool[]
export const featured = [33, 0, 39, 56, 31, 42, 4, 58]
const portraits: Record<number, string> = { 31: 'yiwei', 42: 'bingwu', 4: 'wuchen', 58: 'renxu' }
const specials: Record<string, string[]> = {
  乙未: ['夜市花艺师', '缠枝绽放流', '青萝缚灵鞭', '百花缭乱结界', '荆藤成网，沿途开花造成范围伤害'],
  丙午: ['特勤消防员', '烈焰爆破流', '离火流星', '金乌逐日炎爆', '流星齐发，连续引爆烈焰星群'],
  戊辰: ['地铁工程师', '地震镇压流', '镇岳岩印', '应龙撼地阵', '重岩群震，山印引发二次冲击'],
  壬戌: ['水下救援员', '潮汐击退流', '沧浪破', '海龙翻潮汐', '重浪回卷，追加反向潮汐击退'],
  丁酉: ['街头吉他手', '淬火刺客流', '暗火飞刃', '朱雀焚天剑阵', '漫天火刃穿刺，引发连环熔甲爆炸'],
  甲子: [
    '急诊科青年医生',
    '永动续航流',
    '寒水荆棘阵',
    '玄冥建木神域',
    '冻结藤海中的敌人，按生命上限持续汲取',
  ],
  癸卯: ['都市玄学设计师', '灵雨阵法流', '太阴灵雨符', '太阴万象灵阵', '全屏连锁符阵，高频引爆灵莲'],
  庚申: ['地下重装拳手', '破甲重击流', '白虎裂空斩', '白虎雷狱破军斩', '巨型刀芒破甲，雷链贯穿全场'],
}
export const pillars = Array.from({ length: 60 }, (_, index) => {
  const stem = stems[index % 10],
    branch = branches[index % 12],
    name = stem.name + branch.name
  const [job, style, weapon, ult, ultDesc] = specials[name] ?? [
    [
      '园林修复师',
      '花艺师',
      '夜班消防员',
      '乐队主唱',
      '地铁工程师',
      '古董店主',
      '搏击教练',
      '钟表匠',
      '潜水教练',
      '插画师',
    ][index % 10],
    stem.polarity + elements[stem.el] + '·' + stem.form + '流',
    branch.prefix + stem.form,
    '天极·' + branch.prefix + stem.form,
    '强化武器形态，额外轰击附近大片区域',
  ]
  return {
    index,
    stem,
    branch,
    name,
    job,
    style,
    weapon,
    ult,
    ultDesc,
    art: portraits[index] ?? stem.art,
    tool: stem.tool,
    color: [
      '#54efb5',
      '#62f4cd',
      '#ff9854',
      '#ff7749',
      '#eeb869',
      '#f5ae57',
      '#ffcd62',
      '#fff5b8',
      '#52c1ff',
      '#ab9bff',
    ][index % 10],
    pair: name === '庚申' ? '纯阳金' : elements[stem.el] + elements[branch.el],
  }
})
export function generates(a: number, b: number) {
  return (a + 1) % 5 === b
}
export const stemClashPairs = ['甲庚', '乙辛', '丙壬', '丁癸']
function stemClash(i: number, j: number) {
  const a = pillars[i].stem.name,
    b = pillars[j].stem.name
  return stemClashPairs.includes(a + b) || stemClashPairs.includes(b + a)
}
export function counters(i: number, j: number) {
  return (
    (pillars[i].stem.el + 2) % 5 === pillars[j].stem.el ||
    branches[i % 12].clash === j % 12 ||
    stemClash(i, j)
  )
}
export function trineOf(indices: number[]) {
  return trines.find((t) => [...t.name].every((n) => indices.some((i) => pillars[i].branch.name === n)))
}

export const slots = ['年柱', '月柱', '日柱', '时柱', '大运', '流年'] as const
// 以日支为起点。刑按有向关系取值，子卯双向，辰午酉亥遇同支自刑。
export const clashPairs = ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥']
export const harmPairs = ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌']
export const unionPairs = ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未']
export const punishmentCycles = ['子卯', '寅巳申', '丑戌未', '辰', '午', '酉', '亥']
export type BranchRule = 'clash' | 'harm' | 'punish' | 'union'
export const branchLabels = { clash: '六冲', harm: '六害', punish: '相刑', union: '六合' }
export function branchTarget(branch: number, rule: BranchRule) {
  const name = branches[branch].name
  const table = { clash: clashPairs, harm: harmPairs, punish: punishmentCycles, union: unionPairs }[rule]
  const group = table.find((pair) => pair.includes(name))!
  return branches.findIndex((b) => b.name === group[(group.indexOf(name) + 1) % group.length])
}
export function branchLesson(branch: number, rule: BranchRule) {
  const a = branches[branch].name,
    b = branches[branchTarget(branch, rule)].name
  if (rule === 'punish') return a === b ? a + b + '自刑' : a + '刑' + b
  return a + b + '相' + { clash: '冲', harm: '害', union: '合' }[rule]
}
export function controls(a: number, b: number) {
  return (a + 2) % 5 === b
}
export function counterLesson(i: number, j: number) {
  const a = pillars[i],
    b = pillars[j]
  if (a.branch.clash === j % 12) return branchLesson(i % 12, 'clash')
  if (stemClash(i, j)) return a.stem.name + b.stem.name + '相冲'
  return controls(a.stem.el, b.stem.el) ? elements[a.stem.el] + '克' + elements[b.stem.el] : ''
}
export function activeTrines(indices: number[]) {
  const signs = new Set(indices.map((i) => pillars[i].branch.name))
  return trines.filter((t) => [...t.name].every((b) => signs.has(b)))
}
