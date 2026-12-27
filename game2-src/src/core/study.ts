import { gua, hex, baseLabel } from './gua'
import type { Game } from './game'
import { decorativeRandom } from './settings'

export interface Question {
  prompt: string
  choices: string[]
  answer: number
  explain: string
  target?: number
}
type Topic = 'symbol' | 'place' | 'route' | 'pair'
type Response = number | 'skip' | 'dismiss' | 'hint'
type Lesson = { topic: Topic; i: number; j: number }
type RecordEntry = { attempts: number; correct: number; run: number }
const key = 'bagua.recall.v1'
const valid = (v: number) => Number.isInteger(v) && v >= 0 && v < 8
const count = (v: number) => (Number.isSafeInteger(v) && v >= 0 ? v : 0)
const idOf = (l: Lesson) => l.topic + '-' + l.i + (l.topic === 'pair' ? '-' + l.j : '')
const storage = () => (typeof window === 'undefined' ? undefined : window.localStorage)
const concept = (i: number) => gua[i].glyph + ' ' + baseLabel(i) + '在' + gua[i].dir + '，' + gua[i].verse
const contrast = [7, 6, 5, 4, 3, 2, 1, 0]
const goals = [
  '让爆发立刻充满',
  '立即恢复三成生命',
  '提高三成伤害',
  '召来雷击清路',
  '加快脚步',
  '冻结追兵',
  '格挡一次伤害',
  '聚拢灵气并缓慢恢复',
]
function blank() {
  return {
    run: 0,
    skips: 0,
    silentUntil: 0,
    seen: Array<number>(8).fill(0),
    pairs: [] as number[],
    retry: [] as Lesson[],
    scores: {} as Record<string, RecordEntry>,
  }
}
function read() {
  const data = blank()
  try {
    const d = JSON.parse(storage()?.getItem(key) || 'null')
    if (!d) return data
    data.run = count(d.run)
    data.skips = count(d.skips)
    data.silentUntil = count(d.silentUntil)
    data.seen = gua.map((a) => count(d.seen?.[a.index]))
    if (Array.isArray(d.pairs))
      data.pairs = [...new Set<number>(d.pairs.filter((v: number) => count(v) === v && v < 64))]
    if (Array.isArray(d.retry))
      data.retry = d.retry
        .filter(
          (r: Lesson) =>
            r &&
            ['symbol', 'place', 'route', 'pair'].includes(r.topic) &&
            valid(r.i) &&
            valid(r.j) &&
            r.i !== r.j,
        )
        .slice(0, 8)
    for (const name of Object.keys(d.scores ?? {})) {
      if (!/^(?:(?:symbol|place|route)-[0-7]|pair-[0-7]-[0-7])$/.test(name)) continue
      const v = d.scores[name]
      data.scores[name] = { attempts: count(v?.attempts), correct: count(v?.correct), run: count(v?.run) }
    }
  } catch {
    /* 读不到旧记录时从空白页开始，角色存档不受影响。 */
  }
  return data
}
export function clearStudy() {
  try {
    storage()?.removeItem(key)
  } catch {
    /* 会话内仍可清空 */
  }
}

