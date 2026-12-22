import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

// Can run on its own or be imported by check.mjs. Do not seed or consume the combat RNG.
const vite = await createServer({
  root: fileURLToPath(new URL('..', import.meta.url)),
  server: { middlewareMode: true, watch: null, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
const [{ pillars }, { tenGod, combos, notes, lessonGroups }, { Quiz }] = await Promise.all([
  vite.ssrLoadModule('/src/core/baziEngine.ts'),
  vite.ssrLoadModule('/src/core/relations.ts'),
  vite.ssrLoadModule('/src/ui/quiz.ts'),
]).finally(() => vite.close())

// Independent lookup tables. Both axes run from 甲 to 癸, with the day stem on the left.
const gods = [
  '比肩劫财食神伤官偏财正财七杀正官偏印正印',
  '劫财比肩伤官食神正财偏财正官七杀正印偏印',
  '偏印正印比肩劫财食神伤官偏财正财七杀正官',
  '正印偏印劫财比肩伤官食神正财偏财正官七杀',
  '七杀正官偏印正印比肩劫财食神伤官偏财正财',
  '正官七杀正印偏印劫财比肩伤官食神正财偏财',
  '偏财正财七杀正官偏印正印比肩劫财食神伤官',
  '正财偏财正官七杀正印偏印劫财比肩伤官食神',
  '食神伤官偏财正财七杀正官偏印正印比肩劫财',
  '伤官食神正财偏财正官七杀正印偏印劫财比肩',
].map((row) => row.match(/../gu))
const pairs = {
  五合: '甲己 乙庚 丙辛 丁壬 戊癸',
  四冲: '甲庚 乙辛 丙壬 丁癸',
  六合: '子丑 寅亥 卯戌 辰酉 巳申 午未',
  六害: '子未 丑午 寅巳 卯辰 申亥 酉戌',
  六冲: '子午 丑未 寅申 卯酉 辰戌 巳亥',
  绝: '子巳 寅酉',
  暗合: '卯申 寅丑 午亥',
  六破: '子酉 丑辰 寅亥 卯午 巳申 未戌',
  半合: '申子 子辰 巳酉 酉丑 寅午 午戌 亥卯 卯未',
  拱合: '申辰 巳丑 寅戌 亥未',
  相刑: '子卯 寅巳 巳申 申寅 丑戌 戌未 未丑 辰辰 午午 酉酉 亥亥',
}
const nayin = [
  '海中金 炉中火 大林木 路旁土 剑锋金 山头火',
  '涧下水 城头土 白蜡金 杨柳木 泉中水 屋上土',
  '霹雳火 松柏木 长流水 沙中金 山下火 平地木',
  '壁上土 金箔金 覆灯火 天河水 大驿土 钗钏金',
  '桑柘木 大溪水 沙中土 天上火 石榴木 大海水',
].flatMap((line) => line.split(' '))
const hidden = '癸 己癸辛 甲丙戊 乙 戊乙癸 丙庚戊 丁己 己丁乙 庚壬戊 辛 戊辛丁 壬甲'.split(' ')
const branches = '子丑寅卯辰巳午未申酉戌亥'
const labels = new Set()
assert.equal(pillars.length, 60)
assert.deepEqual(combos([]), [])
for (const { index: i, name: day } of pillars) {
  const n = notes(i)
  assert.equal(n.peach, '酉午卯子'[i % 4], day)
  assert.equal(n.vault, ['辰（水库）', '丑（金库）', '戌（火库）', '未（木库）'][i % 4], day)
  assert.equal(n.hidden, hidden[i % 12], day)
  assert.equal(n.nayin, nayin[Math.floor(i / 2)], day)
  assert(n.stemImage && n.branchImage, day)
  assert.deepEqual(combos([i]), [])
  for (const { index: j, name: other } of pillars) {
    const msg = day + '、' + other
    assert.equal(tenGod(i, j), gods[i % 10][j % 10], msg)
    const list = combos([i, j])
    assert.deepEqual(list, combos([j, i]), msg)
    const expected = []
    for (const [kind, groups] of Object.entries(pairs)) {
      const k = kind === '五合' || kind === '四冲' ? 0 : 1
      if (groups.includes(day[k] + other[k]) || groups.includes(other[k] + day[k])) expected.push(kind)
    }
    assert.deepEqual(list.map((c) => c.kind).sort(), expected.sort(), msg)
    for (const { label, desc } of list) {
      assert(label && desc && !desc.includes('undefined'), msg)
      labels.add(label)
    }
  }
}
for (const label of ['丙辛合水', '午未合土', '子入巳为绝', '寅入酉为绝', '申刑寅', '辰辰自刑']) {
  assert(labels.has(label), label)
}
const triples = {
  三会: '寅卯辰 巳午未 申酉戌 亥子丑',
  三合: '申子辰 巳酉丑 寅午戌 亥卯未',
  相刑: '寅巳申 丑戌未',
}
for (const [kind, groups] of Object.entries(triples)) {
  for (const group of groups.split(' ')) {
    const ids = [...group].map((b) => branches.indexOf(b))
    const list = combos(ids)
    assert.deepEqual(list, combos(ids.reverse()), group)
    assert.deepEqual(
      list.filter((c) => c.kind === kind).map((c) => c.label.slice(0, 3)),
      [group],
    )
    if (kind === '三合') assert(!list.some((c) => c.kind === '半合' || c.kind === '拱合'), group)
  }
}
assert.equal(combos([8, 0, 4, 5, 9, 1]).filter((c) => c.kind === '三合').length, 2)
for (const { title, rows } of lessonGroups) {
  assert(title && rows.length >= 4 && rows.length <= 8, title)
  for (const [name, text] of rows)
    assert(name && text && text.length <= 36 && !text.includes('undefined'), title)
}
const headings = lessonGroups.map((g) => g.title).join(' ')
for (const topic of [
  ...Object.keys(pairs),
  ...Object.keys(triples),
  '藏干',
  '十神',
  '墓库',
  '桃花',
  '纳音',
  '意象',
]) {
  assert(headings.includes(topic), topic)
}
console.log('通过 · 3600 组干支与十神对照、三合三会三刑、双三合、60 组日柱资料与图鉴')

// Drive only Quiz's public API. Check displayed options against a separate answer key,
// including branches where two positions (e.g. 寅害巳、寅刑巳) have the same answer.
const trigrams = {
  震: ['zhèn · 东方', '001', '木'],
  离: ['lí · 南方', '101', '火'],
  兑: ['duì · 西方', '011', '金'],
  坎: ['kǎn · 北方', '010', '水'],
  艮: ['gèn · 东北', '100', '土'],
  巽: ['xùn · 东南', '110', '木'],
  坤: ['kūn · 西南', '000', '土'],
  乾: ['qián · 西北', '111', '金'],
}
const cycle = {
  木: ['水、金', '火、土'],
  火: ['木、水', '土、金'],
  土: ['火、木', '金、水'],
  金: ['土、火', '水、木'],
  水: ['金、土', '木、火'],
}
const branchKey =
  '午未卯 未午戌 申巳巳 酉辰子 戌卯辰 亥寅申 子丑午 丑子丑 寅亥寅 卯戌酉 辰酉未 巳申亥'.split(' ')
function answer(quiz, expected, wrong, reward) {
  const html = quiz.render()
  const choices = [...html.matchAll(/data-act="quiz-pick-(\d)"[^>]*><b>.<\/b>([^<]+)<\/button>/gu)]
  assert.equal(choices.length, 3, expected)
  assert.equal(new Set(choices.map((m) => m[2])).size, 3, expected)
  const right = choices.find((m) => m[2] === expected)
  assert(right, expected)
  const pick = wrong ? choices.find((m) => m !== right) : right
  assert.equal(quiz.act('pick-' + pick[1]), reward, expected)
  const after = quiz.render()
  assert(after.includes('qz-right') && !after.includes('undefined'), expected)
  assert.equal(after.includes('qz-wrong'), wrong, expected)
  assert.equal(quiz.act('pick-' + right[1]), false)
  assert.equal(quiz.render(), after, '重复点击不能改变答题结果')
}
for (const { index, name } of pillars) {
  const quiz = new Quiz(index)
  const element = '木木火火土土金金水水'[index % 10]
  const seen = new Set()
  for (let round = 0; round < 8; round++) {
    const page = quiz.render()
    const sign = page.match(/「(.)」怎么读/u)?.[1]
    assert(sign in trigrams, name)
    seen.add(sign)
    const [key, lines, el] = trigrams[sign]
    assert.equal([...page.matchAll(/qz-line-([01])/g)].map((m) => m[1]).join(''), lines, sign)
    if (round === 0) assert.equal(el, cycle[element][0][0], name)
    const keys = [key, cycle[element][round % 2], [...branchKey[index % 12]].join(' · ')]
    // Rotate through all eight possible patterns of mistakes on the first set.
    const mistakes = round === 0 ? index % 8 : 0
    const retry = []
    for (const [i, expected] of keys.entries()) {
      const wrong = Boolean(mistakes & (1 << i))
      if (wrong) retry.push(expected)
      answer(quiz, expected, wrong, round === 0 && !mistakes && i === 2)
      if (i < 2) assert.equal(quiz.act('next'), false)
    }
    if (retry.length) {
      assert(quiz.render().includes('quiz-retry'))
      assert.equal(quiz.act('retry'), false)
      for (const [i, expected] of retry.entries()) {
        answer(quiz, expected, false, i === retry.length - 1)
        if (i + 1 < retry.length) assert.equal(quiz.act('next'), false)
      }
    }
    assert(quiz.render().includes('quiz-again'))
    assert.equal(quiz.act('again'), false)
  }
  assert.equal(seen.size, 8, name)
}
console.log('通过 · 60 日柱 × 8 轮随堂试炼、卦象与读音方位、生克刑冲害、错题回顾和每局护盾限领')
