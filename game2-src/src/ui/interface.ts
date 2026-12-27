import { Atlas } from './atlas'
import { options } from '../core/settings'
import { bars, routes, navigation, structure, typeOfHex } from './signs'
import { Journal, recap, preferences, settingAction } from './journal'
import { maps, blessings } from '../core/routes'
import { difficulty } from '../entities/encounters'
import { baseLabel, gua, hex } from '../core/gua'
import { supports, supportLimit, valueOfSupport } from '../core/support'
import { Game, defaultPaths, names, timer, type Choice } from '../core/game'
import { Progress, skills } from '../core/save'
import type { Sfx } from '../audio/sfx'
import type { Stage } from '../render/stage'
import { icon } from './icons'
import { describe, upgrade } from '../weapons/arsenal'

const el = (id: string) => document.getElementById(id)!
const btn = (act: string, content: string, cls = '', name = '') =>
  '<button type="button" class="' +
  cls +
  '" data-act="' +
  act +
  '" ' +
  (name ? 'aria-label="' + name + '" title="' + name + '"' : '') +
  '>' +
  content +
  '</button>'
const tool = (action: string, symbol: string, label: string) => btn(action, icon(symbol, 22), 'round', label)
const close = () => tool('back', 'close', '关闭')
const shell = (body: string, cls = '') =>
  '<section class="shade"><div role="dialog" aria-modal="true" class="panel ' +
  cls +
  '">' +
  body +
  '</div></section>'
