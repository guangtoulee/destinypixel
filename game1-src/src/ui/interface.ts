import { Atlas, tips } from './atlas'
import { maps, distanceUnits } from '../core/routes'
import { difficulty } from '../entities/encounters'
import { tenGod } from '../core/relations'
import { pillars, slots, featured, dayIndex, items, elements, type Tool } from '../core/baziEngine'
import { Game, names, timer, type Choice } from '../core/game'
import { Progress, skills } from '../core/save'
import type { Sfx } from '../audio/sfx'
import type { Stage } from '../render/stage'
import { icon, weaponIcon } from './icons'

const el = (id: string) => document.getElementById(id)!
const btn = (act: string, content: string, cls = '', title = '') =>
  `<button type="button" data-act="${act}" class="${cls}" ${title ? 'aria-label="' + title + '" title="' + title + '"' : ''}>${content}</button>`
const plain = (act: string, ico: string, title: string) => btn(act, icon(ico, 21), 'square', title)
const gem = icon('gem', 20)
const mainButton = (act: string, s: string) => btn(act, s + '<b>❯❯</b>', 'primary')
const pic = (key: string, cls = '') => `<canvas data-pic="${key}" class="${cls}"></canvas>`
const modal = (name: string, body: string, cls = '') =>
  `<section class="shade"><div class="panel ${cls}">${plain('back', 'close', '关闭')}<h2>${name}</h2>${body}</div></section>`
const dateLocal = () => {
  const now = new Date()
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-')
}
const hints =
  '<span><kbd>W A S D</kbd> 移动</span><span><kbd>空格</kbd> 天克地冲</span><span><kbd>T</kbd> 倍速</span><span><kbd>M</kbd> 八卦图鉴</span><span><kbd>Esc</kbd> 暂停</span>'
const commands = [
  ['level', '+1 级'],
  ['max', '满级主武器'],
  ['tool', '装备进化工具'],
  ['mini', '直接刷出小 Boss'],
  ['chest', '掉落四维灵匣'],
  ['medusa', '直接召唤美杜莎'],
  ['taotie', '直接召唤饕餮'],
  ['hydra', '直接召唤九头蛇'],
  ['baihu', '直接召唤白虎'],
  ['route', '前往追踪阵眼'],
  ['fill', '装满六个技能槽'],
]
const story =
  '在雨夜的十字路口，你触碰了四维裂缝。灵视觉醒，山海异兽与西方妖魔涌入街头。胸口的日柱符文化为武器，撑过十分钟，击破封锁结界。'
