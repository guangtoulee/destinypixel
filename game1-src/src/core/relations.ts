import {
  branches,
  clashPairs,
  elements,
  harmPairs,
  stemClashPairs,
  pillars,
  punishmentCycles,
  stems,
  trines,
  unionPairs,
} from './baziEngine'

// 以日干为“我”。五行环从“我”向前依次是同我、我生、我克、克我、生我。
// 每对先列阴阳相同，再列阴阳相异。这里的下标可用天干序号或六十甲子序号。
const gods = [
  ['比肩', '劫财'],
  ['食神', '伤官'],
  ['偏财', '正财'],
  ['七杀', '正官'],
  ['偏印', '正印'],
]
export function tenGod(dayIndex: number, otherIndex: number): string {
  const day = stems[dayIndex % 10],
    other = stems[otherIndex % 10]
  return gods[(other.el - day.el + 5) % 5][day.polarity === other.polarity ? 0 : 1]
}

const stemImages = [
  '树林、乔木',
  '花园、草原、庄稼',
  '太阳、炉火、强光',
  '灯芯、街灯、微光',
  '高山、旷地、高楼',
  '洼地、小广场',
  '大型金属、铁塔、道路',
  '首饰、小型金属',
  '江河、湖泊、大海',
  '溪流、沟渠',
]
const branchImages = [
  '小溪、水井',
  '池塘、水井、庙宇',
  '树木、林地',
  '花园、小树、库房',
  '水库、小溪、水井',
  '阳光普照',
  '火堆、田园、道观',
  '草地、田园、农院',
  '道路、机械厂',
  '珠宝、工具、仓库',
  '庙宇、马路、旷地',
  '稻田、江河、湖海',
]
// 藏干以本气为首，其他藏干的排列顺序在不同资料中略有差异。
const hiddenStems = [
  '癸',
  '己癸辛',
  '甲丙戊',
  '乙',
  '戊乙癸',
  '丙庚戊',
  '丁己',
  '己丁乙',
  '庚壬戊',
  '辛',
  '戊辛丁',
  '壬甲',
]
const nayin = [
  '海中金',
  '炉中火',
  '大林木',
  '路旁土',
  '剑锋金',
  '山头火',
  '涧下水',
  '城头土',
  '白蜡金',
  '杨柳木',
  '泉中水',
  '屋上土',
  '霹雳火',
  '松柏木',
  '长流水',
  '沙中金',
  '山下火',
  '平地木',
  '壁上土',
  '金箔金',
  '覆灯火',
  '天河水',
  '大驿土',
  '钗钏金',
  '桑柘木',
  '大溪水',
  '沙中土',
  '天上火',
  '石榴木',
  '大海水',
]
const peachByTrine: Record<string, string> = { 申子辰: '酉', 巳酉丑: '午', 寅午戌: '卯', 亥卯未: '子' }

export function notes(index: number) {
  const { trine } = pillars[index].branch
  return {
    nayin: nayin[Math.floor(index / 2)],
    hidden: hiddenStems[index % 12],
    stemImage: stemImages[index % 10],
    branchImage: branchImages[index % 12],
    peach: peachByTrine[trine.name],
    vault: trine.name[2] + '（' + elements[trine.el] + '库）',
  }
}

type Row = [string, string]
type Lesson = { title: string; rows: Row[] }
type Combo = { label: string; kind: string; desc: string }
const stemUnions: Row[] = [
  ['甲己', '土'],
  ['乙庚', '金'],
  ['丙辛', '水'],
  ['丁壬', '木'],
  ['戊癸', '火'],
]
const stemClashes: Row[] = stemClashPairs.map((pair) => {
  const [a, b] = [...pair].map((name) => stems.find((s) => s.name === name)!)
  return [pair, b.name + elements[b.el] + '克' + a.name + elements[a.el]]
})
const seasons: Row[] = [
  ['寅卯辰', '春季东方木'],
  ['巳午未', '夏季南方火'],
  ['申酉戌', '秋季西方金'],
  ['亥子丑', '冬季北方水'],
]
const unionElements: Record<string, string> = {
  子丑: '土',
  寅亥: '木',
  卯戌: '火',
  辰酉: '金',
  巳申: '水',
  午未: '土',
}
const secretUnions: Row[] = [
  ['卯申', '卯藏乙，申藏庚，乙庚相合'],
  ['寅丑', '两支藏干有甲己、丙辛、戊癸相合'],
  ['午亥', '午藏丁己，亥藏壬甲，有丁壬、甲己相合'],
]
const breaks = ['子酉', '丑辰', '寅亥', '卯午', '巳申', '未戌']
const endings = ['子巳', '寅酉']
const directions = ['东方', '南方', '中央', '西方', '北方']
const oppositions = ['正北与正南', '东北与西南', '东北与西南', '正东与正西', '东南与西北', '东南与西北']