const cmds = [
  ['level', '升一级'],
  ['max', '合成主武器'],
  ['tool', '获得天干辅助'],
  ['mini', '召唤精英'],
  ['chest', '掉落灵匣'],
  ['medusa', '美杜莎'],
  ['taotie', '饕餮'],
  ['hydra', '九头蛇'],
  ['baihu', '白虎'],
  ['route', '到追踪阵眼'],
  ['fill', '试用八件满级'],
]
const help = `<div class="instructions">
<h3>走入八方，活过十分钟</h3>
<p>拖动屏幕、方向键或 WASD 移动，自动攻击。M 打开地图，T 切换倍速，Esc 暂停。红带出现时侧移，避开地面预警。十分钟后迎战首领。</p>
<h3>到阵拿祝福</h3>
<p>上北下南。每境的卦位固定，金色箭头从你的位置指向目标。想增伤就往本境南边找离阵，想冻结怪群可以找北边的坎阵。点亮 2、6 阵可选辅助，4、8 阵得灵匣。</p>
<h3>先选上卦，再选下卦</h3>
<p>每把武器固定上卦。选卡时可改选下卦，武器 3 级合成并锁定，5 级满级。无需先到对应阵眼。天干辅助任选六种，对所有武器生效。</p>
<h3>爆发破盾</h3>
<p>空格、右键或「爆发」震退近敌。精英和首领的卦盾按三爻全反配对，乾坤、兑艮、离坎、震巽。持有对应上卦时，靠近爆发可清盾并造成四倍伤害。例如艮在东北，地图对面是坤，破艮盾用兑。</p>
</div>`
const faces = [
  [0.565, 0.138],
  [0.54, 0.133],
  [0.537, 0.197],
  [0.516, 0.166],
  [0.48, 0.179],
  [0.54, 0.163],
  [0.55, 0.146],
  [0.522, 0.128],
]
export class Interface {
  private view = el('view')
  private overlay = el('overlay')
  private popup = ''
  private debug = false
  private danger = false
  private destination?: number
  private paths: number[] = [...defaultPaths]
  private journal = new Journal()
  private atlas: Atlas
  private rev = -1
  private branch = -1
  game: Game | null = null
  constructor(
    private stage: Stage,
    private save: Progress,
    private audio: Sfx,
  ) {
    this.atlas = new Atlas(save, this.journal)
    document.documentElement.classList.toggle('still', options.reduced)
    this.audio.mute(save.data.mute)
    this.menu()
    el('ui').addEventListener('click', (e) => {
      const b = (e.target as Element).closest('button')
      if (!b && (e.target as Element).closest('.evolution') && this.game?.phase === 'evolve') {
        this.act('pick0')
        return
      }
      if (!b?.dataset.act || b.disabled) return
      b.blur()
      this.audio.unlock()
      this.act(b.dataset.act)
    })
  }
  private pic(name: string, face = false) {
    return '<canvas data-pic="' + name + '" class="' + (face ? 'face' : 'full') + '"></canvas>'
  }
  private paint(parent: Element) {
    parent.querySelectorAll<HTMLCanvasElement>('canvas[data-pic]').forEach((c) => {
      const key = c.dataset.pic!,
        im = this.stage.art.get(key),
        ctx = c.getContext('2d')!
      if (c.classList.contains('face')) {
        const [x, y] = faces[gua.findIndex((a) => a.art === key)]
        c.width = c.height = 176
        const s = im.height * 0.36
        ctx.drawImage(im, im.width * x - s / 2, Math.max(0, im.height * y - s * 0.39), s, s, 0, 0, 176, 176)
      } else {
        c.width = im.width
        c.height = im.height
        ctx.drawImage(im, 0, 0)
      }
    })
  }
  private sound() {
    return tool('sound', this.save.data.mute ? 'mute' : 'volume', this.save.data.mute ? '开声音' : '静音')
  }
  private menu() {
    const i = this.stage.selected,
      q = gua[i],
      m = maps[this.stage.mapId]
    this.popup = ''
    this.overlay.innerHTML = ''
    this.view.innerHTML = `
   <nav class="util">${btn('book', icon('book') + ' 卦谱 ' + this.save.data.book.length + '/64', 'light')}${tool('help', 'help', '玩法说明')}${tool('settings', 'gear', '画面与提示')}${this.sound()}${tool('screen', 'screen', '切换全屏')}</nav>
   <main class="menu" style="--ink:${q.color}">
    <header class="title"><h1>八卦幸存者</h1><span class="seal">山水<br>绘卷</span></header>
    <div class="rule"><b>选 择 本 命</b><i></i><span>八卦 · 六十四种合成 · 十分钟生存</span></div>
    <div class="cards">${gua.map((a) => `<button data-act="select${a.index}" class="card ${a.index === i ? 'active' : ''}" aria-pressed="${a.index === i}" aria-label="${baseLabel(a.index)} · ${a.dir} · ${a.job}"><span>${this.pic(a.art, true)}</span>${bars(a.lines)}<b>${a.name}</b></button>`).join('')}</div>
    <section class="bio">
      <div class="mark">${bars(q.lines)}<small>${q.dir} · ${q.verse}</small></div>
      <div><div class="who"><h2>${baseLabel(i)}</h2><strong>${q.job}</strong></div>
      <p>${q.desc}</p></div>
      ${btn('book', '<small>3 级合成</small><b>' + hex(i, this.paths[i]).name + ' ' + icon('arrow', 16) + '</b>', 'goal')}
    </section>
    <div class="rule"><b>选 择 山 河</b><i></i><div class="tabs mode">${btn('normal', '标准', this.danger ? '' : 'active')}${btn('danger', '险境', this.danger ? 'active' : '', '怪潮加密，敌人造成更多伤害')}</div></div>
    <div class="regions">${maps.map((a, j) => btn('map' + j, '<em>' + ['壹', '贰', '叁'][j] + '</em>' + a.name, j === this.stage.mapId ? 'active' : '')).join('')}</div>
    <div class="aim">${icon('pin', 16)} ${this.destination === undefined ? '山河无界　' + m.flavor : '追踪' + gua[this.destination].dir + ' · ' + gua[this.destination].name + '阵'}</div>
    <div class="startrow">${btn('start', '进入画卷 ' + icon('arrow', 24), 'red start')}${btn('skills', '本命修炼 <small>真元 ' + this.save.data.yuan + '</small>', 'light')}</div>
   </main>
   <div class="herolabel"><strong>${q.name}</strong><span>${q.pin}</span><i></i>${q.verse}</div>`
    this.paint(this.view)
  }
  private select(i: number) {
    this.stage.selected = i
    this.stage.changed = this.stage.now
    this.menu()
  }
  private start() {
    this.journal.reset(this.game ?? undefined)
    const g = (this.game = new Game(
      this.stage.selected,
      this.save,
      this.audio,
      this.stage.mapId,
      this.danger,
    ))
    g.targets = [...this.paths]
    g.main.lower = g.targets[g.main.index]
    if (this.destination !== undefined) g.journey.track(this.destination)
    this.branch = -1
    this.debug = false
    this.popup = ''
    this.rev = -1
    this.view.innerHTML = `<div class="hud">
   <div id="kit"></div>
   <button id="mission" data-act="atlas"><small id="missionTitle"></small><b id="law"></b><span id="hint"></span><small id="missionAction"></small></button>
   <button id="showRoute" data-act="showRoute" hidden>显示路线</button><div class="watch"><div><strong id="watch"></strong><button data-act="speed" id="speed" title="切换战斗倍速 T">${icon('fast', 17)}<b>1×</b></button></div><span id="kills"></span><small id="pressure"></small></div>
   <div id="news"></div><div id="boss"><b id="foe"></b><span id="shieldState"></span></div>
   <nav class="util">${btn('book', icon('compass') + ' 卦谱', 'light')}${tool('debug', 'debug', '调试')}${this.sound()}${tool('pause', 'pause', '暂停')}</nav>
   <aside id="debug" hidden>${cmds.map(([cmd, n], j) => btn('d-' + cmd, '<kbd>' + '1234567890-'[j] + '</kbd>' + n)).join('')}</aside>
   <div class="life"><div><b id="vital">${bars(g.hero.lines)}<span id="level"></span></b><span id="hp"></span></div><i><b id="blood"></b></i><i><b id="xp"></b></i><small id="xpHint"></small></div>
   <span id="tips">拖动或 WASD 移动　·　空格爆发　·　M 地图</span>
   <button class="burst" data-act="burst">爆发<small id="burst"></small></button><div id="stick"><i></i></div>
  </div>`
    this.update()
  }
  private dialog(which: string) {
    this.popup = which
    const a = gua[this.stage.selected]
    let body = ''
    if (which === 'help') body = '<h2>入画须知</h2>' + help
    else if (which === 'skills') {
      const s = this.save
      body =
        '<h2>' +
        bars(a.lines) +
        ' ' +
        baseLabel(a.index) +
        ' · 本命修炼</h2><p>真元 ' +
        s.data.yuan +
        '　击败精英或首领获得，只强化这位侠客。</p><div class="train">' +
        skills
          .map(([name, txt], j) => {
            const n = s.get(a.index)[j],
              cost = s.cost(n)
            return (
              '<div><strong>' +
              name +
              ' ' +
              n +
              '/5</strong><span>' +
              txt +
              '</span><button class="light" data-act="buy' +
              j +
              '" ' +
              (n >= 5 || s.data.yuan < cost ? 'disabled' : '') +
              '>' +
              (n >= 5 ? '已满级' : '消耗 ' + cost) +
              '</button></div>'
            )
          })
          .join('') +
        '</div>' +
        (!s.persistent ? '<p>浏览器限制存储，仅本次有效。</p>' : '')
    }
    if (which === 'settings') body = preferences()
    this.overlay.innerHTML = shell(close() + body, which === 'settings' ? 'settings' : '')
  }
  private book(tab: number, upper?: number) {
    const g = this.game
    this.atlas.tab = tab
    this.atlas.swapped = false
    this.atlas.upper = upper ?? g?.main.index ?? this.stage.selected
    this.atlas.lower = (g?.targets ?? this.paths)[this.atlas.upper]
    this.atlas.location = g?.journey.hidden
      ? (g.journey.inside?.index ?? g.main.index)
      : (g?.journey.tracking?.index ?? this.destination ?? this.atlas.lower)
    if (g) g.setPhase('atlas')
    this.popup = 'book'
    this.showBook()
  }
  private showBook() {
    this.overlay.innerHTML = shell(close() + this.atlas.view(this.game), 'atlas')
  }
  private back() {
    this.journal.reset(this.game ?? undefined)
    this.popup = ''
    if (this.game?.phase === 'pause') return this.phase(this.game)
    if (this.game?.phase === 'atlas') this.game.setPhase('fight')
    this.overlay.innerHTML = ''
    this.update()
  }
  private act(action: string) {
    const g = this.game
    if (action !== 'burst') this.audio.play('tap')
    if (action === 'back') return this.back()
    if (action === 'settings') return this.dialog('settings')
    if (action.startsWith('option-') && this.popup === 'settings') {
      const panel = this.overlay.querySelector<HTMLElement>('.panel')!
      const y = panel.scrollTop
      panel.innerHTML = close() + settingAction(action, g)
      panel.scrollTop = y
      return
    }
    if (g && this.journal.handle(action, g, this.overlay)) return
    if (g && action === 'showRoute') {
      g.journey.hidden = false
      return this.update()
    }
    if (g && action.startsWith('way') && !g.arena) {
      const destination = Number(action.slice(3))
      g.journey.track(destination)
      if (this.popup === 'book') return this.back()
      const y = this.overlay.querySelector('.panel')?.scrollTop ?? 0
      this.phase(g)
      this.overlay.querySelector('.panel')!.scrollTop = y
      return
    }
    if (action === 'sound') {
      this.audio.mute((this.save.data.mute = !this.save.data.mute))
      this.save.save()
      this.view.querySelector('[data-act="sound"]')!.outerHTML = this.sound()
      return
    }
    if (action === 'screen') {
      if (document.fullscreenElement) void document.exitFullscreen()
      else void document.documentElement.requestFullscreen?.().catch(() => {})
      return
    }
    if (action === 'book' || action === 'atlas' || action === 'buffs' || action.startsWith('gear')) {
      if (!g || g.phase === 'fight')
        this.book(
          action === 'atlas' ? 0 : action === 'buffs' ? 2 : 1,
          action.startsWith('gear') ? +action.slice(4) : undefined,
        )
      return
    }
    if (this.popup === 'book') {
      const a = this.atlas
      if (action.startsWith('tab')) {
        const next = +action.slice(3)
        if (next !== a.tab) this.journal.reset(g ?? undefined)
        a.tab = next
      }
      if (action === 'hideRoute' && g) g.journey.hidden = !g.journey.hidden
      if (action.startsWith('pair')) {
        a.swapped = false
        a.upper = +action[4]
        a.lower = +action[5]
      }
      if (action.startsWith('loc')) a.location = +action.slice(3)
      if (action === 'swap') {
        a.swapped = !a.swapped
        ;[a.upper, a.lower] = [a.lower, a.upper]
      }
      if (action === 'plan' || action === 'planTrack') {
        if (action === 'planTrack') {
          if (g && !g.arena) g.journey.track(a.lower)
          if (!g) this.destination = a.lower
        }
        if (g) {
          if (g.plan(a.upper, a.lower))
            g.message('优先选择' + baseLabel(a.upper) + ' · 目标' + hex(a.upper, a.lower).name)
          this.back()
        } else {
          this.paths[a.upper] = a.lower
          this.select(a.upper)
        }
        return
      }
      if (action === 'track') {
        if (g) {
          g.journey.track(a.location)
          this.back()
        } else {
          this.destination = a.location
          this.menu()
        }
        return
      }
      return this.showBook()
    }
    if (action === 'menu') {
      this.journal.reset(g ?? undefined)
      this.game = null
      return this.menu()
    }
    if (action === 'start') return this.start()
    if (!g) {
      if (action.startsWith('select')) return this.select(+action.slice(6))
      if (action.startsWith('map')) this.stage.mapId = +action.slice(3)
      if (action === 'normal' || action === 'danger') this.danger = action === 'danger'
      if (action === 'skills' || action === 'help') return this.dialog(action)
      if (action.startsWith('buy')) {
        this.save.buy(this.stage.selected, +action.slice(3))
        this.menu()
        return this.dialog('skills')
      }
      return this.menu()
    }
    if (action.startsWith('change') && g.choices.length) {
      this.branch = +action.slice(6)
      return this.phase(g)
    }
    if (action === 'leavePaths' || action.startsWith('path')) {
      if (action !== 'leavePaths') g.retarget(this.branch, +action.slice(4))
      this.branch = -1
      this.rev = g.revision
      return this.phase(g)
    }
    if (action === 'pause' && ['fight', 'pause'].includes(g.phase))
      g.setPhase(g.phase === 'pause' ? 'fight' : 'pause')
    if (action === 'speed' && g.phase === 'fight') g.clock.cycle()
    if (action === 'debug') el('debug').hidden = !(this.debug = !this.debug)
    if (action.startsWith('d-')) g.debug(action.slice(2))
    if (action === 'burst') g.burst()
    if (action.startsWith('pick')) {
      this.journal.reset(g)
      g.choose(+action.slice(4))
    }
    if (action === 'skip' && g.phase === 'cutin') g.setPhase('fight')
    this.update()
  }
  key(code: string) {
    const g = this.game
    if (this.journal.expanded && (code === 'Escape' || /^Digit[0-9]$/.test(code))) {
      if (code === 'Escape') this.act('pass')
      return
    }
    if (this.popup) {
      if (code === 'Escape' || code === 'KeyM') this.back()
      return
    }
    if (!g) {
      if (code === 'Enter') this.start()
      if (code === 'KeyM') this.book(0)
      if (code === 'ArrowLeft' || code === 'ArrowRight')
        this.select((this.stage.selected + (code === 'ArrowLeft' ? 7 : 1)) % 8)
      return
    }
    if (this.branch >= 0) {
      if (code === 'Escape') this.act('leavePaths')
      if (/^Digit[1-8]$/.test(code)) this.act('path' + (+code[5] - 1))
      return
    }
    if (code === 'Escape' && g.phase === 'altar') {
      this.act('pick-1')
      return
    }
    if (code === 'Escape' || code === 'KeyP') this.act('pause')
    if (g.phase === 'fight') {
      if (code === 'Space') this.act('burst')
      if (code === 'KeyT') this.act('speed')
      if (code === 'KeyM') this.act('atlas')
      if (code === 'Backquote') this.act('debug')
      if (this.debug && /^(Digit[0-9]|Minus)$/.test(code))
        this.act('d-' + cmds[code === 'Minus' ? 10 : (+code.slice(-1) || 10) - 1][0])
    } else if (['level', 'altar', 'chest'].includes(g.phase) && /^Digit[1-4]$/.test(code))
      this.act('pick' + (+code[5] - 1))
    else if (code === 'Enter' && g.phase === 'cutin') this.act('skip')
    else if (code === 'Enter' && (g.phase === 'evolve' || (g.phase === 'chest' && g.choices.length === 1)))
      this.act('pick0')
  }

