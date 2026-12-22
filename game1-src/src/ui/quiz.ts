import './quiz.css'
import { palaces, palaceName } from '../core/bagua'
import {
  pillars,
  elements,
  branches,
  branchLesson,
  branchTarget,
  punishmentCycles,
  generates,
  controls,
} from '../core/baziEngine'

type Question = {
  label: string
  mark: string
  prompt: string
  answers: string[]
  correct: number
  why: string
}

// Local shuffle keeps visits to the guide independent of wave and loot rolls.
function lessonSet(index: number, round: number): Question[] {
  const { stem, branch } = pillars[index]
  let seed = (index + 1) * 4049 + (round + 1) * 967
  function shuffle<T>(values: T[]) {
    for (let i = values.length - 1; i > 0; i--) {
      seed = (seed * 48271) % 2147483647
      const j = seed % (i + 1)
      ;[values[i], values[j]] = [values[j], values[i]]
    }
    return values
  }
  function card(
    label: string,
    mark: string,
    prompt: string,
    answer: string,
    others: string[],
    why: string,
  ): Question {
    const answers = shuffle([answer, ...others])
    return { label, mark, prompt, answers, correct: answers.indexOf(answer), why }
  }
  // Begin with a trigram that generates the day stem. Subsequent sets cover all eight.
  const signs = palaces.filter((p) => p.lines)
  const begin = signs.findIndex((p) => generates(p.el, stem.el))
  const palace = signs[(begin + round) % signs.length]
  const other = shuffle(signs.filter((p) => p !== palace))
  const element = elements[stem.el]
  const source = elements.find((_, i) => generates(i, stem.el))!
  const check = elements.find((_, i) => controls(i, stem.el))!
  const gives = elements.find((_, i) => generates(stem.el, i))!
  const holds = elements.find((_, i) => controls(stem.el, i))!
  const pl = elements[palace.el]
  const relation =
    pl === source
      ? pl + '生' + element
      : pl === check
        ? pl + '克' + element
        : pl === gives
          ? element + '生' + pl
          : pl === holds
            ? element + '克' + pl
            : '与日干同属' + pl
  const trigrams = card(
    '后天八卦',
    '<span class="qz-lines" aria-hidden="true">' +
      [...palace.lines].map((v) => '<i class="qz-line-' + v + '"></i>').join('') +
      '</span>',
    '「' + palace.name + '」怎么读？在后天八卦中位于哪一方？',
    palace.pin + ' · ' + palace.dir,
    [other[0].pin + ' · ' + palace.dir, palace.pin + ' · ' + other[1].dir],
    palaceName(palace) +
      '，读 ' +
      palace.pin +
      '，居' +
      palace.dir +
      '，属' +
      pl +
      '。口诀「' +
      palace.verse +
      '」。对本局日干' +
      stem.name +
      element +
      '而言，' +
      relation +
      '。',
  )
  const outward = round % 2 === 1
  const pair = (a: string, b: string) => a + '、' + b
  const basic = card(
    '五行生克',
    stem.name,
    '日干「' +
      stem.name +
      '」属' +
      element +
      '，' +
      (outward ? '它依次生什么、克什么？' : '哪一行生它，哪一行克它？'),
    outward ? pair(gives, holds) : pair(source, check),
    outward ? [pair(holds, gives), pair(source, check)] : [pair(check, source), pair(gives, holds)],
    '以' +
      stem.name +
      element +
      '为「我」。' +
      source +
      '生' +
      element +
      '，' +
      check +
      '克' +
      element +
      '。反过来看，' +
      element +
      '生' +
      gives +
      '，' +
      element +
      '克' +
      holds +
      '。',
  )
  const b = index % 12
  const target = (rule: 'clash' | 'harm' | 'punish') => branches[branchTarget(b, rule)].name
  const a = target('clash'),
    h = target('harm'),
    p = target('punish')
  const group = punishmentCycles.find((g) => g.includes(branch.name))!
  const note =
    group.length === 1
      ? '辰、午、酉、亥各自再遇同支时构成自刑。'
      : group.length === 2
        ? '子与卯互刑。'
        : '本局按「' + [...group, group[0]].join(' → ') + '」的方向取刑。'
  const order = (first: string, second: string, third: string) => [first, second, third].join(' · ')
  // 寅刑巳又害巳，申刑寅又冲寅。循环移位可避免部分地支出现重复选项。
  const branchCard = card(
    '地支刑冲害',
    branch.name,
    '从日支「' + branch.name + '」出发，哪组依次对应冲、害、刑？',
    order(a, h, p),
    [order(h, p, a), order(p, a, h)],
    branchLesson(b, 'clash') +
      '，' +
      branchLesson(b, 'harm') +
      '，' +
      branchLesson(b, 'punish') +
      '。' +
      note,
  )
  return [trigrams, basic, branchCard]
}