// 固定条目的判定与图鉴共用同一份文本。干、支分开匹配，不推断合化条件或吉凶。
type Rule = Combo & { requires: string }
function rule(kind: string, requires: string, label: string, desc: string): Rule {
  return { kind, requires, label, desc }
}
const stemRules = [
  ...stemUnions.map(([pair, element]) => {
    const names = [...pair].map((name) => {
      const s = stems.find((s) => s.name === name)!
      return name + '为' + s.polarity + elements[s.el]
    })
    return rule('五合', pair, pair + '合' + element, names.join('，') + '，两干合' + element)
  }),
  ...stemClashes.map(([pair, desc]) => rule('四冲', pair, pair + '相冲', desc + '，两干阴阳相同')),
]
const branchRules = [
  ...seasons.map(([group, desc]) =>
    rule('三会', group, group + '会' + desc.at(-1), desc + '，同一季节的地支齐聚'),
  ),
  ...unionPairs.map((pair) =>
    rule(
      '六合',
      pair,
      pair + '合' + unionElements[pair],
      pair === '午未'
        ? '午未合，此处取土，也有取火的说法'
        : pair[0] + '与' + pair[1] + '一阴一阳，相合取' + unionElements[pair],
    ),
  ),
  ...secretUnions.map(([pair, desc]) => rule('暗合', pair, pair + '暗合', desc)),
  ...clashPairs.map((pair, i) =>
    rule('六冲', pair, pair + '相冲', oppositions[i] + '，两支在地支环上相对'),
  ),
  ...harmPairs.map((pair) => {
    // 六害可从六合与六冲相交记忆，如子合丑，未冲丑。
    const partner = unionPairs.find((group) => group.includes(pair[0]))!.replace(pair[0], '')
    return rule(
      '六害',
      pair,
      pair + '相害',
      pair[0] + '合' + partner + '，' + pair[1] + '冲' + partner + '，也称相穿',
    )
  }),
  ...breaks.map((pair) =>
    rule(
      '六破',
      pair,
      pair + '相破',
      unionPairs.includes(pair) ? '这两支同时属于六合与六破' : '这两支在地支环上呈直角',
    ),
  ),
  ...endings.map(([a, b]) =>
    rule('绝', a + b, a + '入' + b + '为绝', '按图示记' + a + '入' + b + '，不同流派取法有别'),
  ),
]
const trineRules = trines.map(({ name, el }) => {
  const [start, center, end] = name,
    element = elements[el]
  return [
    rule('三合', name, name + element + '局', center + '是中神，' + end + '是' + element + '库'),
    rule(
      '半合',
      start + center,
      start + center + '半合' + element,
      '有中神' + center + '，再遇' + end + '可成' + name + element + '局',
    ),
    rule(
      '半合',
      center + end,
      center + end + '半合' + element,
      '有中神' + center + '，再遇' + start + '可成' + name + element + '局',
    ),
    rule(
      '拱合',
      start + end,
      start + end + '拱' + center,
      '缺中神' + center + '，两端相拱，补齐可成' + element + '局',
    ),
  ]
})

/** 只看已装备的柱。三合齐全时不重复列出其半合、拱合。自刑须有两柱同支。 */
export function combos(indices: number[]): Combo[] {
  const equipped = indices.map((i) => pillars[i]).filter(Boolean)
  const stemsInPlay = new Set(equipped.map((p) => p.stem.name))
  const signs = equipped.map((p) => p.branch.name)
  const has = (group: string) => [...group].every((n) => signs.includes(n))
  const result: Combo[] = []
  function add({ kind, label, desc }: Combo) {
    result.push({ kind, label, desc })
  }
  for (const group of trineRules) {
    const match = group.find((r) => has(r.requires))
    if (match) add(match)
  }
  for (const r of stemRules) if ([...r.requires].every((n) => stemsInPlay.has(n))) add(r)
  for (const r of branchRules) if (has(r.requires)) add(r)
  for (const cycle of punishmentCycles) {
    if (cycle.length === 1) {
      if (signs.indexOf(cycle) !== signs.lastIndexOf(cycle))
        add({
          kind: '相刑',
          label: cycle + cycle + '自刑',
          desc: '不同柱出现相同的' + cycle + '支，构成自刑',
        })
    } else if (cycle.length === 2) {
      if (has(cycle)) add({ kind: '相刑', label: cycle + '相刑', desc: '子刑卯，卯也刑子' })
    } else if (has(cycle)) {
      add({
        kind: '相刑',
        label: cycle + '三刑',
        desc: [...cycle].map((a, i) => a + '刑' + cycle[(i + 1) % 3]).join('，'),
      })
    } else {
      for (let i = 0; i < cycle.length; i++) {
        const a = cycle[i],
          b = cycle[(i + 1) % cycle.length]
        if (has(a + b))
          add({ kind: '相刑', label: a + '刑' + b, desc: '按' + cycle + '的循环顺序取相刑方向' })
      }
    }
  }
  return result
}