  private branches(g: Game) {
    const c = g.choices[this.branch],
      u = c.upper!
    return shell(
      `<h2>${bars(gua[u].lines)} ${baseLabel(u)} · 选下卦</h2><p>上卦固定为${baseLabel(u)}。下卦任选，武器 3 级时锁定。</p>
     <div class="branches">${gua
       .map((b) => {
         const h = hex(u, b.index)
         return btn(
           'path' + b.index,
           `<div class="pairname">${bars(h.lines)}<h3>${h.name}</h3><b>下卦 ${bars(b.lines)} ${baseLabel(b.index)}</b></div><small>${describe(u, b.index)}</small>`,
           c.lower === b.index ? 'chosen' : '',
         )
       })
       .join('')}</div>${btn('leavePaths', '返回选卡', 'thin')}${this.journal.slot(g)}`,
      'pathpanel',
    )
  }
  private choice(c: Choice, i: number) {
    const a = c.upper === undefined ? null : gua[c.upper],
      b = c.lower === undefined ? null : gua[c.lower],
      s = c.support === undefined ? null : supports[c.support]
    const mark = s
      ? `<b class="stamp" style="--tone:${s.color}">${s.sign}</b>`
      : a
        ? bars(a.lines + ((c.forms || c.locked) && b ? b.lines : ''))
        : icon('grow', 35)
    const recipe = a && b ? hex(a.index, b.index) : undefined
    const relation =
      a && b && recipe
        ? c.forms || c.locked
          ? structure(a.index, b.index)
          : '<small>下卦 ' + bars(b.lines) + baseLabel(b.index) + ' · 3 级合 ' + recipe.name + '</small>'
        : ''
    const swap = a && !c.locked ? btn('change' + i, '改选下卦 ' + icon('arrow', 14), 'changePath') : ''
    return `<div class="pickwrap">${btn(
      'pick' + i,
      `<div class="ctop"><kbd>${i + 1}</kbd>${c.tag}${a && b && a.index === b.index ? (c.forms || c.locked ? ' · ' + typeOfHex(a.index, b.index) : ' · 初卦') : ''}</div>
     <div class="pickhead" style="color:${s?.color ?? a?.color ?? '#90612e'}">${mark}<h2>${c.title}</h2></div>
     ${relation}<p>${c.desc}</p><div class="stat">${c.detail}</div>${a ? '' : '<small>' + c.note + '</small>'}
     <b class="pickgo">${c.forms ? '合成' : '选择'} ${icon('arrow', 15)}</b>`,
      'choice',
    )}${swap}</div>`
  }
  private cards(g: Game) {
    if (this.branch >= 0) return this.branches(g)
    const a = gua[g.altar],
      altar = g.phase === 'altar',
      lv = g.phase === 'level'
    const title = lv
      ? '选择一项强化'
      : altar
        ? bars(a.lines) + ' ' + baseLabel(a.index) + ' · ' + a.dir
        : '灵匣奖励'
    const caption = lv
      ? '升至 ' + g.level + ' 级 · 武器 3 级合卦，5 级满级'
      : altar
        ? a.verse + '　·　' + blessings[a.index] + '　·　点亮 ' + g.journey.seals.size + ' 阵'
        : '任选一项，最多连升两级。合成前可以改选下卦。'
    return shell(
      `<h2>${title}</h2><p>${caption}</p><div class="choices">${g.choices.map((c, i) => this.choice(c, i)).join('')}</div>${altar ? btn('pick-1', '跳过辅助', 'thin') : ''}${routes(g)}${this.journal.slot(g)}`,
      'chooser',
    )
  }
  private gear(g: Game) {
    const main = Array.from({ length: 8 }, (_, i) => {
      const w = g.weapons[i]
      if (!w) return '<div class="slot vacant">＋</div>'
      const a = gua[w.index],
        h = hex(w.index, w.lower)
      return btn(
        'gear' + w.index,
        `${bars(w.ult ? h.lines : a.lines)}<small>${w.ult ? `<span class="long">${h.name}</span><span class="short">${h.title}</span>` : a.name}<sup>${w.lv}</sup></small>`,
        'slot ' + (w.ult ? 'done' : ''),
        (w.ult ? h.name : baseLabel(a.index)) +
          ' ' +
          w.lv +
          '级 · ' +
          (w.ult ? describe(w.index, w.lower) : '预定' + h.name),
      )
    }).join('')
    const buff = Array.from({ length: supportLimit }, (_, i) => {
      const e = g.supports[i]
      if (!e) return '<div class="sign vacant">—</div>'
      const a = supports[e.index]
      return `<span class="sign" style="--tone:${a.color}">${a.sign}<sup>${e.lv}</sup></span>`
    }).join('')
    return `<div class="slots"><span>武器</span>${main}</div><button type="button" class="signs" data-act="buffs"><span>辅助</span>${buff}</button>`
  }
  private phase(g: Game) {
    const p = g.phase
    if (p === 'atlas') return this.showBook()
    let html = ''
    const builds = ['pause', 'lost', 'won'].includes(p)
      ? g.weapons
          .map((w) => {
            const a = gua[w.index],
              h = hex(a.index, w.lower)
            return `<div><b>${bars(w.ult ? h.lines : a.lines)} ${w.ult ? h.name : baseLabel(a.index)} · ${w.lv} 级</b>${w.ult ? structure(w.index, w.lower) : '<small>3 级合成 ' + h.name + '</small>'}<small>${w.ult ? describe(a.index, h.lower) : a.desc + '　' + upgrade(a.index, w.lv)}</small></div>`
          })
          .join('') +
        (g.supports.length
          ? `<div class="bonuses">${g.supports
              .map((e) => {
                const a = supports[e.index]
                return `<b>${a.sign} · ${a.stat} ${valueOfSupport(e.index, e.lv)}</b>`
              })
              .join('')}</div>`
          : '')
      : ''
    if (['level', 'altar', 'chest'].includes(p)) html = this.cards(g)
    if (p === 'pause')
      html = shell(
        '<h2>暂歇</h2>' +
          btn('settings', icon('gear') + ' 画面与提示', 'light pause-options') +
          '<p>' +
          maps[g.mapId].name +
          '　' +
          timer(g.time) +
          '　' +
          g.kills +
          ' 击破</p><section class="builds">' +
          builds +
          '</section><p>武器 3 级合成。点左上角武器可查看卦谱。</p><div class="actions">' +
          btn('menu', '返回选人', 'light') +
          btn('pause', '继续战斗', 'red') +
          '</div>',
      )
    if (p === 'evolve' && g.evolved) {
      const h = g.evolved
      html = shell(
        `<div class="join">${bars(gua[h.upper].lines)}${bars(gua[h.lower].lines)}</div>
          <p>${typeOfHex(h.upper, h.lower)} · ${g.found ? '新卦入谱' : '合卦完成'}</p>
          <h2>${h.name}</h2>${structure(h.upper, h.lower)}
          <strong>${describe(h.upper, h.lower)}</strong>
          <p>${h.meaning}</p>${btn('pick0', '继续战斗', 'red')}`,
        'evolution',
      )
    }
    if (p === 'cutin' && g.boss)
      html = shell(
        this.pic(g.boss.kind) +
          '<div><small>封　山　·　首　领　降　临</small><h2>' +
          names[g.boss.kind] +
          '</h2><p>' +
          (
            {
              medusa: '离开绿色扇形，避开石化凝视。',
              taotie: '向外跑出漩涡，横移避开冲撞。',
              hydra: '绕开毒潭与扇形吐息。',
              baihu: '侧移躲冲锋，避开交叉爪痕。',
            } as Record<string, string>
          )[g.boss.kind] +
          '</p>' +
          btn('skip', '迎战', 'red') +
          '</div>',
        'warning',
      )
    if (p === 'won' || p === 'lost')
      html = shell(
        '<p>' +
          maps[g.mapId].name +
          ' · ' +
          bars(g.hero.lines) +
          ' ' +
          baseLabel(g.main.index) +
          '</p><h2>' +
          (p === 'won' ? '破阵而归' : '此卷未竟') +
          '</h2><p>' +
          timer(g.time) +
          '　击破 ' +
          g.kills +
          '　等级 ' +
          g.level +
          '　真元 +' +
          g.earned +
          '</p><section class="builds">' +
          builds +
          '</section>' +
          recap(g) +
          this.journal.slot(g, true) +
          '<div class="actions">' +
          btn('menu', '返回选人', 'light') +
          btn('start', '再战一局', 'red') +
          '</div>',
        'results',
      )
    this.overlay.innerHTML = html
    this.paint(this.overlay)
  }
  update() {
    const g = this.game
    if (!g) return
    if (this.rev !== g.revision) {
      this.rev = g.revision
      el('kit').innerHTML = this.gear(g)
      this.phase(g)
    }
    if (g.phase !== 'fight') return
    const set = (id: string, v: string) => {
      const n = el(id)
      if (n.textContent !== v) n.textContent = v
    }
    const q = g.journey,
      s = q.tracking
    set('watch', timer(g.time))
    const speed = el('speed').querySelector('b')!
    const rate = g.clock.assisting ? '预警 1×' : g.clock.rate + '×'
    if (speed.textContent !== rate) speed.textContent = rate
    set('kills', '击破 ' + g.kills + '　·　' + (g.danger ? '险境' : '标准'))
    set(
      'pressure',
      g.arena ? '封锁结界' : '怪潮 ' + difficulty(g.level, g.time, g.danger).rate.toFixed(1) + '/秒',
    )
    set('level', baseLabel(g.main.index) + '　' + g.level + ' 级')
    set('hp', Math.ceil(g.p.hp) + ' / ' + g.p.maxHp)
    el('blood').style.width = (g.p.hp / g.p.maxHp) * 100 + '%'
    el('xp').style.width = Math.min(100, (g.xp / g.need) * 100) + '%'
    set(
      'xpHint',
      '灵气 ' +
        g.xp +
        ' / ' +
        g.need +
        (g.xp >= g.need && g.levelWait ? '　' + g.levelWait + '秒后升级' : '') +
        (g.guard ? '　护盾' : '') +
        (q.boost ? '　增伤' : '') +
        (q.wind ? '　疾行' : '') +
        (q.earth > 0 ? '　聚灵' : ''),
    )
    const blind = q.hidden && !g.arena && !!s
    el('showRoute').hidden = !blind
    el('mission').classList.toggle('hidden-route', blind)
    set('missionTitle', q.regionName + '　' + q.seals.size + '/8　·　地图 M')
    const law = el('law')
    const goal = g.arena ? 'boss' : (s?.name ?? 'done')
    if (law.dataset.goal !== goal) {
      law.innerHTML = g.arena
        ? '击败首领'
        : s
          ? bars(s.lines) + baseLabel(s.index) + ' · 本境' + s.dir
          : '八方已点亮'
      law.dataset.goal = goal
    }
    const wait = s && Math.ceil(q.cooldown(s))
    const arenaHint =
      g.time < 645
        ? '注意地面预警'
        : g.time < 660
          ? '过载倒计时 ' + Math.ceil(660 - g.time) + ' 秒'
          : '已过载 · 双方受伤加深'
    set(
      'hint',
      g.arena
        ? arenaHint
        : s
          ? blind
            ? '自己找路'
            : navigation(g, s) + (wait ? ' · 冷却 ' + wait + ' 秒' : '')
          : '往远处走，进入下一境',
    )
    const instruction = !g.arena && s && !wait ? q.hint : ''
    set('missionAction', instruction)
    el('missionAction').hidden = !instruction
    set('burst', g.burstCd > 0 ? g.burstCd.toFixed(1) + ' 秒' : '已就绪')
    const news = el('news')
    news.hidden = g.breakTime <= 0 && g.noticeTime <= 0 && q.show <= 0
    el('tips').hidden = g.time > 8 || !news.hidden
    const notice =
      g.breakTime > 0
        ? g.notice.includes('清盾')
          ? g.notice
          : '破盾 · 四倍伤害'
        : g.noticeTime > 0
          ? g.notice
          : q.caption
    if (!news.hidden && news.dataset.notice !== notice) {
      news.dataset.notice = notice
      news.textContent = notice
      const v = gua.find((a) => notice.includes(baseLabel(a.index)))
      if (v) news.insertAdjacentHTML('afterbegin', bars(v.lines) + ' ')
    }
    const boss = g.boss ?? g.enemies.find((e) => e.rank && e.hp > 0)
    el('boss').hidden = !boss
    if (boss) {
      set('foe', names[boss.kind] + '　' + Math.ceil((boss.hp / boss.maxHp) * 100) + '%')
      set('shieldState', boss.shield > 0 ? gua[boss.index].name + '盾 · ' + g.shieldHint(boss) : '')
    }
  }
}
