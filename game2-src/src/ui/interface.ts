import { Atlas, bars } from './atlas'
import { maps, distanceUnits, blessings } from '../core/routes'
import { difficulty } from '../entities/encounters'
import { gua, hex } from '../core/gua'
import { Game, names, timer, type Choice } from '../core/game'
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
const tool = (action: string, symbol: string, label: string) =>
  btn(action, icon(symbol, 22), 'round', label)
const close = () => tool('back', 'close', '关闭')
const shell = (body: string, cls = '') =>
  '<section class="shade"><div role="dialog" aria-modal="true" class="panel ' +
  cls +
  '">' +
  body +
  '</div></section>'
const cmds = [
  ['level', '升一级'],
  ['max', '主武器满级'],
  ['tool', '配追踪辅助'],
  ['mini', '召唤精英'],
  ['chest', '掉落灵匣'],
  ['medusa', '美杜莎'],
  ['taotie', '饕餮'],
  ['hydra', '九头蛇'],
  ['baihu', '白虎'],
  ['route', '到追踪阵眼'],
  ['fill', '四组满级'],
]
const help =
  '<div class="instructions"><h3>拾灵气，学武器</h3><p>拖动屏幕、按方向键或 WASD 移动。自动攻击，拾取灵气升级。上排最多四把武器，第一把跟随人物。</p><h3>找辅助，合成六十四卦</h3><p>下排每格的辅助只配正上方的武器。按 M 打开地图，选择方位追踪。也能在升级时选择辅助。武器到 5 级、配上辅助，打开灵匣即可进化。点亮 4 处和 8 处阵眼各得一只灵匣，精英也会掉落。</p><h3>爆发破盾，活过十分钟</h3><p>空格、右键或点「爆发」击退近敌。乾坤、兑艮、离坎、震巽互破。武器能破盾时靠近精英爆发，触发四倍伤害。躲开橙圈，十分钟后击败首领。T 切换倍速，Esc 暂停。</p></div>'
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
  private plan?: number
  private atlas: Atlas
  private rev = -1
  game: Game | null = null
  constructor(
    private stage: Stage,
    private save: Progress,
    private audio: Sfx,
  ) {
    this.atlas = new Atlas(save)
    this.audio.mute(save.data.mute)
    this.menu()
    el('ui').addEventListener('click', (e) => {
      const b = (e.target as Element).closest('button')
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
   <nav class="util">${btn('book', icon('book') + ' 卦谱 ' + this.save.data.book.length + '/64', 'light')}${tool('help', 'help', '玩法说明')}${this.sound()}${tool('screen', 'screen', '切换全屏')}</nav>
   <main class="menu" style="--ink:${q.color}">
    <header class="title"><h1>八卦幸存者</h1><span class="seal">山水<br>绘卷</span></header>
    <div class="rule"><b>选 择 侠 客</b><i></i><span>八方入阵 · 十分钟生存</span></div>
    <div class="cards">${gua.map((a) => `<button data-act="select${a.index}" class="card ${a.index === i ? 'active' : ''}" aria-pressed="${a.index === i}" aria-label="${a.name}为${a.nature} · ${a.job} · ${a.weapon}"><span>${this.pic(a.art, true)}</span><b>${a.name}</b><em>${a.nature}</em></button>`).join('')}</div>
    <section class="bio">
      <div class="mark">${bars(q.lines)}<small>${q.dir} · ${q.nature}</small></div>
      <div><div class="who"><h2>${q.job}</h2><strong>${q.weapon}</strong></div>
      <p>${q.desc}</p></div>
    </section>
    <div class="rule"><b>选 择 山 河</b><i></i><div class="tabs mode">${btn('normal', '标准', this.danger ? '' : 'active')}${btn('danger', '险境', this.danger ? 'active' : '', '怪潮加密，敌人造成更多伤害')}</div></div>
    <div class="regions">${maps.map((a, j) => btn('map' + j, '<em>' + ['壹', '贰', '叁'][j] + '</em>' + a.name, j === this.stage.mapId ? 'active' : '')).join('')}</div>
    <div class="aim">${icon('pin', 16)} ${this.plan === undefined ? m.flavor : '追踪' + gua[this.plan].dir + ' · ' + gua[this.plan].tool + '　可合成' + hex(i, this.plan).name}</div>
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
    const g = (this.game = new Game(
      this.stage.selected,
      this.save,
      this.audio,
      this.stage.mapId,
      this.danger,
    ))
    if (this.plan !== undefined) g.journey.track(this.plan)
    this.debug = false
    this.popup = ''
    this.rev = -1
    this.view.innerHTML = `<div class="hud">
   <div id="kit"></div>
   <button id="mission" data-act="atlas"><small id="missionTitle"></small><b id="law"></b><span id="hint"></span></button>
   <div class="watch"><div><strong id="watch"></strong><button data-act="speed" id="speed" title="切换战斗倍速 T">${icon('fast', 17)}<b>1×</b></button></div><span id="kills"></span><small id="pressure"></small></div>
   <div id="news"></div><div id="boss"></div>
   <nav class="util">${btn('atlas', icon('compass') + ' 卦谱', 'light')}${tool('debug', 'debug', '调试')}${this.sound()}${tool('pause', 'pause', '暂停')}</nav>
   <aside id="debug" hidden>${cmds.map(([cmd, n], j) => btn('d-' + cmd, '<kbd>' + '1234567890-'[j] + '</kbd>' + n)).join('')}</aside>
   <div class="life"><div><b id="level"></b><span id="hp"></span></div><i><b id="blood"></b></i><i><b id="xp"></b></i><small id="xpHint"></small></div>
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
        a.weapon +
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
    this.overlay.innerHTML = shell(close() + body)
  }
  private book(tab: number) {
    const g = this.game
    this.atlas.tab = tab
    this.atlas.upper = g?.main.index ?? this.stage.selected
    this.atlas.lower = g?.journey.tracking?.index ?? this.plan ?? 7 - this.atlas.upper
    if (g) g.setPhase('atlas')
    this.popup = 'book'
    this.showBook()
  }
  private showBook() {
    this.overlay.innerHTML = shell(close() + this.atlas.view(this.game), 'atlas')
  }
  private back() {
    this.popup = ''
    if (this.game?.phase === 'atlas') this.game.setPhase('fight')
    this.overlay.innerHTML = ''
    this.update()
  }
  private act(action: string) {
    const g = this.game
    if (action !== 'burst') this.audio.play('tap')
    if (action === 'back') return this.back()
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
    if (action === 'book' || action === 'atlas') {
      if (!g || g.phase === 'fight') this.book(g ? 0 : 1)
      return
    }
    if (this.popup === 'book') {
      const a = this.atlas
      if (action.startsWith('tab')) a.tab = +action.slice(3)
      if (action.startsWith('pair')) {
        a.upper = +action[4]
        a.lower = +action[5]
      }
      if (action.startsWith('loc')) a.lower = +action.slice(3)
      if (action === 'swap') [a.upper, a.lower] = [a.lower, a.upper]
      if (action === 'track') {
        if (g) {
          g.journey.track(a.lower)
          this.back()
        } else {
          this.plan = a.lower
          this.select(a.tab ? a.upper : this.stage.selected)
        }
        return
      }
      return this.showBook()
    }
    if (action === 'menu') {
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
    if (action === 'pause' && ['fight', 'pause'].includes(g.phase))
      g.setPhase(g.phase === 'pause' ? 'fight' : 'pause')
    if (action === 'speed' && g.phase === 'fight') g.clock.cycle()
    if (action === 'debug') el('debug').hidden = !(this.debug = !this.debug)
    if (action.startsWith('d-')) g.debug(action.slice(2))
    if (action === 'burst') g.burst()
    if (action.startsWith('pick')) g.choose(+action.slice(4))
    if (action === 'skip' && g.phase === 'cutin') g.setPhase('fight')
    this.update()
  }
  key(code: string) {
    const g = this.game
    if (this.popup) {
      if (code === 'Escape' || code === 'KeyM') this.back()
      return
    }
    if (!g) {
      if (code === 'Enter') this.start()
      if (code === 'KeyM') this.book(1)
      if (code === 'ArrowLeft' || code === 'ArrowRight')
        this.select((this.stage.selected + (code === 'ArrowLeft' ? 7 : 1)) % 8)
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
  private choice(c: Choice, i: number) {
    const upper = c.upper === undefined ? null : gua[c.upper],
      lower = c.lower === undefined ? null : gua[c.lower]
    const q = c.title === upper?.weapon ? upper : (lower ?? upper)
    const evo = this.game?.phase === 'chest' && !!this.game.ready.length
    const mark = evo && upper && lower ? upper.lines + lower.lines : q?.lines
    return btn(
      'pick' + i,
      `<div class="ctop"><kbd>${i + 1}</kbd>${c.tag}</div><div class="pickhead" style="color:${q?.color ?? '#90612e'}">${mark ? bars(mark) : icon('grow', 35)}<h2>${c.title}</h2></div><p>${c.desc}</p><div class="stat">${c.detail}</div><small>${c.note}</small><b class="pickgo">${evo ? '合成' : this.game?.phase === 'altar' ? '装上' : '选择'} ${icon('arrow', 15)}</b>`,
      'choice',
    )
  }
  private cards(g: Game) {
    const s = gua[g.altar],
      isLevel = g.phase === 'level',
      isTool = g.phase === 'altar',
      evo = g.phase === 'chest' && g.ready.length
    const title = isLevel
      ? '选择一项强化'
      : isTool
        ? s.dir + ' · ' + s.name + '为' + s.nature
        : evo
          ? '选择进化武器'
          : '灵匣奖励'
    const caption = isLevel
      ? '升至 ' + g.level + ' 级　·　武器升到 5 级，配上辅助，开灵匣进化'
      : isTool
        ? s.verse + '　·　' + blessings[s.index] + '　·　选择一把武器装上' + s.tool
        : evo
          ? '本次可以合成一卦，进化后锁定这一组。'
          : '本次可领取一项奖励'
    return shell(
      `<h2>${title}</h2><p>${caption}</p><div class="choices count${g.choices.length}">${g.choices.map((c, i) => this.choice(c, i)).join('')}</div>${isTool ? btn('pick-1', '保留现有装备', 'thin') : ''}`,
      'chooser',
    )
  }
  private gear(g: Game) {
    const order = [0, 1, 2, 3]
    return (
      '<div class="slots">' +
      [true, false]
        .map(
          (top) =>
            '<span>' +
            (top ? '武器' : '辅助') +
            '</span>' +
            order
              .map((i) => {
                const w = g.weapons[i],
                  n = top ? w?.index : w?.lower
                if (n === undefined) return '<div class="slot vacant">' + (top ? '+' : '—') + '</div>'
                const a = gua[n]
                return (
                  '<div class="slot ' +
                  (w.ult ? 'done' : '') +
                  '" style="--tone:' +
                  a.color +
                  '">' +
                  bars(a.lines) +
                  '<small>' +
                  (top ? a.weapon + (w.ult ? ' ★' : ' ' + w.lv) : a.tool) +
                  '</small></div>'
                )
              })
              .join(''),
        )
        .join('') +
      '</div>'
    )
  }
  private phase(g: Game) {
    const p = g.phase
    if (p === 'atlas') return this.showBook()
    let html = ''
    const builds = g.weapons
      .map((w) => {
        const a = gua[w.index],
          b = w.lower === undefined ? null : gua[w.lower]
        return (
          '<div><b>' +
          a.weapon +
          ' ' +
          w.lv +
          '级　' +
          (b
            ? '＋ ' +
              b.tool +
              '　' +
              (w.ult ? '已进化' : w.lv === 5 ? '开匣合成' : '5 级可合成') +
              ' ' +
              hex(a.index, b.index).name
            : '未配辅助') +
          '</b><small>' +
          (b ? describe(a.index, b.index) : a.desc + '　' + upgrade(a.index, w.lv)) +
          '</small></div>'
        )
      })
      .join('')
    if (['level', 'altar', 'chest'].includes(p)) html = this.cards(g)
    if (p === 'pause')
      html = shell(
        '<h2>暂歇</h2><p>' +
          maps[g.mapId].name +
          '　' +
          timer(g.time) +
          '　' +
          g.kills +
          ' 击破</p><section class="builds">' +
          builds +
          '</section><p>武器 5 级配辅助，开灵匣进化。按 M 查方位。</p><div class="actions">' +
          btn('menu', '返回选人', 'light') +
          btn('pause', '继续战斗', 'red') +
          '</div>',
      )
    if (p === 'evolve' && g.evolved) {
      const h = g.evolved
      html = shell(
        '<div class="join">' +
          bars(gua[h.upper].lines) +
          bars(gua[h.lower].lines) +
          '</div><p>第 ' +
          h.no +
          ' 卦 · ' +
          (g.found ? '新卦入谱' : '进化完成') +
          '</p><h2>' +
          h.name +
          '</h2><p>' +
          gua[h.upper].weapon +
          ' ＋ ' +
          gua[h.lower].tool +
          '</p><strong>' +
          describe(h.upper, h.lower) +
          '</strong><p>' +
          h.meaning +
          '</p>' +
          btn('pick0', '继续战斗', 'red'),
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
          g.hero.job +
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
          '</section><div class="actions">' +
          btn('menu', '返回选人', 'light') +
          btn('start', '再战一局', 'red') +
          '</div>',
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
    if (speed.textContent !== g.clock.rate + '×') speed.textContent = g.clock.rate + '×'
    set('kills', '击破 ' + g.kills + '　·　' + (g.danger ? '险境' : '标准'))
    set(
      'pressure',
      g.arena ? '封锁结界' : '怪潮 ' + difficulty(g.level, g.time, g.danger).rate.toFixed(1) + '/秒',
    )
    set('level', g.hero.name + ' · ' + g.hero.weapon + '　' + g.level + ' 级')
    set('hp', Math.ceil(g.p.hp) + ' / ' + g.p.maxHp)
    el('blood').style.width = (g.p.hp / g.p.maxHp) * 100 + '%'
    el('xp').style.width = Math.min(100, (g.xp / g.need) * 100) + '%'
    set(
      'xpHint',
      '灵气 ' +
        g.xp +
        ' / ' +
        g.need +
        (g.guard ? '　护盾' : '') +
        (q.boost ? '　增伤' : '') +
        (q.wind ? '　疾行' : ''),
    )
    set('missionTitle', maps[g.mapId].quest + '　' + q.seals.size + '/8　·　地图 M')
    set(
      'law',
      g.arena
        ? '击败首领'
        : s
          ? s.dir + ' ' + s.name + ' · ' + s.tool + '　' + distanceUnits(g.p, s) + '米'
          : '八方已点亮',
    )
    set(
      'hint',
      g.arena
        ? '注意地面预警'
        : s && q.cooldown(s)
          ? '阵眼恢复 ' + Math.ceil(q.cooldown(s)) + '秒'
          : s
            ? q.hint
            : '点击追踪所需辅助',
    )
    set('burst', g.burstCd > 0 ? g.burstCd.toFixed(1) + ' 秒' : '已就绪')
    el('tips').hidden = g.time > 8
    const news = el('news')
    news.hidden = g.breakTime <= 0 && g.noticeTime <= 0 && q.show <= 0
    set(
      'news',
      g.breakTime > 0
        ? g.notice.includes('清盾')
          ? g.notice
          : '破盾 · 四倍伤害'
        : g.noticeTime > 0
          ? g.notice
          : q.caption,
    )
    const boss = g.boss ?? g.enemies.find((e) => e.rank && e.hp > 0)
    el('boss').hidden = !boss
    if (boss)
      set(
        'boss',
        names[boss.kind] +
          '　' +
          Math.ceil((boss.hp / boss.maxHp) * 100) +
          '%' +
          (boss.shield > 0 ? ' · ' + gua[boss.index].name + '盾' : ''),
      )
  }
}