export class Interface {
  private atlas?: Atlas
  private view = el('view')
  private overlay = el('overlay')
  private popup = ''
  private rev = -1
  private prev = ''
  private debug = false
  private danger = false
  private birth = ''
  private measured = false
  game: Game | null = null
  constructor(
    private stage: Stage,
    private save: Progress,
    private audio: Sfx,
  ) {
    this.audio.mute(save.data.mute)
    this.menu()
    el('ui').addEventListener('click', (e) => {
      const b = (e.target as Element).closest('button')
      if (!b?.dataset.act) return
      b.blur()
      this.audio.unlock()
      this.act(b.dataset.act)
    })
    el('ui').addEventListener('submit', (e) => {
      e.preventDefault()
      this.act('calc')
    })
  }
  private paint(parent: HTMLElement) {
    parent.querySelectorAll<HTMLCanvasElement>('canvas[data-pic]').forEach((c) => {
      const key = c.dataset.pic!,
        im = this.stage.art.get(key),
        portrait = c.classList.contains('face')
      c.width = portrait ? 210 : im.width
      c.height = portrait ? 232 : im.height
      const ctx = c.getContext('2d')!
      ctx.imageSmoothingEnabled = false
      if (portrait) {
        const file = im instanceof HTMLImageElement
        const h = file ? ({ dingyou: 935, jiazi: 870, guimao: 1010, gengshen: 1020 }[key] ?? 940) : 665
        const w = (h * im.width) / im.height
        ctx.drawImage(im, 105 - w * (file && key === 'jiazi' ? 0.51 : 0.5), file ? -2 : -8, w, h)
      } else ctx.drawImage(im, 0, 0)
    })
  }
  private sound() {
    return plain(
      'sound',
      this.save.data.mute ? 'mute' : 'volume',
      this.save.data.mute ? '打开音效' : '静音',
    )
  }
  private menu() {
    const selected = this.stage.selected,
      p = pillars[selected]
    this.popup = ''
    this.overlay.innerHTML = ''
    const custom = this.measured

    this.view.innerHTML = `
      <div class="topright">
        ${btn('skills', gem + '本命真元 <strong>' + this.save.data.yuan + '</strong>', 'money')}
        ${this.sound()}${plain('help', 'book', '生存手册')}${plain('screen', 'screen', '切换全屏')}
      </div>
      <div class="menu">
        <div class="brand">
          <h1><span>四维干支</span><em>幸存者</em></h1>
          <div class="subtitle">4D GANZHI SURVIVORS</div>
        </div>
        <div class="selectrow"><b>${custom ? '本命日柱 · ' + p.name : '选择日柱'}</b>${custom ? '<small>' + p.branch.aura + '</small>' : ''}${btn('birth', icon('cal', 17) + (custom ? '重新测算' : '生日测算') + icon('arrow', 14), 'link')}</div>
        <div class="cards">${featured
          .map((i) => {
            const d = pillars[i]
            return `<button type="button" data-act="select${i}" class="card ${selected === i ? 'active' : ''}" style="--tone:${d.color}" aria-pressed="${selected === i}">${pic(d.art, 'face')}<b>${d.name}</b>${selected === i ? '<i>' + icon('check', 14) + '</i>' : ''}</button>`
          })
          .join('')}</div>
        <div class="identity"><strong>${p.name}</strong><span>${p.job}</span><small>${p.pair} · ${p.style}</small></div>
        <div class="weapon">
          <div>${weaponIcon(p.index, 32)}</div><section><h3>${p.weapon}<small>本命武器</small></h3><p>${p.stem.desc}</p></section>
        </div>
        <div class="actions">${mainButton('start', '进入裂隙')}${btn('skills', icon('up', 21) + '本命强化', 'secondary')}</div>
      </div>
      <section class="mapbar">
        <div>${icon('pin', 16)}<b>选择地图</b><span>${maps[this.stage.mapId].quest}</span> <section class="modes" aria-label="选择难度">
        <button data-act="normal" aria-pressed="${!this.danger}" title="随角色等级和时间增强">标准</button>
        <button data-act="danger" aria-pressed="${this.danger}" title="刷怪频率 +30%，常规怪血量 +40%，精英与首领血量 +22%，敌人伤害 +20%，首次升级后经验需求 +30%">${icon('flame', 14)}险境</button>
        </section>${icon('time', 14)}10:00</div>
        <nav>${maps.map((m, i) => btn('map' + i, m.name, i === this.stage.mapId ? 'chosen' : '', m.flavor)).join('')}</nav>
      </section>
    `
    this.paint(this.view)
  }
  private select(index: number, measured = false) {
    this.measured = measured
    if (this.stage.selected !== index) this.stage.changed = this.stage.now
    this.stage.selected = index
    this.menu()
  }
  private start() {
    this.game = new Game(this.stage.selected, this.save, this.audio, this.stage.mapId, this.danger)
    this.atlas = new Atlas(this.game)
    this.popup = ''
    this.debug = false
    this.rev = -1
    this.prev = ''
    this.view.innerHTML = `<div class="hud">
      <div id="kit"></div>
      <button type="button" id="mission" data-act="mapbook" title="查看八卦方位与任务">
        <span id="routeTitle"></span><b id="law"></b><span id="routeHint"></span><small id="routeStatus"></small>
      </button>
      <div id="lesson" hidden><strong id="caption"></strong><span id="explain"></span></div>
      <section class="watch">
        <button type="button" data-act="speed" id="speed" title="切换战斗倍速（T）" aria-keyshortcuts="T" aria-label="切换战斗倍速，当前 1 倍">${icon('fast', 18)}<b aria-live="polite">1×</b></button>
        <div id="watch"></div><span id="kills"></span><small id="pressure"></small></section>
      <div id="boss"></div><div id="news"></div><div id="break"></div>
      <aside class="topright">${btn('atlas', icon('compass', 17) + '图鉴', 'dev guide', '八卦方位与干支图鉴 M')}${btn('debug', icon('debug', 16) + '调试', 'dev')}${this.sound()}${plain('pause', 'pause', '暂停')}</aside>
      <div id="debug" hidden>${commands.map(([key, name], i) => btn('d-' + key, '<kbd>' + '1234567890-'[i] + '</kbd>' + name)).join('')}</div>
      <section class="life"><div class="hpinfo"><b id="level"></b><strong id="hp"></strong></div><div class="meter"><i id="blood"></i></div><div class="meter xp"><i id="exp"></i></div></section>
      <div id="hint">${hints}</div>
      ${btn('burst', icon('lightning', 30) + '<span>天克地冲<small id="burst"></small></span>', 'burst')}
      <div id="stick"><i></i></div>
    </div>`
    this.update()
  }
  private dialog(key: string) {
    this.popup = key
    const p = pillars[this.stage.selected],
      s = this.save
    const close = this.overlay
    if (key === 'birth') {
      close.innerHTML = modal(
        '测算本命日柱',
        `<form><p>输入公历生日，以出生地自然日零点换日。</p><input aria-label="公历生日" type="date" required id="birthday" min="0001-01-01" max="${dateLocal()}" value="${this.birth}"><p id="validation">只在本机计算，不保存生日。</p><button class="primary">测算并选用</button></form>`,
      )
      el('birthday').focus()
    } else if (key === 'skills') {
      close.innerHTML = modal(
        '本命强化',
        `
      <div class="earn">${gem} 本命真元 <b>${s.data.yuan}</b></div>
      <p>仅强化 ${p.name} · ${p.weapon}。击败精英获得 3 点，首领获得 15 点。</p>
      <div class="skills">${skills
        .map(([name, desc], i) => {
          const lv = s.get(p.index)[i],
            cost = s.cost(lv)
          return `<div><span><b>${name}</b><small>${desc}</small></span><section>${[0, 1, 2, 3, 4].map((n) => '<i class="' + (n < lv ? 'on' : '') + '"></i>').join('')}</section>
        <button data-act="buy${i}" ${lv >= 5 || cost > s.data.yuan ? 'disabled' : ''}>${lv === 5 ? '已满级' : gem + cost + '  强化'}</button></div>`
        })
        .join('')}</div>${!s.persistent ? '<p>浏览器存储不可用，本次强化只在此页有效。</p>' : ''}`,
        'wide',
      )
    } else if (key === 'help') {
      close.innerHTML = modal(
        '生存手册',
        `<p>${story}</p><div class="control">${hints}</div>
        <h3>自动攻击 · 三选一改命</h3><p>靠近灵气晶石升级。日柱固定在第三槽，年、月、时、大运、流年可装副武器，另有四件工具。大运周期增威，流年追加连发，凑齐地支三合展开领域。</p>
        <h3>${maps[this.stage.mapId].name} · ${maps[this.stage.mapId].quest}</h3><p>${maps[this.stage.mapId].flavor}按 M 查看后天八卦，跟随箭头完成六步任务。点亮八卦可得额外灵匣。</p>
        <h3>时柱爆发 · 天克地冲</h3><p>每 6 秒可按空格或右键震开近敌。任意武器五行克制、天干四冲或地支六冲时，目标显示「可冲破」。近身释放可清盾、瘫痪并造成四倍暴击。</p>
        <h3>${p.name} · ${p.stem.polarity}${elements[p.stem.el]}　${p.branch.name} · ${p.branch.aura}</h3>
        <p>本命五级 + ${items[p.tool][0]}，拾取精英掉落的四维灵匣，进化为「${p.ult}」。${p.ultDesc}。</p>`,
        'wide help',
      )
    }
  }
  private act(act: string) {
    const g = this.game
    if (act !== 'burst') this.audio.play('tap')
    if (act === 'sound') {
      this.audio.mute((this.save.data.mute = !this.save.data.mute))
      this.save.save()
      this.audio.unlock()
      this.view.querySelector('[data-act="sound"]')!.outerHTML = this.sound()
      this.audio.play('tap')
      return
    }
    if (act === 'screen') {
      if (document.fullscreenElement) void document.exitFullscreen()
      else if (document.documentElement.requestFullscreen)
        void document.documentElement.requestFullscreen().catch(() => {})
      return
    }
    if (act === 'back') {
      this.popup = ''
      this.overlay.innerHTML = ''
      return
    }
    if (act === 'start') {
      this.start()
      return
    }
    if (act === 'menu') {
      this.game = null
      this.menu()
      return
    }
    if (g) {
      if ((act === 'atlas' || act === 'mapbook') && ['atlas', 'fight'].includes(g.phase)) {
        if (act === 'mapbook') this.atlas!.focusRoute()
        g.setPhase(g.phase === 'fight' ? 'atlas' : 'fight')
      } else if (g.phase === 'atlas') {
        const nav = this.overlay.querySelector('.study aside')
        const scroll = nav?.scrollTop ?? 0
        this.atlas!.act(act)
        if (g.phase === 'atlas') {
          this.phase(g)
          const list = this.overlay.querySelector('.study aside')
          if (list) {
            list.scrollTop = scroll
            const active = list.querySelector<HTMLElement>('.current')
            if (active) {
              const r = active.getBoundingClientRect(),
                box = list.getBoundingClientRect()
              if (r.bottom > box.bottom || r.top < box.top)
                list.scrollTop += (r.top - box.top) / this.stage.scale - list.clientHeight / 2
            }
          }
        }
      }
      if (act === 'pause' && ['fight', 'pause'].includes(g.phase))
        g.setPhase(g.phase === 'fight' ? 'pause' : 'fight')
      if (act === 'speed' && g.phase === 'fight') {
        g.clock.cycle()
        const control = el('speed'),
          rate = g.clock.rate
        control.querySelector('b')!.textContent = rate + '×'
        control.classList.toggle('accelerated', rate > 1)
        control.setAttribute('aria-label', '切换战斗倍速，当前 ' + rate + ' 倍')
      }
      if (act === 'debug') el('debug').hidden = !(this.debug = !this.debug)
      if (act.startsWith('d-')) g.debug(act.slice(2))
      if (act === 'burst') g.burst()
      if (act.startsWith('pick')) g.choose(+act.slice(4))
      if (act === 'skip' && g.phase === 'cutin') g.setPhase('fight')
      this.update()
      return
    }
    if (act === 'normal' || act === 'danger') {
      this.danger = act === 'danger'
      this.menu()
      return
    }
    if (/^map[012]$/.test(act)) {
      this.stage.mapId = Number(act.slice(3))
      this.menu()
    }
    if (act.startsWith('select')) this.select(+act.slice(6))
    if (['birth', 'skills', 'help'].includes(act)) this.dialog(act)
    if (act.startsWith('buy') && this.save.buy(this.stage.selected, +act.slice(3))) {
      this.audio.play('level')
      this.menu()
      this.dialog('skills')
    }
    if (act === 'calc') {
      const input = el('birthday') as HTMLInputElement
      if (!input.reportValidity()) return
      this.birth = input.value
      try {
        const [y, m, d] = input.value.split('-').map(Number)
        this.select(dayIndex(y, m, d), true)
      } catch {
        el('validation').textContent = '请输入有效的公历日期'
      }
    }
  }
  key(code: string) {
    const g = this.game
    if (this.popup) {
      if (code === 'Escape') this.act('back')
      return
    }
    if (!g) {
      if (code === 'Enter') this.act('start')
      if (code === 'ArrowLeft' || code === 'ArrowRight')
        this.select(
          featured[
            (featured.indexOf(this.stage.selected) + (code === 'ArrowLeft' ? featured.length - 1 : 1)) %
              featured.length
          ],
        )
      if (code === 'ArrowUp' || code === 'ArrowDown')
        this.act('map' + ((this.stage.mapId + (code === 'ArrowUp' ? maps.length - 1 : 1)) % maps.length))
      return
    }
    if (code === 'KeyM' || (g.phase === 'atlas' && code === 'Escape')) {
      this.act('atlas')
      return
    }
    if (g.phase === 'fight' && code === 'KeyT') {
      this.act('speed')
      return
    }
    if (g.phase === 'fight' && code === 'Backquote') {
      this.act('debug')
      return
    }
    if (g.phase === 'fight' && this.debug && /^(Digit[0-9]|Minus)$/.test(code)) {
      this.act('d-' + commands[code === 'Minus' ? 10 : (+code.slice(-1) || 10) - 1][0])
      return
    }
    if (code === 'Escape' || code === 'KeyP') this.act('pause')
    if (g.phase === 'fight' && code === 'Space') g.burst()
    else if (g.phase === 'level' && /^Digit[123]$/.test(code)) this.act('pick' + (+code.slice(-1) - 1))
    else if (g.phase === 'chest' && code === 'Enter') this.act('pick0')
    else if (g.phase === 'cutin' && code === 'Enter') this.act('skip')
  }
  private renderGear(g: Game) {
    const equipment = Object.keys(g.gear) as Tool[]
    el('kit').innerHTML = `<div class="slots weapons">${g.loadout
      .map((w, i) => {
        const d = w && pillars[w.index],
          label = '<span>' + slots[i] + '</span>'
        return w && d
          ? `<div class="slot" title="${slots[i]} · ${d.name} · ${w.ult ? d.ult : d.weapon} · ${i === 2 ? '本命' : tenGod(g.p.index, w.index)}" style="--tone:${d.color}">${label}${weaponIcon(w.index)}<small>${d.name}</small><i>${w.ult ? '极' : w.lv}</i></div>`
          : '<div class="empty">' + label + '＋</div>'
      })
      .join('')}</div><div class="slots">${[0, 1, 2, 3]
      .map((i) => {
        const id = equipment[i]
        return id
          ? `<div class="slot" title="${items[id][0]}">${pic(id)}<i>${g.gear[id]}</i></div>`
          : '<div class="empty">＋</div>'
      })
      .join(
        '',
      )}</div><div class="linkbar">${g.links ? '相生 × ' + g.links : ''} ${g.domains.map((t) => t.name + ' · ' + elements[t.el] + '域').join('　')}</div>`
    this.paint(el('kit'))
    el('boss').innerHTML = g.boss
      ? `<b>${names[g.boss.kind]}</b><div class="meter"><i id="bossHP"></i></div>`
      : ''
  }
  private choice(c: Choice, i: number) {
    const w = /^w\d+$/.test(c.icon)
    return btn(
      'pick' + i,
      `<small>${c.tag}</small><div>${w ? weaponIcon(+c.icon.slice(1), 50) : pic(c.icon)}</div><h3>${c.title}</h3><p>${c.desc}</p><kbd>${i + 1}</kbd>`,
      'choice',
    )
  }
  private phase(g: Game) {
    const p = g.hero,
      win = g.phase === 'won'
    const recipe = g.main.ult
      ? p.ult + ' · 已觉醒'
      : p.weapon + ' 五级 ＋ ' + items[p.tool][0] + ' ＋ 四维灵匣 → ' + p.ult
    let content = ''
    if (g.phase === 'atlas') content = this.atlas!.render()
    else if (g.phase === 'level') {
      content = `<div class="upgrade"><small>等级 ${g.level}</small><h2>三选一改命</h2><div class="choices">${g.choices.map((c, i) => this.choice(c, i)).join('')}</div><p>${recipe}</p></div>`
    } else if (g.phase === 'chest' && g.reward) {
      const r = g.reward
      content = `<div class="chest"><small>四维灵匣　/　${r.tag}</small>${pic('spirit_chest')}<h2>${r.title}</h2><p>${r.desc}</p>${mainButton('pick0', g.canEvolve ? '觉醒超武' : '领取奖励')}</div>`
    } else if (g.phase === 'cutin' && g.boss) {
      const k = g.boss.kind
      content = `<div class="cut">${pic(k + '_full')}<div><small>警 告　/　四 维 封 锁</small><h2>${names[k]}</h2><p>${tips[k]}</p></div>${btn('skip', '跳过  ›', 'secondary')}</div>`
    } else if (g.phase === 'pause') {
      content = `<div class="panel wide"><h2>战斗暂停${g.danger ? ' · 险境' : ''}</h2><p>${maps[g.mapId].name}　/　${p.name} · ${p.job}　/　${timer(g.time)}　/　击杀 ${g.kills}</p>
        <div class="control">${hints}</div><h3>六槽技能</h3><p>${g.weapons.map((w) => slots[w.slot] + ' ' + pillars[w.index].name + ' · ' + (w.ult ? p.ult : pillars[w.index].weapon + ' ' + w.lv + '级')).join('　')}</p>
        <h3>四维辅助工具</h3><p>${(Object.keys(g.gear) as Tool[]).map((id) => items[id][0] + ' ' + g.gear[id] + '级').join('　') || '尚未装备'}</p><p>${recipe}</p>
        <div class="actions">${mainButton('pause', '继续战斗')}${btn('menu', '返回选人', 'secondary')}</div></div>`
    } else if (win || g.phase === 'lost') {
      content = `<div class="panel end"><small>${g.danger ? '险境 · ' : ''}${maps[g.mapId].name} · 任务 ${g.journey.done}/6 · 集卦 ${g.journey.seals.size}/8</small><h2>${win ? '结界已破' : '灵视消散'}</h2>
      <p>${p.name} · ${g.main.ult ? p.ult : p.weapon}　/　等级 ${g.level}</p>
      <div class="stats">${[
        ['生存时间', timer(g.time)],
        ['击杀妖魔', g.kills],
        ['本命真元', '+' + g.earned],
      ]
        .map(([s, n]) => '<div>' + s + '<b>' + n + '</b></div>')
        .join('')}</div>
      <div class="actions">${mainButton('start', '再战一次')}${btn('menu', '返回选人', 'secondary')}</div></div>`
    }
    this.overlay.innerHTML = content ? '<section class="shade">' + content + '</section>' : ''
    this.paint(this.overlay)
  }
  update() {
    const g = this.game
    if (!g) return
    if (this.rev !== g.revision) {
      this.rev = g.revision
      this.renderGear(g)
      if (this.prev !== g.phase) {
        this.prev = g.phase
        this.phase(g)
      }
    }
    if (g.phase !== 'fight') return
    const p = g.p
    const set = (id: string, text: string) => {
      const a = el(id)
      if (a.textContent !== text) a.textContent = text
    }
    const q = g.journey,
      s = q.tracking,
      map = maps[g.mapId]
    const level = difficulty(g.level, g.time, g.danger)
    set('routeTitle', map.quest + '　' + q.done + '/6　·　集卦 ' + q.seals.size + '/8　›')
    set(
      'law',
      g.arena ? '四维封锁' : s ? s.dir + ' · ' + s.law + '　' + distanceUnits(s, p) + ' 米' : '六阵已破',
    )
    set(
      'routeHint',
      g.arena
        ? '击败' + names[g.boss!.kind]
        : s
          ? q.hint
          : q.seals.size === 8
            ? '八卦已集齐'
            : '点此追踪其他卦位',
    )
    set(
      'routeStatus',
      [q.status, g.guard ? '护盾' : '', g.loadout[4] && g.time % 30 < 8 ? '大运增威' : '']
        .filter(Boolean)
        .join('　'),
    )
    set(
      'pressure',
      g.arena
        ? g.overload > 1
          ? '双方伤害 ×' + g.overload.toFixed(1)
          : '首领决战'
        : '怪潮 ' + level.rate.toFixed(1) + '/秒　血量 ×' + level.hp.toFixed(1),
    )
    el('lesson').hidden = !!g.arena || q.show <= 0
    if (q.show > 0) {
      set('caption', q.caption)
      set('explain', q.note)
      el('caption').style.color = q.tint
    }
    set('watch', timer(g.time))
    set('kills', (g.danger ? '险境　' : '') + '击杀  ' + g.kills)
    set('level', '等级 ' + g.level + '　' + g.hero.name)
    set('hp', Math.ceil(p.hp) + ' / ' + p.maxHp)
    el('blood').style.width = (p.hp / p.maxHp) * 100 + '%'
    el('exp').style.width = Math.min(1, g.xp / g.need) * 100 + '%'
    el('hint').style.opacity = !g.arena && g.time < 9 && q.show <= 0 ? '.94' : '0'
    set('news', g.noticeTime > 0 ? g.notice : '')
    set('break', g.breakTime > 0 ? '天克地冲 · 破防！' : '')
    set('burst', g.burstCd > 0 ? g.burstCd.toFixed(1) + ' 秒' : '空格 / 右键')
    el('burst').parentElement!.parentElement!.classList.toggle('cool', g.burstCd > 0)
    if (g.boss) el('bossHP').style.width = 100 * Math.max(0, g.boss.hp / g.boss.maxHp) + '%'
  }
}