export class Quiz {
  private questions: Question[]
  private queue = [0, 1, 2]
  private solved = new Set<number>()
  private selected = -1
  private round = 0
  private rewarded = false
  private reviewing = false
  constructor(private index: number) {
    this.questions = lessonSet(index, 0)
  }

  // The owning run grants the shield on the transition to 3/3, never during render.
  act(value: string): boolean {
    if (this.selected === -1) {
      if (!/^pick-[0-2]$/.test(value)) return false
      this.selected = Number(value.slice(-1))
      const current = this.queue[0]
      if (this.selected === this.questions[current].correct) this.solved.add(current)
      if (this.solved.size === 3 && !this.rewarded) {
        this.rewarded = true
        return true
      }
      return false
    }
    if (value === 'next' && this.queue.length > 1) {
      this.queue.shift()
    } else if (value === 'retry' && this.queue.length === 1 && this.solved.size < 3) {
      this.queue = [0, 1, 2].filter((n) => !this.solved.has(n))
      this.reviewing = true
    } else if (value === 'again' && this.solved.size === 3) {
      this.questions = lessonSet(this.index, ++this.round)
      this.queue = [0, 1, 2]
      this.solved.clear()
      this.reviewing = false
    } else return false
    this.selected = -1
    return false
  }

  render(): string {
    const n = this.queue[0],
      q = this.questions[n]
    const answered = this.selected !== -1,
      correct = this.selected === q.correct
    const complete = this.solved.size === 3
    const action = this.queue.length > 1 ? 'next' : complete ? 'again' : 'retry'
    const label =
      action === 'next'
        ? '下一题'
        : action === 'again'
          ? '再练一组'
          : '重试错题（' + (3 - this.solved.size) + '）'
    const progress = this.questions
      .map((_, i) => '<i class="' + (this.solved.has(i) ? 'qz-ok' : i === n ? 'qz-now' : '') + '"></i>')
      .join('')
    const answers = q.answers
      .map((s, i) => {
        const state = answered ? (i === q.correct ? 'qz-right' : i === this.selected ? 'qz-wrong' : '') : ''
        const flag = state === 'qz-right' ? '✓' : state === 'qz-wrong' ? '×' : 'ABC'[i]
        return `<button type="button" class="${state}" data-act="quiz-pick-${i}" ${answered ? 'disabled' : ''}><b>${flag}</b>${s}</button>`
      })
      .join('')
    const reward = this.rewarded ? '本局护盾已领取' : '三题全对可得一次免伤护盾'
    return `<section class="qz">
      <div class="qz-head"><span>${pillars[this.index].name}　·　${this.reviewing ? '错题回顾' : '随堂试炼'}</span>
        <span class="qz-meter">${progress} 已答对 ${this.solved.size} / 3</span></div>
      <div class="qz-task"><div class="qz-mark">${q.mark}</div><div><span>第 ${n + 1} 题　${q.label}</span><strong>${q.prompt}</strong></div></div>
      <div class="qz-answers">${answers}</div>
      <div class="qz-info" aria-live="polite">${answered ? `<strong class="${correct ? 'qz-pass' : 'qz-hint'}">${complete ? '三题全对' : correct ? '回答正确' : '再看一遍'}</strong><span>${q.why}</span>` : '选择一项查看解析。答错后可在本组结束时重试。'}</div>
      <div class="qz-foot"><div><svg width="19" height="21" viewBox="0 0 20 22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" d="M10 1 18 4V11Q18 16 10 21Q2 16 2 11V4Z"/><path fill="currentColor" d="M10 5 13 10 10 15 7 10Z"/></svg>${reward}</div>
        ${answered ? `<button type="button" data-act="quiz-${action}">${label}　›</button>` : ''}</div>
    </section>`
  }
}
