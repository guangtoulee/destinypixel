import { options, updateOptions } from '../core/settings'
import { type Question, clearStudy } from '../core/study'
import { gua, baseLabel } from '../core/gua'
import type { Game } from '../core/game'
import { bars } from './signs'

const stamp = (s: string) => s.replace(/[☰-☷]/g, (mark) => bars(gua[mark.codePointAt(0)! - 0x2630].lines))

function answerLabel(s: string) {
  const a = gua.find((v) => v.glyph === s)
  return a ? '从上到下' + [...a.lines].map((v) => (v === '1' ? '实' : '断')).join('、') : s
}

// 复习嵌在已有面板中。战斗按键和普通选卡完全不经过答题逻辑。
export class Journal {
  private question?: Question
  private reveal = false
  private result?: number | 'hint'
  private dismissed = false
  get expanded() {
    return this.reveal
  }
  reset(g?: Game, explicit = false) {
    if (this.question && this.result === undefined)
      g?.study.respond(explicit || this.reveal ? 'skip' : 'dismiss')
    this.question = undefined
    this.reveal = false
    this.result = undefined
    this.dismissed = false
  }
  private panel(g: Game, review: boolean) {
    const q = this.question
    if (!q)
      return review
        ? '<button data-act="ask" class="thin">战后自查 · 印记 ' + g.study.stamps + '</button>'
        : ''
    if (!this.reveal)
      return '<div class="invite"><button data-act="ask">试着认一卦<span>答对收印记</span></button><button data-act="pass">跳过</button></div>'
    if (this.result === undefined) {
      return (
        '<div class="thought"><b>' +
        stamp(q.prompt) +
        '</b><div>' +
        q.choices
          .map(
            (v, i) =>
              '<button class="thin" data-act="reply' +
              i +
              '" aria-label="' +
              answerLabel(v) +
              '">' +
              stamp(v) +
              '</button>',
          )
          .join('') +
        '<button data-act="reveal">看答案</button><button data-act="pass">跳过</button></div></div>'
      )
    }
    const title =
      this.result === 'hint'
        ? '一起看'
        : this.result === q.answer
          ? review
            ? '答对了'
            : '答对了 · 印记 ' + g.study.stamps
          : '再看一眼'
    return (
      '<div class="thought" role="status"><b>' +
      title +
      '　' +
      stamp(q.choices[q.answer]) +
      '</b><span>' +
      stamp(q.explain) +
      '</span><div>' +
      (!review && q.target !== undefined && !g.arena
        ? '<button class="thin" data-act="way' + q.target + '">追踪' + baseLabel(q.target) + '</button>'
        : '') +
      '<button data-act="pass">收起</button></div></div>'
    )
  }
  slot(g: Game, review = false) {
    if (!review && !this.dismissed && !this.question && g.study.available) this.question = g.study.start()
    return '<div class="journal">' + this.panel(g, review) + '</div>'
  }
  handle(action: string, g: Game, root: HTMLElement) {
    const node = root.querySelector<HTMLElement>('.journal')
    if (!node || !['ask', 'reveal', 'reply0', 'reply1', 'pass'].includes(action)) return false
    const review = g.phase === 'won' || g.phase === 'lost'
    if (action === 'ask') {
      this.question ??= g.study.start(review)
      this.reveal = true
    } else if (action === 'pass') {
      this.reset(g, true)
      this.dismissed = true
    } else if (this.question && this.result === undefined) {
      this.result = action === 'reveal' ? 'hint' : Number(action.slice(-1))
      g.study.respond(this.result)
    }
    node.innerHTML = this.panel(g, review)
    if (this.reveal) node.scrollIntoView({ block: 'nearest' })
    return true
  }
}

export function recap(g: Game) {
  return (
    '<section class="recap">' +
    g.study.review
      .slice(0, 2)
      .map((s) => '<p>' + stamp(s) + '</p>')
      .join('') +
    '</section>'
  )
}

const panels = [
  ['numbers', '伤害数字', ['all', 'key', 'off'], ['全部', '关键', '关闭']],
  ['fx', '战斗特效', ['full', 'clear', 'minimal'], ['完整', '清晰', '极简']],
] as const
const toggles = [
  ['shake', '镜头震动'],
  ['flash', '画面闪光'],
  ['reduced', '减少动态效果'],
  ['assist', '高倍速初遇新招时暂回 1 倍'],
  ['recall', '选阵与升级时偶尔邀请回忆'],
] as const
export function preferences(confirm = false, cleared = false) {
  return (
    '<h2>画面与提示</h2><p>调整立即生效，危险预警始终显示。</p><div class="preferences">' +
    panels
      .map(
        ([key, name, values, labels]) =>
          '<div><b>' +
          name +
          '</b><div class="tabs">' +
          values
            .map(
              (value, i) =>
                '<button data-act="option-' +
                key +
                '-' +
                value +
                '" aria-pressed="' +
                (options[key] === value) +
                '" class="' +
                (options[key] === value ? 'active' : '') +
                '">' +
                labels[i] +
                '</button>',
            )
            .join('') +
          '</div></div>',
      )
      .join('') +
    toggles
      .map(
        ([key, label]) =>
          '<button role="switch" aria-checked="' +
          options[key] +
          '" data-act="option-' +
          key +
          '"><span>' +
          label +
          '</span><i></i></button>',
      )
      .join('') +
    '</div><div class="erase">' +
    (confirm
      ? '只清空回忆和印记？<button class="thin" data-act="option-cancel">取消</button><button class="thin" data-act="option-ok">确认清空</button>'
      : cleared
        ? '回忆和印记已清空，战斗存档保留。'
        : '<button data-act="option-erase">清空回忆记录</button>') +
    '</div>'
  )
}
export function settingAction(action: string, g: Game | null) {
  const [, key, value] = action.split('-')
  const toggle = toggles.find(([k]) => k === key)?.[0]
  if (toggle) updateOptions({ [toggle]: !options[toggle] })
  if (key === 'fx' || key === 'numbers') updateOptions({ [key]: value })
  if (key === 'ok') {
    if (g) g.study.clear()
    else clearStudy()
  }
  document.documentElement.classList.toggle('still', options.reduced)
  return preferences(key === 'erase', key === 'ok')
}