function rulesLesson(title: string, rules: Rule[], ...kinds: string[]): Lesson {
  return { title, rows: rules.filter((r) => kinds.includes(r.kind)).map((r) => [r.label, r.desc]) }
}
function godsLesson(offset: number): Lesson {
  return {
    title: '十神对照 · ' + stems[offset].name + '至' + stems[offset + 4].name + '日主',
    rows: [
      ['对照天干', stems.map((s) => s.name).join('　 ')],
      ...stems
        .slice(offset, offset + 5)
        .map<Row>((s, i) => [s.name + '日主', stems.map((_, j) => tenGod(offset + i, j)).join(' ')]),
    ],
  }
}
function imageLesson(offset: number): Lesson {
  return {
    title: '地支 · 藏干与意象（' + branches[offset].name + '至' + branches[offset + 5].name + '）',
    rows: branches
      .slice(offset, offset + 6)
      .map((b, i) => [
        b.name + elements[b.el],
        '藏' + hiddenStems[offset + i] + ' · ' + branchImages[offset + i],
      ]),
  }
}
export const lessonGroups: Lesson[] = [
  {
    title: '五行 · 方位与生克',
    rows: elements.map((el, i) => [
      directions[i] + el,
      stems[2 * i].name +
        stems[2 * i + 1].name +
        ' · ' +
        branches
          .filter((b) => b.el === i)
          .map((b) => b.name)
          .join('') +
        ' · ' +
        el +
        '生' +
        elements[(i + 1) % 5] +
        '，' +
        el +
        '克' +
        elements[(i + 2) % 5],
    ]),
  },
  {
    title: '十神 · 以日干为我',
    rows: [
      ['读法', '先辨生克，再看日干和对方天干的阴阳是否相同。'],
      ...gods.map<Row>(([same, different], i) => [
        ['同我', '我生', '我克', '克我', '生我'][i],
        '同阴阳为' + same + '，异阴阳为' + different,
      ]),
      ['别称', '七杀也称偏官，偏印也称枭神。'],
      ['示例', '癸为阴水。庚为阳金，金生水，庚就是癸的正印。'],
    ],
  },
  godsLesson(0),
  godsLesson(5),
  {
    title: '天干 · 阴阳与意象',
    rows: elements.map((el, i) => [
      el,
      stems
        .slice(2 * i, 2 * i + 2)
        .map((s, j) => s.name + '（' + s.polarity + '）' + stemImages[2 * i + j])
        .join('。'),
    ]),
  },
  imageLesson(0),
  imageLesson(6),
  rulesLesson('天干 · 五合', stemRules, '五合'),
  rulesLesson('天干 · 四冲', stemRules, '四冲'),
  rulesLesson('地支 · 六合', branchRules, '六合'),
  rulesLesson('地支 · 三会', branchRules, '三会'),
  rulesLesson('地支 · 三合', trineRules.flat(), '三合'),
  rulesLesson('地支 · 半合', trineRules.flat(), '半合'),
  rulesLesson('地支 · 拱合', trineRules.flat(), '拱合'),
  rulesLesson('地支 · 暗合与绝', branchRules, '暗合', '绝'),
  rulesLesson('地支 · 六冲', branchRules, '六冲'),
  rulesLesson('地支 · 六害（六穿）', branchRules, '六害'),
  rulesLesson('地支 · 六破', branchRules, '六破'),
  {
    title: '地支 · 相刑',
    rows: [
      ['子卯', '子刑卯，卯刑子，也叫无礼之刑。'],
      ['寅巳申', '寅刑巳，巳刑申，申刑寅。'],
      ['丑戌未', '丑刑戌，戌刑未，未刑丑。'],
      ['自刑', '辰辰、午午、酉酉、亥亥须由不同柱凑成。'],
      ['读法', '三支未齐时按相刑方向记，齐集后合并显示为三刑。'],
    ],
  },
  {
    title: '桃花与四墓库 · 按日支查',
    rows: [
      ['查法', '找日支所在的三合组，再查对应的桃花与墓库。'],
      ...trines.map<Row>(({ name, el }) => [
        name,
        '桃花在' + peachByTrine[name] + '，' + name[2] + '为' + elements[el] + '库',
      ]),
      ['合闭', '子合丑，午合未，酉合辰，卯合戌。'],
      ['冲开', '辰戌冲，丑未冲。开闭为一种取法，另有异说。'],
    ],
  },
  {
    title: '图表 · 读法与异说',
    rows: [
      ['合化', '游戏只识别组合。合后能否化为某一五行，各派有条件之别。'],
      ['暗合与绝', '这里取藏干相合的三对暗合与两组绝，另有其他取法。'],
      ['六破', '此处用六对相破，也有只讲子卯午酉依次相破的说法。'],
      ['意象', '意象是记忆干支的例子。同一景物可有多种联想。'],
      ['纳音', '从甲子起每两柱分为一组，共用一个纳音。要与日干五行分开记。'],
      ['异名', '涧下水也写作洞下水，城头土也称城墙土，泉中水也称井泉水。'],
    ],
  },
  ...Array.from(
    { length: 5 },
    (_, i): Lesson => ({
      title: '六十甲子纳音 · ' + pillars[i * 12].name + '至' + pillars[i * 12 + 11].name,
      rows: nayin.slice(i * 6, i * 6 + 6).map((name, j) => {
        const k = i * 12 + j * 2
        return [pillars[k].name + '、' + pillars[k + 1].name, name]
      }),
    }),
  ),
]