// 与战斗状态机分离。只允许在玩家本来就停下的页面发起回忆。
export class Study {
  private data = read()
  private waitUntil = 30
  private invitations = 0
  private offered = new Set<string>()
  private random = decorativeRandom(Date.now())
  private pending?: { lesson: Lesson; question: Question; practice: boolean }
  private recap: string[] = []
  constructor(private g: Game) {
    this.data.run++
    this.see(g.p.index)
  }
  private save() {
    try {
      storage()?.setItem(key, JSON.stringify(this.data))
    } catch {
      /* 只在本局保留 */
    }
  }
  clear() {
    clearStudy()
    this.data = blank()
    this.data.run = 1
    this.data.seen[this.g.p.index] = 1
    this.pending = undefined
    this.recap = []
    this.offered.clear()
    this.invitations = 0
    this.waitUntil = this.g.time + 30
  }
  get review() {
    return [concept(this.g.p.index), ...this.recap.filter((s) => s !== concept(this.g.p.index)).slice(0, 1)]
  }
  get stamps() {
    return Object.values(this.data.scores).filter((v) => v.correct > 0).length
  }
  see(i: number) {
    if (!valid(i)) return
    this.data.seen[i]++
    this.g.trace?.('seen', { index: i })
    this.recap.unshift(concept(i))
    this.recap.length = Math.min(3, this.recap.length)
    this.save()
  }
  forge(i: number, j: number) {
    const v = 8 * i + j
    if (!this.data.pairs.includes(v)) this.data.pairs.push(v)
    this.data.seen[i]++
    this.data.seen[j]++
    this.recap.unshift(
      '上' + gua[i].glyph + gua[i].name + '下' + gua[j].glyph + gua[j].name + '，' + hex(i, j).name,
    )
    this.g.trace?.('forge', { upper: i, lower: j, no: hex(i, j).no })
    this.save()
  }
  private lessons(practice: boolean) {
    const d = this.data
    const list: Lesson[] = []
    for (const a of gua) {
      const i = a.index
      if (!d.seen[i]) continue
      const j = contrast[i]
      list.push({ topic: 'symbol', i, j }, { topic: 'place', i, j })
      if (i === 3 && d.seen[6]) list.push({ topic: 'route', i, j: 6 })
    }
    for (const v of d.pairs) {
      const i = v >> 3,
        j = v & 7
      if (i !== j && d.seen[i] && d.seen[j]) list.push({ topic: 'pair', i, j })
    }
    const rank = (l: Lesson) => {
      const score = d.scores[idOf(l)]
      const familiar = score?.correct ?? 0
      return (
        familiar * 30 +
        (score?.attempts ?? 0) * 4 +
        (l.topic === 'symbol' ? 0 : 1) +
        (l.i === this.g.p.index && this.invitations === 0 ? -3 : 0) +
        Math.min(1, d.seen[l.i] / 20)
      )
    }
    return list
      .filter((l) => practice || (!this.offered.has(idOf(l)) && (d.scores[idOf(l)]?.correct ?? 0) < 2))
      .sort((a, b) => rank(a) - rank(b))
  }
  get available() {
    return (
      this.g.options.recall &&
      !this.pending &&
      this.invitations < 2 &&
      this.data.run > this.data.silentUntil &&
      this.g.time >= this.waitUntil &&
      !['fight', 'cutin'].includes(this.g.phase) &&
      (this.data.retry.length > 0 || this.lessons(false).length > 0)
    )
  }
  start(review = false): Question | undefined {
    if (this.pending) return this.pending.question
    if (this.g.phase === 'fight' || this.g.phase === 'cutin' || (!review && !this.available)) return
    const list = this.lessons(review)
    const retry = !review && this.data.retry[0]
    // 第二次优先把已经见过的上下卦或方位放到新的情景中。
    const transfer = this.invitations === 1 && list.find((l) => l.topic === 'pair' || l.topic === 'route')
    const lesson =
      retry || (!review && transfer) || list[review ? Math.floor(this.random() * list.length) : 0]
    if (!lesson) return
    if (!review) {
      this.invitations++
      this.waitUntil = this.g.time + 90
      this.offered.add(idOf(lesson))
    }
    const { topic, i, j } = lesson
    const a = gua[i],
      b = gua[j]
    const q: Question = {
      prompt: '想' + goals[i] + '，' + a.dir + '是哪一卦？',
      choices: [a.glyph, b.glyph],
      answer: 0,
      explain: concept(i) + '。' + concept(j) + '。',
      target: i,
    }
    if (topic === 'place') {
      q.prompt = baseLabel(i) + '在本境的哪个方位？'
      q.choices = [a.dir, b.dir]
    } else if (topic === 'route') {
      q.prompt = '站在东北的艮阵，去正东的震阵，该往哪走？'
      q.choices = ['向南', '向东']
      q.explain = '震在本境正东。你已在东北，向南直走就能从艮到震。'
    } else if (topic === 'pair') {
      q.prompt = '上' + a.nature + '下' + b.nature + '，合成哪一卦？'
      q.choices = [hex(i, j).name, hex(j, i).name]
      q.explain = '上' + a.name + '下' + b.name + '为' + q.choices[0] + '，交换后是' + q.choices[1] + '。'
      delete q.target
    }
    if (retry) {
      if (topic === 'symbol') q.prompt = a.verse + '，哪一枚符号表示' + a.nature + '？'
      if (topic === 'place') q.prompt = '从本境中心出发，去' + a.name + '阵应该往哪走？'
      if (topic === 'route') q.prompt = '本境震在东，站在艮阵看它在你哪边？'
      if (topic === 'pair') q.prompt = '上卦' + a.name + '，下卦' + b.name + '，合起来是什么？'
    }
    if (this.random() < 0.5) {
      q.choices.reverse()
      q.answer = 1
    }
    this.g.trace?.('recall', { topic, i, j, review })
    this.pending = { lesson, question: q, practice: review }
    return q
  }
  respond(index: Response) {
    if (!this.pending) return
    const { lesson, question, practice } = this.pending
    this.pending = undefined
    const d = this.data,
      name = idOf(lesson)
    const result = typeof index === 'number' ? (question.answer === index ? 'correct' : 'wrong') : index
    this.g.trace?.('response', { name, result, practice })
    if (practice) return
    if (result === 'dismiss' || result === 'skip') {
      if (result === 'skip' && ++d.skips >= 2) {
        d.silentUntil = d.run + 1
        d.skips = 0
      }
    } else {
      d.skips = 0
      d.retry = d.retry.filter((l) => idOf(l) !== name)
      const score = (d.scores[name] ??= { attempts: 0, correct: 0, run: 0 })
      score.attempts++
      if (result === 'correct') {
        if (score.run !== d.run) score.correct++
        score.run = d.run
      } else {
        if (result === 'wrong') score.correct = 0
        d.retry.unshift(lesson)
      }
    }
    this.save()
  }
}
